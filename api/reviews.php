<?php
declare(strict_types=1);

require __DIR__ . '/reviews-service.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    contentJsonResponse(405, ['ok' => false, 'message' => 'Metoden tillåts inte.']);
}

try {
    $result = getCombinedReviews();
    unset($result['google_configured'], $result['google_fetched']);
    contentJsonResponse(200, ['ok' => true] + $result);
} catch (RuntimeException $error) {
    error_log('Conteqt: could not load reviews data.');
    contentJsonResponse(500, ['ok' => false, 'message' => 'Recensioner kunde inte läsas just nu.']);
}
