<?php
/**
 * SváMi Stav – odeslání poptávky e-mailem (volitelné).
 *
 * Použití: v assets/js/main.js nastavte FORM_ENDPOINT: "/poptavka.php".
 * Funguje na hostingu s PHP a povolenou funkcí mail(). Pokud e-maily
 * nedorazí (častý důvod: chybějící SPF/DKIM u domény), použijte raději
 * službu typu Formspree nebo SMTP odesílání přes hosting.
 */

// ---------------- NASTAVENÍ ----------------
$TO_EMAIL   = 'info@svamistav.cz';          // kam poptávky chodí
$FROM_EMAIL = 'web@svamistav.cz';           // odesílatel – musí být na doméně webu
$ALLOWED_SERVICES = [
    'rekonstrukce' => 'Rekonstrukce',
    'stavby' => 'Stavby',
    'cenovy-odhad' => 'Cenový odhad',
    'stehovani' => 'Stěhování',
    'primy-odkup-nemovitosti' => 'Přímý odkup nemovitostí',
    'graficke-navrhy' => 'Grafické návrhy a vizualizace',
    'jine' => 'Jiné / nevím',
];
// -------------------------------------------

header('Content-Type: application/json; charset=utf-8');

function fail($code, $msg) {
    http_response_code($code);
    echo json_encode(['ok' => false, 'error' => $msg], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    fail(405, 'Metoda není povolena.');
}

// Honeypot – boti vyplní skryté pole. Tváříme se, že vše proběhlo.
if (!empty($_POST['web'])) {
    echo json_encode(['ok' => true]);
    exit;
}

function field($name, $max = 200) {
    $v = isset($_POST[$name]) ? trim((string) $_POST[$name]) : '';
    $v = str_replace(["\r", "\0"], '', $v);
    return mb_substr($v, 0, $max, 'UTF-8');
}

$name     = field('jmeno', 120);
$phone    = field('telefon', 40);
$email    = field('email', 160);
$service  = field('sluzba', 60);
$location = field('lokalita', 160);
$message  = field('zprava', 5000);
$consent  = field('souhlas', 10);
$page     = field('stranka', 300);

// Jednoduché omezení frekvence (1 poptávka za 30 s z jedné IP)
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$lock = sys_get_temp_dir() . '/svami_' . md5($ip);
if (file_exists($lock) && (time() - filemtime($lock)) < 30) {
    fail(429, 'Příliš mnoho požadavků. Zkuste to prosím za chvíli.');
}

if (mb_strlen($name, 'UTF-8') < 2) fail(422, 'Vyplňte prosím jméno.');
if ($phone === '' && $email === '') fail(422, 'Vyplňte prosím telefon nebo e-mail.');
if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) fail(422, 'Neplatný e-mail.');
if ($phone !== '' && !preg_match('/^[0-9 +()\/-]{9,20}$/', $phone)) fail(422, 'Neplatné telefonní číslo.');
if (!isset($ALLOWED_SERVICES[$service])) fail(422, 'Vyberte prosím službu.');
if ($consent !== 'ano') fail(422, 'Chybí souhlas se zpracováním údajů.');

$serviceLabel = $ALLOWED_SERVICES[$service];
$subject = 'Poptávka z webu – ' . $serviceLabel;
$body = "Nová poptávka z webu svamistav.cz\n\n"
    . "Jméno: $name\n"
    . "Telefon: $phone\n"
    . "E-mail: $email\n"
    . "Služba: $serviceLabel\n"
    . "Lokalita: $location\n\n"
    . "Popis:\n$message\n\n"
    . "Stránka: $page\n"
    . 'Odesláno: ' . date('j. n. Y H:i') . "\n";

$headers = [
    'From: =?UTF-8?B?' . base64_encode('SváMi Stav – web') . '?= <' . $FROM_EMAIL . '>',
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
];
// Reply-To jen s ověřeným e-mailem (ochrana proti vkládání hlaviček)
if ($email !== '' && filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $headers[] = 'Reply-To: ' . $email;
}

$encodedSubject = '=?UTF-8?B?' . base64_encode($subject) . '?=';
$sent = @mail($TO_EMAIL, $encodedSubject, $body, implode("\r\n", $headers), '-f' . $FROM_EMAIL);

if (!$sent) {
    fail(500, 'E-mail se nepodařilo odeslat.');
}

@touch($lock);
echo json_encode(['ok' => true]);
