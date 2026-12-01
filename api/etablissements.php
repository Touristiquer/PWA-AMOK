<?php
require_once __DIR__ . '/../server/config/headers.php';
require_once __DIR__ . '/../server/ctrl/CtrlEtablissement.php';

$ctrl = new CtrlEtablissement();

switch ($_SERVER['REQUEST_METHOD']) {
    case 'GET':
        if (isset($_GET['id'])) {
            // GET /api/etablissements?id=1
            $ctrl->getEtablissementFK(intval($_GET['id']));
        } elseif (isset($_GET['alertes'])) {
            // GET /api/etablissements?alertes=1
            $ctrl->getEtablissementsAlertes();
        } else {
            // GET /api/etablissements
            $ctrl->getEtablissements();
        }
        break;
    case 'POST':
        $input = json_decode(file_get_contents('php://input'), true);
        if (isset($_GET['id']) && isset($input['etat'])) {
            // POST /api/etablissements?id=1 avec {"etat": "TEST"}
            $ctrl->updateEtatAmok(intval($_GET['id']), $input['etat']);
        } else {
            echo json_encode(['success' => false, 'error' => 'Paramètres manquants (id et etat requis)']);
        }
        break;

    default:
        echo json_encode(['success' => false, 'error' => 'Méthode non supportée']);
}
?>