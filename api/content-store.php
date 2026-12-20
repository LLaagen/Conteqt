<?php
declare(strict_types=1);

function contentStoreDirectory(): string
{
    $configured = getenv('CONTEQT_PRIVATE_DIR');
    $accountDirectory = dirname(__DIR__, 2);

    if ($configured !== false && trim($configured) !== '') {
        $directory = trim($configured);
    } else {
        $oneComPrivateDirectory = $accountDirectory . DIRECTORY_SEPARATOR . 'httpd.private';
        $directory = is_dir($oneComPrivateDirectory)
            ? $oneComPrivateDirectory . DIRECTORY_SEPARATOR . 'conteqt-private'
            : $accountDirectory . DIRECTORY_SEPARATOR . 'conteqt-private';
    }

    if (!is_dir($directory) && !@mkdir($directory, 0700, true) && !is_dir($directory)) {
        throw new RuntimeException('The private content directory could not be created.');
    }
    if (!is_writable($directory)) {
        throw new RuntimeException('The private content directory is not writable.');
    }

    return $directory;
}

function contentStoreConfig(): array
{
    $path = contentStoreConfigPath();
    if (!is_file($path)) {
        return [];
    }

    $config = require $path;
    return is_array($config) ? $config : [];
}

function contentStoreConfigPath(): string
{
    return contentStoreDirectory() . DIRECTORY_SEPARATOR . 'config.php';
}

function updateContentStoreConfig(array $updates, array $removeKeys = []): bool
{
    $directory = contentStoreDirectory();
    $lock = fopen($directory . DIRECTORY_SEPARATOR . 'config.lock', 'c');
    if ($lock === false || !flock($lock, LOCK_EX)) {
        if (is_resource($lock)) {
            fclose($lock);
        }
        return false;
    }

    try {
        $config = contentStoreConfig();
        foreach ($removeKeys as $key) {
            unset($config[$key]);
        }
        foreach ($updates as $key => $value) {
            $config[$key] = $value;
        }

        $jsonSafePhp = "<?php\ndeclare(strict_types=1);\n\nreturn " . var_export($config, true) . ";\n";
        $path = contentStoreConfigPath();
        $temporaryPath = $path . '.' . bin2hex(random_bytes(6)) . '.tmp';
        if (file_put_contents($temporaryPath, $jsonSafePhp, LOCK_EX) === false) {
            return false;
        }
        @chmod($temporaryPath, 0600);

        if (!rename($temporaryPath, $path)) {
            @unlink($temporaryPath);
            return false;
        }

        @chmod($path, 0600);
        if (function_exists('opcache_invalidate')) {
            opcache_invalidate($path, true);
        }
        return true;
    } finally {
        flock($lock, LOCK_UN);
        fclose($lock);
    }
}

function contentStoreGooglePlacesApiKey(): string
{
    $config = contentStoreConfig();
    $configuredKey = $config['google_places_api_key'] ?? '';
    $key = is_string($configuredKey) ? trim($configuredKey) : '';
    if ($key !== '') {
        return $key;
    }

    $environmentKey = getenv('GOOGLE_PLACES_API_KEY');
    return $environmentKey === false ? '' : trim($environmentKey);
}

function contentStoreGooglePlaceId(): string
{
    $config = contentStoreConfig();
    $configuredPlaceId = $config['google_place_id'] ?? '';
    $placeId = is_string($configuredPlaceId) ? trim($configuredPlaceId) : '';
    if ($placeId !== '') {
        return $placeId;
    }

    $environmentPlaceId = getenv('GOOGLE_PLACE_ID');
    return $environmentPlaceId === false ? '' : trim($environmentPlaceId);
}

