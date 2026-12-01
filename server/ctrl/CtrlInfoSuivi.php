<?php
require_once __DIR__ . '/../config/headers.php';
require_once __DIR__ . '/../worker/WrkInfoSuivi.php';

/**
 * Classe CtrlInfoSuivi
 * Contrôleur pour la gestion des informations de suivi d'alertes
 * 
 * @version 1.0
 * @author Romain Benedetti
 * @project PWA AMOK
 */
class CtrlInfoSuivi
{
    private $wrkInfoSuivi;

    public function __construct()
    {
        $this->wrkInfoSuivi = new WrkInfoSuivi();
    }

    /**
     * Crée des informations de suivi pour une alerte
     * @param array $vars Données du suivi (alerte_fk, salle_refuge, nb_personnes, nb_blesses, appeler)
     * @return void Retourne JSON directement
     */
    public function createInfoSuivi(array $vars): void
    {
        try {
            // Validation des paramètres requis
            $required = ['alerte_fk', 'nb_personnes'];
            foreach ($required as $field) {
                if (!isset($vars[$field])) {
                    echo json_encode([
                        'success' => false,
                        'error' => "Paramètre $field manquant"
                    ]);
                    return;
                }
            }

            // Création de l'objet InfoSuivi
            $infoSuivi = new InfoSuivi();
            $infoSuivi->setFk_alerte(intval($vars['alerte_fk']));
            $infoSuivi->setNb_personnes(intval($vars['nb_personnes']));

            // Paramètres optionnels avec valeurs par défaut
            $infoSuivi->setSalle_refuge(isset($vars['salle_refuge']) ? htmlspecialchars($vars['salle_refuge']) : '');
            $infoSuivi->setNb_blesses(isset($vars['nb_blesses']) ? intval($vars['nb_blesses']) : 0);
            $infoSuivi->setAppeler(isset($vars['appeler']) ? intval($vars['appeler']) : 1);

            // Création des informations de suivi
            $infoFK = $this->wrkInfoSuivi->createInfoSuivi($infoSuivi);

            if ($infoFK > 0) {
                echo json_encode([
                    'success' => true,
                    'message' => 'Informations de suivi créées avec succès',
                    'info_fk' => $infoFK,
                    'last_update' => date('Y-m-d H:i:s')
                ]);
            } else {
                echo json_encode([
                    'success' => false,
                    'error' => 'Erreur lors de la création des informations de suivi'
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
     * Met à jour/récupère les informations de suivi d'une alerte
     * @param int $alerteFK Fk de l'alerte
     * @return void Retourne JSON directement
     */
    public function setInfoSuiviByAlerteFK(int $alerteFK): void
    {
        try {
            $infosSuivi = $this->wrkInfoSuivi->setInfoSuiviByAlerteFK($alerteFK);

            $result = [];
            foreach ($infosSuivi as $info) {
                $result[] = $info->toArray();
            }

            echo json_encode([
                'success' => true,
                'data' => $result
            ]);
        } catch (Exception $e) {
            echo json_encode([
                'success' => false,
                'error' => $e->getMessage()
            ]);
        }
    }

    /**
     * Récupère les dernières informations de suivi d'une alerte
     * @param int $alerteFK FK de l'alerte
     * @return void Retourne JSON directement
     */
    public function getLatestInfoForAlerte(int $alerteFK): void
    {
        try {
            $infoSuivi = $this->wrkInfoSuivi->getLatestInfoForAlerte($alerteFK);

            echo json_encode([
                'success' => true,
                'data' => $infoSuivi->toArray()
            ]);
        } catch (Exception $e) {
            echo json_encode([
                'success' => false,
                'error' => $e->getMessage()
            ]);
        }
    }

    /**
     * Récupère toutes les informations de suivi d'un établissement
     * @param int $etablissementFK FK de l'établissement
     * @return void Retourne JSON directement
     */
    public function getLatestInfoForEtablissement(int $etablissementFK): void
    {
        try {
            $infosSuivi = $this->wrkInfoSuivi->getLatestInfoForEtablissement($etablissementFK);

            $result = [];
            foreach ($infosSuivi as $info) {
                $result[] = $info->toArray();
            }

            echo json_encode([
                'success' => true,
                'data' => $result
            ]);
        } catch (Exception $e) {
            echo json_encode([
                'success' => false,
                'error' => $e->getMessage()
            ]);
        }
    }

    /**
     * Met à jour les informations de suivi existantes
     * @param array $vars Nouvelles données de suivi
     * @return void Retourne JSON directement
     */
    public function updateInfoSuivi(array $vars): void
    {
        try {
            // Validation du paramètre requis
            if (!isset($vars['alerte_fk'])) {
                echo json_encode([
                    'success' => false,
                    'error' => 'Paramètre alerte_fk manquant'
                ]);
                return;
            }

            // Récupère les infos existantes
            $infoSuivi = $this->wrkInfoSuivi->getLatestInfoForAlerte($vars['alerte_fk']);

            // Met à jour les champs fournis
            if (isset($vars['salle_refuge'])) {
                $infoSuivi->setSalle_refuge(htmlspecialchars($vars['salle_refuge']));
            }
            if (isset($vars['nb_personnes'])) {
                $infoSuivi->setNb_personnes(intval($vars['nb_personnes']));
            }
            if (isset($vars['nb_blesses'])) {
                $infoSuivi->setNb_blesses(intval($vars['nb_blesses']));
            }
            if (isset($vars['appeler'])) {
                $infoSuivi->setAppeler(intval($vars['appeler']));
            }

            // Met à jour le timestamp
            $infoSuivi->setLast_update(date('Y-m-d H:i:s'));

            // Crée une nouvelle entrée (historique)
            $infoFK = $this->wrkInfoSuivi->createInfoSuivi($infoSuivi);

            if ($infoFK > 0) {
                echo json_encode([
                    'success' => true,
                    'message' => 'Informations de suivi mises à jour',
                    'last_update' => $infoSuivi->getLast_update()
                ]);
            } else {
                echo json_encode([
                    'success' => false,
                    'error' => 'Erreur lors de la mise à jour'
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