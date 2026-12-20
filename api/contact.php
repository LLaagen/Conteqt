<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

const DEFAULT_MAIL_TO = 'conteqtab@gmail.com';
const DEFAULT_MAIL_FROM = 'noreply@your-domain.tld'; // Replace with an active One.com mailbox.

$recipient = getenv('CONTEQT_MAIL_TO') ?: DEFAULT_MAIL_TO;
$sender = getenv('CONTEQT_MAIL_FROM') ?: DEFAULT_MAIL_FROM;

function jsonResponse(int $status, array $payload): void
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function cleanText(array $post, string $key, int $maxLength = 2000): string
{
    $value = isset($post[$key]) ? (string) $post[$key] : '';
    $value = trim(str_replace(["\r", "\n"], ' ', $value));
    return function_exists('mb_substr')
        ? mb_substr($value, 0, $maxLength)
        : substr($value, 0, $maxLength);
}

function validEmail(string $email): bool
{
    return filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(405, ['ok' => false, 'message' => 'Metoden tillåts inte.']);
}

$contentType = $_SERVER['CONTENT_TYPE'] ?? '';
if (stripos($contentType, 'application/json') !== false) {
    $input = json_decode((string) file_get_contents('php://input'), true);
    if (!is_array($input)) {
        jsonResponse(400, ['ok' => false, 'message' => 'Ogiltig förfrågan.']);
    }
    $post = $input;
} else {
    $post = $_POST;
}

if (cleanText($post, 'website') !== '') {
    jsonResponse(200, ['ok' => true, 'message' => 'Förfrågan mottagen.']);
}

$formType = cleanText($post, 'formType', 40);
$allowedTypes = ['callback', 'quote', 'contact'];
if (!in_array($formType, $allowedTypes, true)) {
    jsonResponse(400, ['ok' => false, 'message' => 'Ogiltig formulärtyp.']);
}

$name = cleanText($post, 'name', 120);
$phone = cleanText($post, 'phone', 50);
$email = cleanText($post, 'email', 254);
$gdpr = isset($post['gdpr']) && ($post['gdpr'] === true || $post['gdpr'] === 'on' || $post['gdpr'] === '1');

if ($name === '' || strlen($name) < 2) {
    jsonResponse(422, ['ok' => false, 'message' => 'Ange ditt namn.']);
}
if (!$gdpr) {
    jsonResponse(422, ['ok' => false, 'message' => 'Samtycke krävs.']);
}

$bodyLines = [
    'Ny förfrågan från conteqt.se',
    'Typ: ' . $formType,
    'Namn: ' . $name,
];

if ($phone !== '') {
    $bodyLines[] = 'Telefon: ' . $phone;
}

if ($formType === 'callback') {
    $bodyLines[] = 'Önskad tid: ' . cleanText($post, 'time', 100);
    if ($phone === '') {
        jsonResponse(422, ['ok' => false, 'message' => 'Ange ditt telefonnummer.']);
    }
} elseif ($formType === 'quote') {
    $email = cleanText($post, 'email', 254);
    if (!validEmail($email)) {
        jsonResponse(422, ['ok' => false, 'message' => 'Ange en giltig e-postadress.']);
    }
    $type = cleanText($post, 'type', 100);
    $location = cleanText($post, 'location', 200);
    $description = cleanText($post, 'description', 5000);
    if ($type === '' || $location === '' || $description === '') {
        jsonResponse(422, ['ok' => false, 'message' => 'Fyll i typ av tjänst, ort/adress och beskrivning.']);
    }
    $bodyLines[] = 'E-post: ' . $email;
    $bodyLines[] = 'Typ av tjänst: ' . $type;
    $bodyLines[] = 'Ort/adress: ' . $location;
    $bodyLines[] = 'Önskad tidsplan: ' . cleanText($post, 'time', 100);
    $bodyLines[] = 'Uppskattad omfattning: ' . cleanText($post, 'scope', 100);
    $bodyLines[] = '';
    $bodyLines[] = 'Beskrivning:';
    $bodyLines[] = $description;
} else {
    if (!validEmail($email)) {
        jsonResponse(422, ['ok' => false, 'message' => 'Ange en giltig e-postadress.']);
    }
    $subjectText = cleanText($post, 'subject', 100);
    $message = cleanText($post, 'message', 5000);
    if ($subjectText === '' || $message === '') {
        jsonResponse(422, ['ok' => false, 'message' => 'Fyll i ämne och meddelande.']);
    }
    $bodyLines[] = 'E-post: ' . $email;
    $bodyLines[] = 'Ämne: ' . $subjectText;
    $bodyLines[] = '';
    $bodyLines[] = 'Meddelande:';
    $bodyLines[] = $message;
}

if (session_status() !== PHP_SESSION_ACTIVE) {
    session_start();
}
$now = time();
$_SESSION['conteqt_mail_attempts'] = array_values(array_filter(
    $_SESSION['conteqt_mail_attempts'] ?? [],
    static fn ($timestamp) => is_int($timestamp) && $timestamp > $now - 600
));
if (count($_SESSION['conteqt_mail_attempts']) >= 5) {
    jsonResponse(429, ['ok' => false, 'message' => 'För många försök. Försök igen om en stund.']);
}

$subjectLabels = [
    'callback' => 'Förfrågan om samtal',
    'quote' => 'Ny offertförfrågan',
    'contact' => 'Nytt meddelande via kontaktsidan',
];
$subject = '=?UTF-8?B?' . base64_encode($subjectLabels[$formType]) . '?=';
$body = implode("\r\n", $bodyLines) . "\r\n";

$headers = [
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
    'From: Conteqt webbplats <' . $sender . '>',
];
if (validEmail($email)) {
    $headers[] = 'Reply-To: ' . $email;
}

if (!mail($recipient, $subject, $body, implode("\r\n", $headers))) {
    error_log('Conteqt: PHP mail() could not send a form request.');
    jsonResponse(502, ['ok' => false, 'message' => 'Mejlet kunde inte skickas. Ring eller mejla oss direkt.']);
}

$_SESSION['conteqt_mail_attempts'][] = $now;
jsonResponse(200, ['ok' => true, 'message' => 'Förfrågan har skickats.']);
