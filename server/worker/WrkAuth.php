<?php

require_once __DIR__ . '/../../client/lib/src/Exception.php';
require_once __DIR__ . '/../../client/lib/src/PHPMailer.php';
require_once __DIR__ . '/../../client/lib/src/SMTP.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require_once __DIR__ . '/../config/mail_config.php';

/**
 * Classe WrkAuth
 * Gère la logique de validation d'email et l'envoi de code
 *
 * @version 1.0
 * @author Romain Benedetti
 * @project PWA AMOK
 */
class WrkAuth
{
    private const ALLOWED_DOMAINS = ['@edufr.ch', '@studentfr.ch'];

    public function __construct()
    {
    }


    /**
     * Vérifie si l'adresse email appartient à un domaine autorisé
     * @param string $email
     * @return bool
     */
    public function isEmailDomainValid(string $email): bool
    {
        foreach (self::ALLOWED_DOMAINS as $domain) {
            if (str_ends_with($email, $domain)) {
                return true;
            }
        }
        return false;
    }

    /**
     * Génère un code de vérification à 6 chiffres
     * @return string
     */
    public function generateVerificationCode(): string
    {
        return str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
    }

    /**
     * Stocke le code de vérification dans la session
     * @param string $email
     * @param string $code
     * @return void
     */
    public function storeCodeInSession(string $email, string $code): void
    {
        $_SESSION['verification'] = [
            'email' => $email,
            'code' => $code,
            'expires' => time() + 300 // 5 minutes
        ];
    }

    /**
     * Vérifie si le code fourni est correct et non expiré
     * @param string $email
     * @param string $code
     * @return bool
     */
    public function validateCode(string $email, string $code): bool
    {
        if (!isset($_SESSION['verification'])) {
            return false;
        }

        $verif = $_SESSION['verification'];

        return $verif['email'] === $email &&
            $verif['code'] === $code &&
            time() <= $verif['expires'];
    }

    /**
     * Envoie un email contenant le code de vérification
     * @param string $email
     * @param string $code
     * @return bool
     */
    public function sendVerificationEmail(string $email, string $code): bool
    {
        $mail = new PHPMailer(true);

        try {
            // Configuration serveur SMTP (voir mail_config.php)
            $mail->isSMTP();
            $mail->Host = SMTP_HOST;
            $mail->SMTPAuth = true;
            $mail->Username = SMTP_USERNAME;
            $mail->Password = SMTP_PASSWORD;
            $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
            $mail->Port = SMTP_PORT;

            // Destinataire
            $mail->setFrom(SOURCE_ADDRESS, SOURCE_NAME);
            $mail->addAddress($email);

            // Contenu
            $mail->isHTML(true);
            $mail->Subject = 'Votre code de vérification AMOK';
            $mail->Body = "<p>Bonjour,</p><p>Voici votre code de vérification : <strong>$code</strong></p><p>Ce code est valable pendant 5 minutes.</p>";

            $mail->send();
            return true;
        } catch (Exception $e) {
            error_log("Erreur PHPMailer : " . $mail->ErrorInfo);
            return false;
        }
    }

}
?>