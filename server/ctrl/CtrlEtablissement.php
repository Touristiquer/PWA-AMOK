<?php
require_once __DIR__ . '/../config/headers.php';
require_once __DIR__ . '/../worker/WrkEtablissement.php';
require_once __DIR__ . '/../beans/Etablissement.php';

/**
 * Classe CtrlEtablissement
 * Contrôleur pour la gestion des établissements
 * 
 * @version 1.1
 * @author Romain Benedetti
 * @project PWA AMOK
 */
class CtrlEtablissement
{
    private $wrkEtablissement;

    public function __construct()
    {
        $this->wrkEtablissement = new WrkEtablissement();
    }

    /**
     * Récupère tous les établissements
     * @return void Retourne JSON directement
     */
    public function getEtablissements(): void
    {
        try {
            $etablissements = $this->wrkEtablissement->getEtablissements();

            $result = [];
            foreach ($etablissements as $etablissement) {
                $result[] = $etablissement->toArray();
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
     * Récupère un établissement par sa FK
     * @param int $etablissementFK FK de l'établissement
     * @return void Retourne JSON directement
     */
    public function getEtablissementFK(int $etablissementFK): void
    {
        try {
            $etablissement = $this->wrkEtablissement->getEtablissementFK($etablissementFK);

            echo json_encode([
                'success' => true,
                'data' => $etablissement->toArray()
            ]);
        } catch (Exception $e) {
            echo json_encode([
                'success' => false,
                'error' => $e->getMessage()
            ]);
        }
    }

    /**
     * Récupère tous les établissements avec leurs alertes
     * @return void Retourne JSON directement
     */
    public function getEtablissementsAlertes(): void
    {
        try {
            $etablissements = $this->wrkEtablissement->getEtablissementsAlertes();

            echo json_encode([
                'success' => true,
                'data' => $etablissements
            ]);
        } catch (Exception $e) {
            echo json_encode([
                'success' => false,
                'error' => $e->getMessage()
            ]);
        }
    }

    /**
     * Met à jour l'état d'un établissement
     * @param int $etablissementFK FK de l'établissement
     * @param string $etat Nouvel état
     * @return void Retourne JSON directement
     */
    public function updateEtatAmok(int $etablissementFK, string $etat): void
    {
        try {
            // Validation des états autorisés (correspond à l'ENUM)
            $etatsAutorises = [
                WrkEtablissement::ETAT_NORMAL,
                WrkEtablissement::ETAT_TEST,
                WrkEtablissement::ETAT_ALARME
            ];

            if (!in_array($etat, $etatsAutorises)) {
                echo json_encode([
                    'success' => false,
                    'error' => "État non autorisé. États valides : " . implode(', ', $etatsAutorises)
                ]);
                return;
            }

            $success = $this->wrkEtablissement->updateEtatAmok($etablissementFK, $etat);

            echo json_encode([
                'success' => $success,
                'message' => $success ? 'État modifié avec succès' : 'Erreur lors de la modification',
                'nouvel_etat' => $etat
            ]);
        } catch (Exception $e) {
            echo json_encode([
                'success' => false,
                'error' => $e->getMessage()
            ]);
        }
    }

    /**
     * Bascule un établissement entre mode NORMAL et TEST
     * @param int $etablissementFK FK de l'établissement
     * @return void Retourne JSON directement
     */
    public function toggleTestMode(int $etablissementFK): void
    {
        try {
            $nouvelEtat = $this->wrkEtablissement->toggleTestMode($etablissementFK);

            echo json_encode([
                'success' => true,
                'message' => 'Mode basculé avec succès',
                'nouvel_etat' => $nouvelEtat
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