function contentStoreDefaults(): array
{
    return [
        'projectsCompleted' => '',
        'prices' => [
            'standingSeam' => 'Begär offert',
            'concreteTiles' => 'Begär offert',
            'clayTiles' => 'Begär offert',
            'tp20SheetMetal' => 'Begär offert',
            'roofReplacement' => 'Begär offert',
            'roofInstallation' => 'Begär offert',
            'inspection' => 'Kostnadsfri / platsbesök enligt överenskommelse',
            'maintenance' => 'Begär offert',
        ],
        'company' => [
            'name' => 'Conteqt AB',
            'phone' => '090-690 70 62',
            'email' => 'conteqtab@gmail.com',
            'address' => 'Lärlingsgatan 18, 904 22 Umeå',
            'openingHours' => 'Mån–Fre 08.00–17.00',
            'mapsLink' => 'https://www.google.com/maps/search/?api=1&query=L%C3%A4rlingsgatan%2018%2C%20904%2022%20Ume%C3%A5',
            'mapsEmbed' => 'https://www.google.com/maps?q=L%C3%A4rlingsgatan%2018%2C%20904%2022%20Ume%C3%A5&output=embed',
            'serviceAreasMapLink' => 'https://www.google.com/maps/search/?api=1&query=Ume%C3%A5regionen',
            'serviceAreasMapEmbed' => 'https://www.google.com/maps?q=Ume%C3%A5%2C+V%C3%A4sterbottens+l%C3%A4n&output=embed',
            'serviceAreas' => ['Umeå', 'Vännäs', 'Vindeln', 'Holmsund'],
        ],
        'projects' => [],
        'testimonials' => [],
        'reviews' => [],
    ];
}

function readContentStore(): array
{
    $path = contentStoreDirectory() . DIRECTORY_SEPARATOR . 'content.json';
    if (!is_file($path)) {
        return contentStoreDefaults();
    }

    $json = file_get_contents($path);
    $content = is_string($json) ? json_decode($json, true) : null;
    if (!is_array($content)) {
        error_log('Conteqt: content.json is unreadable or invalid JSON.');
        throw new RuntimeException('The saved website content is invalid JSON.');
    }

    return array_replace_recursive(contentStoreDefaults(), $content);
}

function writeContentStore(array $content): bool
{
    $directory = contentStoreDirectory();
    if (!is_dir($directory) && !mkdir($directory, 0700, true) && !is_dir($directory)) {
        return false;
    }

    $json = json_encode($content, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if (!is_string($json)) {
        return false;
    }

    $path = $directory . DIRECTORY_SEPARATOR . 'content.json';
    $temporaryPath = $path . '.' . bin2hex(random_bytes(6)) . '.tmp';
    if (file_put_contents($temporaryPath, $json, LOCK_EX) === false) {
        return false;
    }
    @chmod($temporaryPath, 0600);

    if (!rename($temporaryPath, $path)) {
        @unlink($temporaryPath);
        return false;
    }

    @chmod($path, 0600);
    return true;
}

function contentJsonResponse(int $status, array $payload): void
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function contentRequestData(): array
{
    $input = json_decode((string) file_get_contents('php://input'), true);
    return is_array($input) ? $input : [];
}

function updateAdminLoginAttempts(bool $failed = false, bool $reset = false): ?int
{
    $directory = contentStoreDirectory();
    if (!is_dir($directory) && !mkdir($directory, 0700, true) && !is_dir($directory)) {
        return null;
    }

    $path = $directory . DIRECTORY_SEPARATOR . 'admin-login-attempts.json';
    $handle = fopen($path, 'c+');
    if ($handle === false) {
        return null;
    }
    if (!flock($handle, LOCK_EX)) {
        fclose($handle);
        return null;
    }

    $raw = stream_get_contents($handle);
    $attempts = is_string($raw) ? json_decode($raw, true) : [];
    if (!is_array($attempts)) {
        $attempts = [];
    }
    $now = time();
    foreach ($attempts as $key => $timestamps) {
        if (!is_array($timestamps)) {
            unset($attempts[$key]);
            continue;
        }
        $attempts[$key] = array_values(array_filter(
            $timestamps,
            static fn ($timestamp) => is_int($timestamp) && $timestamp > $now - 900
        ));
        if (!$attempts[$key]) {
            unset($attempts[$key]);
        }
    }

    $ipKey = hash('sha256', (string) ($_SERVER['REMOTE_ADDR'] ?? 'unknown'));
    if ($reset) {
        unset($attempts[$ipKey]);
    } elseif ($failed) {
        $attempts[$ipKey][] = $now;
    }

    $json = json_encode($attempts);
    if (!is_string($json)) {
        flock($handle, LOCK_UN);
        fclose($handle);
        return null;
    }
    rewind($handle);
    if (!ftruncate($handle, 0) || fwrite($handle, $json) === false || !fflush($handle)) {
        flock($handle, LOCK_UN);
        fclose($handle);
        return null;
    }
    @chmod($path, 0600);
    flock($handle, LOCK_UN);
    fclose($handle);
    return count($attempts[$ipKey] ?? []);
}

function startAdminSession(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }

    ini_set('session.use_strict_mode', '1');
    session_set_cookie_params([
        'httponly' => true,
        'secure' => isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
        'samesite' => 'Strict',
        'path' => '/',
    ]);
    session_start();
}

