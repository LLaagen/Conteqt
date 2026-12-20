<?php
declare(strict_types=1);

require __DIR__ . '/content-store.php';
require_once __DIR__ . '/reviews-service.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    contentJsonResponse(405, ['ok' => false, 'message' => 'Metoden tillåts inte.']);
}
$isHttps = isset($_SERVER['HTTPS']) && strtolower((string) $_SERVER['HTTPS']) !== 'off';
$remoteAddress = (string) ($_SERVER['REMOTE_ADDR'] ?? '');
$host = strtolower((string) ($_SERVER['HTTP_HOST'] ?? ''));
$isLoopback = in_array($remoteAddress, ['127.0.0.1', '::1'], true);
$isLocalHost = in_array($host, ['localhost:8000', '127.0.0.1:8000'], true);
$isLocal = $isLoopback && $isLocalHost;

if (!$isHttps && !$isLocal) {
    contentJsonResponse(400, ['ok' => false, 'message' => 'Administrationen kräver en HTTPS-anslutning.']);
}

$config = contentStoreConfig();
if (empty($config['admin_password_hash']) || !is_string($config['admin_password_hash'])) {
    contentJsonResponse(503, ['ok' => false, 'message' => 'Admin är inte konfigurerad. Följ api/README.txt.']);
}

$request = contentRequestData();
$action = (string) ($request['action'] ?? '');

if ($action === 'login') {
    startAdminSession();
    $attemptCount = updateAdminLoginAttempts();
    if ($attemptCount === null) {
        contentJsonResponse(503, ['ok' => false, 'message' => 'Inloggningsskyddet kunde inte startas. Kontrollera skrivbehörighet för den privata datamappen.']);
    }
    if ($attemptCount >= 5) {
        contentJsonResponse(429, ['ok' => false, 'message' => 'För många försök. Vänta 15 minuter.']);
    }

    $password = (string) ($request['password'] ?? '');
    if (!password_verify($password, $config['admin_password_hash'])) {
        if (updateAdminLoginAttempts(true) === null) {
            contentJsonResponse(503, ['ok' => false, 'message' => 'Inloggningsskyddet kunde inte uppdateras. Försök igen senare.']);
        }
        contentJsonResponse(401, ['ok' => false, 'message' => 'Fel lösenord.']);
    }

    if (updateAdminLoginAttempts(false, true) === null) {
        contentJsonResponse(503, ['ok' => false, 'message' => 'Inloggningsskyddet kunde inte uppdateras. Försök igen senare.']);
    }
    session_regenerate_id(true);
    $_SESSION['admin_authenticated'] = true;
    $_SESSION['admin_last_activity'] = time();
    $_SESSION['admin_csrf'] = bin2hex(random_bytes(32));
    contentJsonResponse(200, ['ok' => true, 'csrf' => $_SESSION['admin_csrf']]);
}

requireAdminSession();
$csrf = (string) ($_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');
if (empty($_SESSION['admin_csrf']) || !hash_equals((string) $_SESSION['admin_csrf'], $csrf)) {
    contentJsonResponse(403, ['ok' => false, 'message' => 'Ogiltig säkerhetstoken. Ladda om sidan och logga in igen.']);
}

if ($action === 'logout') {
    $_SESSION = [];
    session_destroy();
    contentJsonResponse(200, ['ok' => true]);
}

if ($action === 'get-google-settings') {
    contentJsonResponse(200, [
        'ok' => true,
        'place_id' => contentStoreGooglePlaceId(),
        'has_api_key' => contentStoreGooglePlacesApiKey() !== '',
    ]);
}

if ($action === 'save-google-settings') {
    if (isset($request['place_id']) && !is_string($request['place_id'])) {
        contentJsonResponse(422, ['ok' => false, 'message' => 'Google Place ID har ett ogiltigt format.']);
    }
    if (isset($request['api_key']) && !is_string($request['api_key'])) {
        contentJsonResponse(422, ['ok' => false, 'message' => 'API-nyckeln har ett ogiltigt format.']);
    }
    if (isset($request['clear_api_key']) && !is_bool($request['clear_api_key'])) {
        contentJsonResponse(422, ['ok' => false, 'message' => 'Valet för att rensa API-nyckeln är ogiltigt.']);
    }

    $placeId = trim($request['place_id'] ?? '');
    $apiKey = trim($request['api_key'] ?? '');
    $clearApiKey = ($request['clear_api_key'] ?? false) === true;
    if (preg_match('/^[A-Za-z0-9_-]{1,200}$/', $placeId) !== 1 && $placeId !== '') {
        contentJsonResponse(422, ['ok' => false, 'message' => 'Google Place ID har ett ogiltigt format.']);
    }
    if (($apiKey !== '' && preg_match('/^[\x21-\x7E]{1,512}$/D', $apiKey) !== 1)
        || ($clearApiKey && $apiKey !== '')) {
        contentJsonResponse(422, ['ok' => false, 'message' => 'Kontrollera API-nyckeln och valet för att rensa den.']);
    }

    $updates = ['google_place_id' => $placeId];
    if ($clearApiKey) {
        $updates['google_places_api_key'] = '';
    } elseif ($apiKey !== '') {
        $updates['google_places_api_key'] = $apiKey;
    }
    if (!updateContentStoreConfig($updates)) {
        error_log('Conteqt: could not persist Google Places settings.');
        contentJsonResponse(500, ['ok' => false, 'message' => 'Google-inställningarna kunde inte sparas.']);
    }

    contentJsonResponse(200, [
        'ok' => true,
        'place_id' => contentStoreGooglePlaceId(),
        'has_api_key' => contentStoreGooglePlacesApiKey() !== '',
    ]);
}

if ($action === 'refresh-google-reviews') {
    try {
        $result = getCombinedReviews(true);
    } catch (RuntimeException $error) {
        error_log('Conteqt: could not refresh Google reviews.');
        contentJsonResponse(500, ['ok' => false, 'message' => 'Recensionerna kunde inte uppdateras just nu.']);
    }
    contentJsonResponse(200, [
        'ok' => true,
        'refreshed' => $result['google_fetched'],
        'review_count' => count($result['reviews']),
        'message' => $result['google_fetched']
            ? 'Google-recensionerna har uppdaterats.'
            : ($result['google_configured']
                ? 'Google kunde inte hämtas. Tillgänglig cache och manuella recensioner visas.'
                : 'Google-inställningar saknas. Manuella recensioner och eventuell cache visas.'),
    ]);
}

if ($action !== 'save') {
    contentJsonResponse(400, ['ok' => false, 'message' => 'Okänd åtgärd.']);
}

$content = validateContent(is_array($request['content'] ?? null) ? $request['content'] : []);
if ($content === null) {
    contentJsonResponse(422, ['ok' => false, 'message' => 'Kontrollera att alla fält är giltiga och inom tillåtna längder.']);
}

if (!writeContentStore($content)) {
    error_log('Conteqt: could not persist admin content.');
    contentJsonResponse(500, ['ok' => false, 'message' => 'Kunde inte spara. Kontrollera skrivbehörighet för den privata datamappen.']);
}

contentJsonResponse(200, ['ok' => true, 'content' => $content]);
