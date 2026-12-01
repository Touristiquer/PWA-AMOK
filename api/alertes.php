<?php
require_once __DIR__ . '/../server/config/headers.php';
require_once __DIR__ . '/../server/ctrl/CtrlAlerte.php';

$ctrl = new CtrlAlerte();

switch ($_SERVER['REQUEST_METHOD']) {
    case 'GET':
        if (isset($_GET['id'])) {
            // GET /api/alertes?id=1
            $ctrl->getAlertes(intval($_GET['id']));
        } elseif (isset($_GET['etablissement_id'])) {
            // GET /api/alertes?etablissement_id=1
            $ctrl->getAlertesByEtablissement(intval($_GET['etablissement_id']));
        } elseif (isset($_GET['details']) && isset($_GET['id'])) {
            // GET /api/alertes?details=1&id=1
            $ctrl->getAlerteDetails(intval($_GET['id']));
        } else {
            // GET /api/alertes
            $ctrl->getActiveAlertes();
        }
        break;

    case 'POST':
        $input = json_decode(file_get_contents('php://input'), true);
        if (isset($_GET['id'])) {
            // POST /api/alertes?id=1 (mise à jour - pas implémentée)
            echo json_encode(['success' => false, 'error' => 'Mise à jour d\'alerte non implémentée']);
        } else {
            // POST /api/alertes (création)
            $ctrl->createAlerte($input);
        }
        break;

    case 'DELETE':
        if (isset($_GET['id'])) {
            // DELETE /api/alertes?id=1
            $ctrl->disableAlerte(intval($_GET['id']));
        } else {
            echo json_encode(['success' => false, 'error' => 'ID requis pour suppression']);
        }
        break;

    default:
        echo json_encode(['success' => false, 'error' => 'Méthode non supportée']);
}
?>