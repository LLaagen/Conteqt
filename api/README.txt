Conteqt PHP mail solution
=========================

The endpoints in api/ require PHP 7.4 or newer.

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

Admin editor and JSON storage
=============================

Open https://your-domain.se/admin.html after setup. Admin login can edit
projects completed, prices, contact details, service areas, map URLs, and
testimonials and reviews. Project images must first be uploaded with FTP to
the public img/ folder; enter a path such as img/project-photo.jpg in the
editor.

The private configuration and content data must be outside the public web
root. When the sibling httpd.private directory exists, the PHP endpoints use
httpd.private/conteqt-private. For One.com, the layout is:

  /ACCOUNT/httpd.private/conteqt-private/config.php
  /ACCOUNT/httpd.www/ (the website files)

Otherwise, the endpoints use a directory named conteqt-private next to the
public web root. For a typical cPanel account:

  /home/ACCOUNT/conteqt-private/config.php
  /home/ACCOUNT/conteqt-private/content.json
  /home/ACCOUNT/public_html/ (the website files)

If your paths differ, set CONTEQT_PRIVATE_DIR in your PHP hosting settings to
the full path of the private directory. Create config.php with this content,
replacing the example hash with a hash generated for a strong unique password:

  <?php
  return [
      'admin_password_hash' => '$2y$...paste-generated-hash-here...',
  ];

Generate a password hash on a machine with PHP installed:

  php -r "echo password_hash(readline('Admin password: '), PASSWORD_DEFAULT), PHP_EOL;"

Never put the real password or config.php in public_html or commit it to source
control. Keep the private directory readable/writable only by your hosting
account (normally 700 for the directory and 600 for config.php/content.json).
The content JSON is created on the first successful save.

Enable HTTPS before using the admin login; the admin API rejects HTTP
requests. Confirm the hosting supports PHP sessions and that the PHP process
can create/write to the private directory.
The admin session expires after 30 minutes idle. Keep a backup of content.json.
Failed admin login attempts are rate-limited by a temporary hash of the
connecting IP address; records older than 15 minutes are removed.

Google Places reviews
=====================

Configure the Google Place ID and Google Places API (New) key in the
"Google Reviews-inställningar" section of /admin.html. The API key is stored
in the private config.php, is never sent back to the browser, and is omitted
from the public reviews response. Leaving the key field blank keeps the
current value; the clear option removes the saved value. The environment
variables GOOGLE_PLACES_API_KEY and GOOGLE_PLACE_ID are supported as
fallbacks.

Enable Places API (New) and billing in Google Cloud. Restrict the key to the
Places API and, where possible, to the hosting account's stable outbound IP.
The API response is cached in the private directory for 24 hours. Use
"Uppdatera Google-recensioner nu" to request a refresh; a failed refresh keeps
the previous cache when available. Reviews added in the admin editor are
combined with Google reviews and deduplicated before public display.
