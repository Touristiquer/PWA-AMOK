<?php
require_once __DIR__ . '/../server/config/headers.php';
require_once __DIR__ . '/../server/ctrl/CtrlAuth.php';

$ctrl = new CtrlAuth();

switch ($_SERVER['REQUEST_METHOD']) {
    case 'POST':
        $input = json_decode(file_get_contents('php://input'), true);
        $path = $_SERVER['PATH_INFO'] ?? '';

        if ($path === '/send-code') {
            // POST /api/auth/send-code
            $ctrl->sendVerificationCode($input);
        } elseif ($path === '/verify') {
            // POST /api/auth/verify
            $ctrl->verifyCode($input);
        } else {
            echo json_encode(['success' => false, 'error' => 'Endpoint non trouvé']);
        }
        break;

    default:
        echo json_encode(['success' => false, 'error' => 'Méthode non supportée']);
}

?>