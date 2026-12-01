<?php

/**
 * Configuration SMTP pour l'envoi des emails via PHPMailer.
 * Copier ce fichier en mail_config.php et remplir les valeurs.
 */
define('SMTP_HOST', "smtp.exemple.ch");
define('SMTP_AUTH', true);
define('SMTP_USERNAME', "no-reply@exemple.ch");
define('SMTP_PASSWORD', "mot-de-passe");
define('SMTP_SECURE', PHPMailer::ENCRYPTION_SMTPS);
define('SMTP_PORT', 465);

define('MAIL_CHARSET', "UTF-8");
define('MAIL_ENCODING', "quoted-printable");
define('MAIL_LANGUAGE', "fr");

define('SOURCE_ADDRESS', SMTP_USERNAME);
define('SOURCE_NAME', "Alerte AMOK");

?>
