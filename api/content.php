<?php
declare(strict_types=1);

require __DIR__ . '/content-store.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    contentJsonResponse(405, ['ok' => false, 'message' => 'Metoden tillåts inte.']);
}

try {
    contentJsonResponse(200, ['ok' => true, 'content' => readContentStore()]);
} catch (RuntimeException $error) {
    contentJsonResponse(500, ['ok' => false, 'message' => 'Webbplatsinnehållet kunde inte läsas.']);
}
