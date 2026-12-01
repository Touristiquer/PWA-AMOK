<?php

require_once __DIR__ . '/../config/headers.php';
require_once __DIR__ . '/../worker/WrkAuth.php';

/**
 * Classe CtrlAuth
 * Contrôleur pour la gestion de la validation d'email par code
 *
 * @version 1.0
 * @author Romain Benedetti
 * @project PWA AMOK
 */
class CtrlAuth
{
    private WrkAuth $wrkAuth;

    public function __construct()
    {
        session_start();
        $this->wrkAuth = new WrkAuth();
    }

    /**
     * Envoie un code de vérification à une adresse email autorisée
     * @param array $vars Données contenant l'email
     * @return void Retourne JSON directement
     */
    public function sendVerificationCode(array $vars): void
    {
        try {
            $email = $vars['email'] ?? '';

            if (!$this->wrkAuth->isEmailDomainValid($email)) {
                echo json_encode([
                    'success' => false,
                    'error' => 'Domaine email non autorisé'
                ]);
                return;
            }

            $code = $this->wrkAuth->generateVerificationCode();
            $this->wrkAuth->storeCodeInSession($email, $code);

            $emailSent = $this->wrkAuth->sendVerificationEmail($email, $code);

            if ($emailSent) {
                echo json_encode([
                    'success' => true,
                    'message' => 'Code envoyé par email'
                ]);
            } else {
                echo json_encode([
                    'success' => false,
                    'error' => "Erreur lors de l'envoi de l'email"
                ]);
            }
        } catch (Exception $e) {
            echo json_encode([
                'success' => false,
                'error' => $e->getMessage()
            ]);
        }
    }

    /**
     * Vérifie si le code saisi correspond à celui enregistré en session
     * @param array $vars Données contenant l'email et le code à vérifier
     * @return void Retourne JSON directement
     */
    public function verifyCode(array $vars): void
    {
        try {
            $email = $vars['email'] ?? '';
            $code = $vars['code'] ?? '';

            if ($this->wrkAuth->validateCode($email, $code)) {
                echo json_encode([
                    'success' => true,
                    'message' => 'Email vérifié avec succès'
                ]);
            } else {
                echo json_encode([
                    'success' => false,
                    'error' => 'Code incorrect ou expiré'
                ]);
            }
        } catch (Exception $e) {
            echo json_encode([
                'success' => false,
                'error' => $e->getMessage()
            ]);
        }
    }
}
?>