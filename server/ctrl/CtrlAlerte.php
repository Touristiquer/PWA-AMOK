<?php
require_once __DIR__ . '/../config/headers.php';
require_once __DIR__ . '/../worker/WrkAlerte.php';
require_once __DIR__ . '/../worker/WrkEtablissement.php';

/**
 * Classe CtrlAlerte
 * Contrôleur pour la gestion des alertes AMOK
 * 
 * @version 1.0
 * @author Romain Benedetti
 * @project PWA AMOK
 */
class CtrlAlerte
{
    private $wrkAlerte;
    private $wrkEtablissement;

    public function __construct()
    {
        $this->wrkAlerte = new WrkAlerte();
        $this->wrkEtablissement = new WrkEtablissement();
    }

    /**
     * Crée une nouvelle alerte AMOK
     * @param array $vars Données de l'alerte (etablissement_fk, nom, prenom, telephone, gps_lat, gps_lng)
     * @return void Retourne JSON directement
     */
    public function createAlerte(array $vars): void
    {
        try {
            // Validation des paramètres requis
            $required = ['etablissement_fk', 'nom', 'prenom', 'telephone', 'gps_lat', 'gps_lng'];
            foreach ($required as $field) {
                if (!isset($vars[$field]) || empty($vars[$field])) {
                    echo json_encode([
                        'success' => false,
                        'error' => "Paramètre $field manquant"
                    ]);
                    return;
                }
            }

            // Création de l'objet Alerte
            $alerte = new Alerte();
            $alerte->setFk_etablissement(intval($vars['etablissement_fk']));
            $alerte->setNom(htmlspecialchars($vars['nom']));
            $alerte->setPrenom(htmlspecialchars($vars['prenom']));
            $alerte->setTelephone(htmlspecialchars($vars['telephone']));
            $alerte->setGps_lat(floatval($vars['gps_lat']));
            $alerte->setGps_lng(floatval($vars['gps_lng']));

            // Création de l'alerte
            $alerteFK = $this->wrkAlerte->createAlerte($alerte);

            if ($alerteFK > 0) {
                // Met l'établissement en état ALARME (sauf si TEST)
                $this->wrkEtablissement->updateEtatAmok($vars['etablissement_fk'], WrkEtablissement::ETAT_ALARME);

                echo json_encode([
                    'success' => true,
                    'message' => 'Alerte créée avec succès',
                    'alerte_fk' => $alerteFK,
                    'etablissement_etat' => 'ALARME'
                ]);
            } else {
                echo json_encode([
                    'success' => false,
                    'error' => 'Erreur lors de la création de l\'alerte'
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
     * Désactive une alerte
     * @param int $alertePK FK de l'alerte
     * @return void Retourne JSON directement
     */
    public function disableAlerte(int $alertePK): void
    {
        try {
            // Récupère l'établissement lié avant de désactiver
            $alerte = $this->wrkAlerte->getAlertes($alertePK);
            $etablissementFK = $alerte->getFk_etablissement();

            // Désactive l'alerte
            $success = $this->wrkAlerte->disableAlerte($alertePK);

            if ($success) {
                // Vérifie s'il reste des alertes actives pour cet établissement
                $alertesRestantes = $this->wrkAlerte->getAlertesByEtablissement($etablissementFK);

                // Si plus d'alertes, remet en NORMAL
                if (empty($alertesRestantes)) {
                    $this->wrkEtablissement->updateEtatAmok($etablissementFK, WrkEtablissement::ETAT_NORMAL);
                    $nouvelEtat = 'NORMAL';
                } else {
                    $nouvelEtat = 'ALARME';
                }

                echo json_encode([
                    'success' => true,
                    'message' => 'Alerte résolue avec succès',
                    'etablissement_etat' => $nouvelEtat
                ]);
            } else {
                echo json_encode([
                    'success' => false,
                    'error' => 'Erreur lors de la résolution de l\'alerte'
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
     * Récupère une alerte par sa FK
     * @param int $alerteFK FK de l'alerte
     * @return void Retourne JSON directement
     */
    public function getAlertes(int $alerteFK): void
    {
        try {
            $alerte = $this->wrkAlerte->getAlertes($alerteFK);

            echo json_encode([
                'success' => true,
                'data' => $alerte->toArray()
            ]);
        } catch (Exception $e) {
            echo json_encode([
                'success' => false,
                'error' => $e->getMessage()
            ]);
        }
    }

    /**
     * Récupère toutes les alertes actives d'un établissement
     * @param int $etablissementFK FK de l'établissement
     * @return void Retourne JSON directement
     */
    public function getAlertesByEtablissement(int $etablissementFK): void
    {
        try {
            $alertes = $this->wrkAlerte->getAlertesByEtablissement($etablissementFK);

            $result = [];
            foreach ($alertes as $alerte) {
                $result[] = $alerte->toArray();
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
     * Récupère toutes les alertes actives (tous établissements)
     * @return void Retourne JSON directement
     */
    public function getActiveAlertes(): void
    {
        try {
            $alertes = $this->wrkAlerte->getActiveAlertes();

            $result = [];
            foreach ($alertes as $alerte) {
                $result[] = $alerte->toArray();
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
     * Récupère les détails d'une alerte avec ses informations de suivi
     * @param int $alerteFK FK de l'alerte
     * @return void Retourne JSON directement
     */
    public function getAlerteDetails(int $alerteFK): void
    {
        try {
            $alerte = $this->wrkAlerte->getAlertes($alerteFK);

            // Note: Les infos de suivi seront récupérées via CtrlInfoSuivi
            echo json_encode([
                'success' => true,
                'data' => [
                    'alerte' => $alerte->toArray()
                ]
            ]);
        } catch (Exception $e) {
            echo json_encode([
                'success' => false,
                'error' => $e->getMessage()
            ]);
        }
    }
}
?>