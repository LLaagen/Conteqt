Conteqt PHP mail solution
=========================

The endpoint is api/contact.php and requires PHP 7.4 or newer.

Default configuration:
- Recipient: conteqtab@gmail.com
- It uses the web host's PHP mail() transport.
- No SMTP password is stored in the website.

Optional environment variables:
- CONTEQT_MAIL_TO: recipient address
- CONTEQT_MAIL_FROM: a from address on your owned domain

For reliable delivery, the web domain should have SPF, DKIM and DMARC
configured. If the web host's mail() function is not reliable, replace it
with authenticated SMTP or a transactional mail provider. Never put provider
API keys or SMTP passwords in JavaScript or public PHP files.

The endpoint accepts callback, quote and contact form submissions. It:
- requires POST
- validates required fields
- checks the GDPR checkbox
- rejects honeypot submissions
- limits submissions per browser session
- escapes line breaks and uses a plain-text email

Recommended test:
curl -X POST https://your-domain.se/api/contact.php ^
  -H "Content-Type: application/json" ^
  -d "{\"formType\":\"contact\",\"name\":\"Testperson\",\"email\":\"test@example.com\",\"phone\":\"0700000000\",\"subject\":\"Test\",\"message\":\"Testmeddelande\",\"gdpr\":true}"