function requireAdminSession(): void
{
    startAdminSession();
    $lastActivity = $_SESSION['admin_last_activity'] ?? 0;
    if (empty($_SESSION['admin_authenticated']) || !is_int($lastActivity) || time() - $lastActivity > 1800) {
        $_SESSION = [];
        session_destroy();
        contentJsonResponse(401, ['ok' => false, 'message' => 'Logga in igen.']);
    }
    $_SESSION['admin_last_activity'] = time();
}

function validContentImage(string $image): bool
{
    if ($image === '') {
        return true;
    }
    if (preg_match('#^img/[A-Za-z0-9._/-]+$#', $image) === 1 && strpos($image, '..') === false) {
        return true;
    }
    return filter_var($image, FILTER_VALIDATE_URL) !== false
        && in_array(strtolower((string) parse_url($image, PHP_URL_SCHEME)), ['http', 'https'], true);
}

function validateContent(array $input): ?array
{
    $defaults = contentStoreDefaults();
    $content = [
        'projectsCompleted' => '',
        'prices' => [],
        'company' => [],
        'projects' => [],
        'testimonials' => [],
        'reviews' => [],
    ];

    $projectCount = trim((string) ($input['projectsCompleted'] ?? ''));
    if ($projectCount !== '' && (!ctype_digit($projectCount) || (int) $projectCount > 100000)) {
        return null;
    }
    $content['projectsCompleted'] = $projectCount;

    foreach ($defaults['prices'] as $key => $default) {
        $value = trim((string) ($input['prices'][$key] ?? ''));
        if ($value === '' || strlen($value) > 100) {
            return null;
        }
        $content['prices'][$key] = $value;
    }

    $companyFields = ['name' => 100, 'phone' => 50, 'email' => 254, 'address' => 200, 'openingHours' => 100];
    foreach ($companyFields as $key => $maxLength) {
        $value = trim((string) ($input['company'][$key] ?? ''));
        if ($value === '' || strlen($value) > $maxLength) {
            return null;
        }
        $content['company'][$key] = $value;
    }
    if (filter_var($content['company']['email'], FILTER_VALIDATE_EMAIL) === false) {
        return null;
    }

    foreach (['mapsLink', 'mapsEmbed', 'serviceAreasMapLink', 'serviceAreasMapEmbed'] as $key) {
        $value = trim((string) ($input['company'][$key] ?? ''));
        if ($value === '' || filter_var($value, FILTER_VALIDATE_URL) === false
            || !in_array(strtolower((string) parse_url($value, PHP_URL_SCHEME)), ['http', 'https'], true)) {
            return null;
        }
        $content['company'][$key] = $value;
    }

    $areas = $input['company']['serviceAreas'] ?? [];
    if (!is_array($areas) || count($areas) > 50) {
        return null;
    }
    $content['company']['serviceAreas'] = [];
    foreach ($areas as $area) {
        $value = trim((string) $area);
        if ($value !== '' && strlen($value) <= 80) {
            $content['company']['serviceAreas'][] = $value;
        }
    }

    foreach (['projects' => 50, 'testimonials' => 30, 'reviews' => 100] as $key => $maxItems) {
        $items = $input[$key] ?? [];
        if (!is_array($items) || count($items) > $maxItems) {
            return null;
        }
        $content[$key] = [];
        foreach ($items as $item) {
            if (!is_array($item)) {
                return null;
            }
            if ($key === 'projects') {
                $project = [
                    'title' => trim((string) ($item['title'] ?? '')),
                    'location' => trim((string) ($item['location'] ?? '')),
                    'description' => trim((string) ($item['description'] ?? '')),
                    'image' => trim((string) ($item['image'] ?? '')),
                    'completedAt' => trim((string) ($item['completedAt'] ?? '')),
                ];
                if ($project['title'] === '' || strlen($project['title']) > 120
                    || strlen($project['location']) > 100 || strlen($project['description']) > 600
                    || strlen($project['completedAt']) > 30 || !validContentImage($project['image'])) {
                    return null;
                }
                $content[$key][] = $project;
            } elseif ($key === 'testimonials') {
                $testimonial = [
                    'quote' => trim((string) ($item['quote'] ?? '')),
                    'name' => trim((string) ($item['name'] ?? '')),
                    'location' => trim((string) ($item['location'] ?? '')),
                ];
                if ($testimonial['quote'] === '' || strlen($testimonial['quote']) > 600
                    || strlen($testimonial['name']) > 100 || strlen($testimonial['location']) > 100) {
                    return null;
                }
                $content[$key][] = $testimonial;
            } else {
                foreach (['id', 'author', 'rating', 'text', 'date', 'source', 'url'] as $field) {
                    if (isset($item[$field]) && !is_scalar($item[$field])) {
                        return null;
                    }
                }
                $author = trim(strip_tags((string) ($item['author'] ?? '')));
                $text = trim(strip_tags((string) ($item['text'] ?? '')));
                $date = trim((string) ($item['date'] ?? ''));
                $source = trim(strip_tags((string) ($item['source'] ?? 'Google')));
                if ($source === '') {
                    $source = 'Google';
                }
                $url = trim((string) ($item['url'] ?? ''));
                $id = trim((string) ($item['id'] ?? ''));
                $rating = filter_var($item['rating'] ?? null, FILTER_VALIDATE_INT);

                if ($id === '') {
                    $id = bin2hex(random_bytes(8));
                }
                if (preg_match('/^[A-Za-z0-9_-]{1,80}$/', $id) !== 1
                    || $author === '' || strlen($author) > 150
                    || $text === '' || strlen($text) > 3000
                    || $rating === false || $rating < 1 || $rating > 5
                    || $source === '' || strlen($source) > 80
                    || ($date !== '' && (
                        preg_match('/^\d{4}-\d{2}-\d{2}$/', $date) !== 1
                        || !checkdate((int) substr($date, 5, 2), (int) substr($date, 8, 2), (int) substr($date, 0, 4))
                    ))
                    || ($url !== '' && (filter_var($url, FILTER_VALIDATE_URL) === false
                        || !in_array(strtolower((string) parse_url($url, PHP_URL_SCHEME)), ['http', 'https'], true))) {
                    return null;
                }

                $content[$key][] = [
                    'id' => $id,
                    'author' => $author,
                    'rating' => $rating,
                    'text' => $text,
                    'date' => $date,
                    'source' => $source,
                    'url' => $url,
                ];
            }
        }
    }

    return $content;
}
