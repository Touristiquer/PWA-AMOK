<?php
require_once __DIR__ . '/../server/config/headers.php';
require_once __DIR__ . '/../server/ctrl/CtrlInfoSuivi.php';

$ctrl = new CtrlInfoSuivi();

switch ($_SERVER['REQUEST_METHOD']) {
    case 'GET':
        if (isset($_GET['alerte_id'])) {
            // GET /api/suivi?alerte_id=1
            $ctrl->getLatestInfoForAlerte(intval($_GET['alerte_id']));
        } elseif (isset($_GET['etablissement_id'])) {
            // GET /api/suivi?etablissement_id=1
            $ctrl->getLatestInfoForEtablissement(intval($_GET['etablissement_id']));
        } elseif (isset($_GET['all']) && isset($_GET['alerte_id'])) {
            // GET /api/suivi?all=1&alerte_id=1
            $ctrl->setInfoSuiviByAlerteFK(intval($_GET['alerte_id']));
        } else {
            echo json_encode(['success' => false, 'error' => 'Paramètres requis (alerte_id ou etablissement_id)']);
        }
        break;

    case 'POST':
        $input = json_decode(file_get_contents('php://input'), true);
        if (isset($_GET['update']) && isset($input['alerte_id'])) {
            // POST /api/suivi?update=1 (mise à jour)
            $ctrl->updateInfoSuivi($input);
        } else {
            // POST /api/suivi (création)
            $ctrl->createInfoSuivi($input);
        }
        break;

    default:
        echo json_encode(['success' => false, 'error' => 'Méthode non supportée']);
}
?>