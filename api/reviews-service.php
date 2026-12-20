<?php
declare(strict_types=1);

require_once __DIR__ . '/content-store.php';

const GOOGLE_REVIEWS_CACHE_TTL = 86400;

function readGoogleReviewsCache(): ?array
{
    $path = contentStoreDirectory() . DIRECTORY_SEPARATOR . 'google-reviews-cache.json';
    if (!is_file($path)) {
        return null;
    }

    if (!is_readable($path)) {
        error_log('Conteqt: Google reviews cache is not readable.');
        return null;
    }

    $cached = json_decode((string) file_get_contents($path), true);
    if (!is_array($cached) || !is_int($cached['fetched_at'] ?? null) || !is_array($cached['response'] ?? null)) {
        error_log('Conteqt: Google reviews cache is invalid JSON.');
        return null;
    }

    return $cached;
}

function writeGoogleReviewsCache(array $googleResponse, string $placeId): bool
{
    $directory = contentStoreDirectory();
    $path = $directory . DIRECTORY_SEPARATOR . 'google-reviews-cache.json';
    $temporaryPath = $path . '.' . bin2hex(random_bytes(6)) . '.tmp';
    $json = json_encode(
        ['fetched_at' => time(), 'place_id' => $placeId, 'response' => $googleResponse],
        JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES
    );
    if (!is_string($json) || file_put_contents($temporaryPath, $json, LOCK_EX) === false) {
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

function requestGooglePlace(string $placeId, string $apiKey): ?array
{
    $url = 'https://places.googleapis.com/v1/places/' . rawurlencode($placeId);
    $headers = [
        'X-Goog-Api-Key: ' . $apiKey,
        'X-Goog-FieldMask: rating,userRatingCount,reviews',
    ];

    if (function_exists('curl_init')) {
        $curl = curl_init($url);
        if ($curl === false) {
            return null;
        }
        curl_setopt_array($curl, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_HTTPHEADER => $headers,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_TIMEOUT => 12,
        ]);
        $response = curl_exec($curl);
        $status = (int) curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
        curl_close($curl);
        if (!is_string($response) || $status < 200 || $status >= 300) {
            return null;
        }
    } else {
        $context = stream_context_create([
            'http' => [
                'method' => 'GET',
                'header' => implode("\r\n", $headers),
                'timeout' => 12,
                'ignore_errors' => true,
            ],
        ]);
        $response = @file_get_contents($url, false, $context);
        $status = 0;
        foreach ($http_response_header ?? [] as $header) {
            if (preg_match('/^HTTP\/\S+\s+(\d{3})/', $header, $matches) === 1) {
                $status = (int) $matches[1];
            }
        }
        if (!is_string($response) || $status < 200 || $status >= 300) {
            return null;
        }
    }

    $decoded = json_decode($response, true);
    return is_array($decoded) ? $decoded : null;
}

function googleReviewsCacheMatchesPlace(?array $cache, string $placeId): bool
{
    return $cache !== null && ($placeId === '' || ($cache['place_id'] ?? '') === $placeId);
}

function googleReviewsCacheIsFresh(?array $cache, string $placeId): bool
{
    if (!googleReviewsCacheMatchesPlace($cache, $placeId)) {
        return false;
    }

    $age = time() - $cache['fetched_at'];
    return $age >= 0 && $age < GOOGLE_REVIEWS_CACHE_TTL;
}

function normalizeGoogleReview(array $review): ?array
{
    $attribution = is_array($review['authorAttribution'] ?? null) ? $review['authorAttribution'] : [];
    $textValue = is_array($review['text'] ?? null) ? ($review['text']['text'] ?? '') : '';
    $authorValue = $attribution['displayName'] ?? '';
    $ratingValue = $review['rating'] ?? null;
    if (!is_string($authorValue) || !is_string($textValue) || !is_numeric($ratingValue)) {
        return null;
    }

    $author = trim($authorValue);
    $text = trim($textValue);
    $rating = (int) $ratingValue;
    if ($author === '' || $text === '' || (float) $ratingValue !== (float) $rating || $rating < 1 || $rating > 5) {
        return null;
    }

    $publishTime = is_string($review['publishTime'] ?? null) ? $review['publishTime'] : '';
    $date = preg_match('/^\d{4}-\d{2}-\d{2}/', $publishTime, $matches) === 1 ? $matches[0] : '';
    $urlValue = $review['googleMapsUri'] ?? '';
    $url = is_string($urlValue) ? trim($urlValue) : '';
    if ($url !== '' && (filter_var($url, FILTER_VALIDATE_URL) === false
        || !in_array(strtolower((string) parse_url($url, PHP_URL_SCHEME)), ['http', 'https'], true))) {
        $url = '';
    }

    return [
        'author' => $author,
        'rating' => $rating,
        'text' => $text,
        'date' => $date,
        'source' => 'Google',
        'url' => $url,
        'origin' => 'google',
    ];
}

function normalizeManualReview(array $review): ?array
{
    $authorValue = $review['author'] ?? '';
    $textValue = $review['text'] ?? '';
    $ratingValue = $review['rating'] ?? null;
    if (!is_string($authorValue) || !is_string($textValue) || !is_numeric($ratingValue)) {
        return null;
    }
    $author = trim($authorValue);
    $text = trim($textValue);
    $rating = (int) $ratingValue;
    if ($author === '' || $text === '' || (float) $ratingValue !== (float) $rating || $rating < 1 || $rating > 5) {
        return null;
    }

    $dateValue = $review['date'] ?? '';
    $sourceValue = $review['source'] ?? 'Google';
    $urlValue = $review['url'] ?? '';
    if (!is_string($dateValue) || !is_string($sourceValue) || !is_string($urlValue)) {
        return null;
    }

    $date = trim($dateValue);
    if ($date !== '' && (preg_match('/^\d{4}-\d{2}-\d{2}$/', $date) !== 1
        || !checkdate((int) substr($date, 5, 2), (int) substr($date, 8, 2), (int) substr($date, 0, 4)))) {
        $date = '';
    }
    $source = trim($sourceValue) ?: 'Google';
    $url = trim($urlValue);
    if ($url !== '' && (filter_var($url, FILTER_VALIDATE_URL) === false
        || !in_array(strtolower((string) parse_url($url, PHP_URL_SCHEME)), ['http', 'https'], true))) {
        $url = '';
    }

    return [
        'author' => $author,
        'rating' => $rating,
        'text' => $text,
        'date' => $date,
        'source' => $source,
        'url' => $url,
        'origin' => 'manual',
    ];
}

function reviewDeduplicationKey(array $review): string
{
    $author = preg_replace('/\s+/', ' ', trim($review['author']));
    $text = preg_replace('/\s+/', ' ', trim($review['text']));
    if (function_exists('mb_strtolower')) {
        $author = mb_strtolower($author, 'UTF-8');
        $text = mb_strtolower($text, 'UTF-8');
    } else {
        $author = strtolower($author);
        $text = strtolower($text);
    }
    if (function_exists('mb_substr')) {
        $text = mb_substr($text, 0, 40, 'UTF-8');
    } elseif (preg_match('/^.{0,40}/us', $text, $matches) === 1) {
        $text = $matches[0];
    } else {
        $text = substr($text, 0, 40);
    }
    return $author . '|' . $text;
}

function getCombinedReviews(bool $forceRefresh = false): array
{
    $content = readContentStore();
    $apiKey = contentStoreGooglePlacesApiKey();
    $placeId = contentStoreGooglePlaceId();
    $cache = readGoogleReviewsCache();
    $googleData = null;
    $googleFetched = false;

    if (!$forceRefresh && googleReviewsCacheIsFresh($cache, $placeId)) {
        $googleData = $cache['response'];
    } elseif ($apiKey !== '' && $placeId !== '') {
        $lock = fopen(contentStoreDirectory() . DIRECTORY_SEPARATOR . 'google-reviews.lock', 'c');
        if ($lock !== false && flock($lock, LOCK_EX)) {
            try {
                if (!$forceRefresh) {
                    $cache = readGoogleReviewsCache();
                    if (googleReviewsCacheIsFresh($cache, $placeId)) {
                        $googleData = $cache['response'];
                    }
                }

                if ($googleData === null) {
                    $googleData = requestGooglePlace($placeId, $apiKey);
                    if ($googleData !== null) {
                        $googleFetched = true;
                        if (!writeGoogleReviewsCache($googleData, $placeId)) {
                            error_log('Conteqt: could not write Google reviews cache.');
                        }
                    }
                }
                if ($googleData === null) {
                    $cache = readGoogleReviewsCache();
                    if (googleReviewsCacheMatchesPlace($cache, $placeId)) {
                        $googleData = $cache['response'];
                    }
                }
            } finally {
                flock($lock, LOCK_UN);
                fclose($lock);
            }
        } else {
            if (is_resource($lock)) {
                fclose($lock);
            }
            error_log('Conteqt: could not lock Google reviews cache.');
            if (googleReviewsCacheMatchesPlace($cache, $placeId)) {
                $googleData = $cache['response'];
            }
        }
    } elseif (googleReviewsCacheMatchesPlace($cache, $placeId)) {
        $googleData = $cache['response'];
    }

    $reviews = [];
    $googleReviews = is_array($googleData['reviews'] ?? null) ? $googleData['reviews'] : [];
    foreach ($googleReviews as $review) {
        if (!is_array($review)) {
            continue;
        }
        $normalized = normalizeGoogleReview($review);
        if ($normalized !== null) {
            $reviews[] = $normalized;
        }
    }

    $manualReviews = is_array($content['reviews'] ?? null) ? $content['reviews'] : [];
    foreach ($manualReviews as $review) {
        if (!is_array($review)) {
            continue;
        }
        $normalized = normalizeManualReview($review);
        if ($normalized !== null) {
            $reviews[] = $normalized;
        }
    }

    $uniqueReviews = [];
    $seen = [];
    foreach ($reviews as $review) {
        $key = reviewDeduplicationKey($review);
        if (isset($seen[$key])) {
            continue;
        }
        $seen[$key] = true;
        $uniqueReviews[] = $review;
    }

    $googleRating = $googleData['rating'] ?? null;
    $googleRatingCount = $googleData['userRatingCount'] ?? null;
    $rating = is_numeric($googleRating) && (float) $googleRating >= 1 && (float) $googleRating <= 5
        ? (float) $googleRating
        : null;
    $ratingCount = is_numeric($googleRatingCount) && (int) $googleRatingCount >= 0
        ? (int) $googleRatingCount
        : null;

    return [
        'reviews' => $uniqueReviews,
        'rating' => $rating,
        'userRatingCount' => $ratingCount,
        'write_review_url' => $placeId !== ''
            ? 'https://search.google.com/local/writereview?placeid=' . rawurlencode($placeId)
            : null,
        'google_configured' => $apiKey !== '' && $placeId !== '',
        'google_fetched' => $googleFetched,
    ];
}
