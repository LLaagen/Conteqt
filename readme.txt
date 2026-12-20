Conteqt AB website
==================

This is a static HTML/CSS/JavaScript website with PHP endpoints for form
delivery and the password-protected content editor.

Website pages include services, inspiration, articles, reviews, company
information, contact, quote requests, service areas, and privacy/cookie
policies.

Requirements
------------

- Web hosting with PHP 7.4 or newer.
- HTTPS enabled on the domain.
- PHP sessions enabled.
- The PHP process must be able to write to a private directory outside the
  public web root.
- PHP mail() must be enabled for the contact and quote forms.

Upload the website files and folders to the web root (often public_html).
Keep the directory structure intact, including api/, css/, img/, and js/.
The website's PHP features will not work when opening the HTML files directly
from your computer or on static-only hosting.

One.com deployment
------------------

1. Enable SSL in the One.com control panel before launching the website.
2. Upload the site files and folders into httpd.www using FTP/File Manager.
   Include the root .htaccess file (show hidden files if necessary). Do not
   upload .git/ or readme.txt.
3. In the account's sibling httpd.private/ directory, create
   conteqt-private/config.php. The final path should be:

     httpd.private/conteqt-private/config.php

   Put the admin_password_hash configuration shown below in that file.
   The content JSON and login-attempt data will be created there automatically.
4. In api/contact.php, change DEFAULT_MAIL_FROM to an active email address
   whose domain is hosted on this One.com account. Change DEFAULT_MAIL_TO if
   you want form submissions delivered to another mailbox. The existing
   CONTEQT_MAIL_FROM and CONTEQT_MAIL_TO environment-variable overrides are
   still supported.
5. Test HTTPS redirects, admin login/save, all three forms, and both maps.

The PHP content store automatically uses httpd.private/conteqt-private when
httpd.private exists. Otherwise, it falls back to conteqt-private next to the
web root. CONTEQT_PRIVATE_DIR can override either location.

Contact forms and email
-----------------------

The contact page, quote form, and "Bli uppringd" form submit to api/contact.php.
The endpoint currently uses PHP mail() and sends to conteqtab@gmail.com by
default.

Optional PHP environment variables:

- CONTEQT_MAIL_TO: destination email address.
- CONTEQT_MAIL_FROM: sender address on your own domain.

Configure SPF, DKIM, and DMARC for the sending domain and test that messages
arrive in the inbox (and not spam). If the hosting provider does not reliably
support PHP mail(), use authenticated SMTP or a transactional email provider.
Keep SMTP passwords and provider API keys private; do not put them in
JavaScript or public files.

Admin editor and content
------------------------

After completing the private setup below, open:

  https://your-domain.se/admin.html

The editor can update:

- Completed-project count and project gallery entries.
- Service prices.
- Company contact details, service areas, and map links.
- Customer testimonials.
- Manual reviews, Google Place ID, and the private Google Places API key.

Changes are saved to a JSON file outside the public web root and loaded by the
public website. To add a project photo, upload it by FTP to the public img/
folder, then enter its path in the editor, for example:

  img/roof-project-2026.jpg

Do not upload private files or credentials to img/ or any other public folder.

Private admin setup
-------------------

Create a private directory next to the public web root. On One.com, the layout
is:

  /home/ACCOUNT/httpd.private/conteqt-private/config.php
  /home/ACCOUNT/httpd.private/conteqt-private/content.json (created on save)
  /home/ACCOUNT/httpd.www/ (website files on One.com)

The application uses httpd.private/conteqt-private when available. Otherwise,
it uses a directory named conteqt-private next to the web root. If your
hosting uses another location, configure CONTEQT_PRIVATE_DIR with the full
path to the private directory.

Generate a password hash on a computer with PHP installed:

  php -r "echo password_hash(readline('Admin password: '), PASSWORD_DEFAULT), PHP_EOL;"

Create config.php in the private directory with the resulting hash:

  <?php
  return [
      'admin_password_hash' => 'PASTE_THE_HASH_HERE',
  ];

Use a unique, strong password. Never put the real password or config.php
inside public_html or commit it to source control. Limit access to the private
directory and files to your hosting account (typically directory mode 700 and
file mode 600). Back up content.json after making admin changes.

Admin authentication requires HTTPS. The admin session expires after 30
minutes without activity; login attempts are rate-limited. If saving fails,
check that the private directory exists and is writable by PHP.

Google reviews
--------------

In /admin.html, enter the Google Place ID and a Google Places API (New) key in
the Google Reviews settings. Enable Places API (New) and billing in Google
Cloud, and restrict the key to the Places API; apply an IP restriction too if
your host provides a stable outbound IP. The key is stored in the private
config.php and is never returned to the browser. Leaving the key field blank
keeps the existing key. Environment variables GOOGLE_PLACES_API_KEY and
GOOGLE_PLACE_ID are supported as fallbacks.

Automatic reviews are cached privately for 24 hours. Admin can request an
immediate refresh. Manually managed reviews are edited in the Recensioner
section of the admin editor and combined with Google reviews on
recensioner.html. Google reviews remain available from the last cache if an
API request fails.

Maps and consent
----------------

Google Maps embeds are only loaded after the visitor approves the "Externa
tjänster / Kartor" consent category or explicitly chooses "Godkänn & visa
karta". Office and service-area maps have separate links and can be changed
in the admin editor.

Project files
-------------

- index.html and other root HTML files: website pages.
- css/styles.css: shared layout and styling.
- js/main.js: navigation, form submissions, and shared interactions.
- js/site-config.js: public defaults and loading of saved site content.
- js/consent.js: cookie preferences and consent-gated maps.
- js/admin.js and admin.html: content editor.
- api/contact.php: contact, quote, and callback email endpoint.
- api/admin.php, api/content.php, api/content-store.php: admin APIs and JSON
  content storage.
- api/reviews.php and api/reviews-service.php: public combined reviews and
  private Google API/cache handling.
- api/README.txt: additional mail and hosting setup notes.

Before launch
-------------

1. Configure HTTPS and the private admin directory/password hash.
2. Verify PHP sessions, file permissions, and the PHP mail transport.
3. Submit each form on the live HTTPS site and confirm the email arrives.
4. Sign in at /admin.html, save a test change, and confirm the public page
   displays it.
5. Test both map links and consent behavior.
6. Replace any remaining draft company details and only publish customer
   testimonials with permission.
