<?php
require_once __DIR__ . '/WrkDB.php';
require_once __DIR__ . '/../beans/InfoSuivi.php';

/**
 * Classe WrkInfoSuivi
 * Worker pour la gestion des informations de suivi d'alertes
 * 
 * @version 1.0
 * @author Romain Benedetti
 * @project PWA AMOK
 */
class WrkInfoSuivi
{
    private $db;

    public function __construct()
    {
        $this->db = WrkDB::getInstance();
    }

    /**
     * Crée des informations de suivi pour une alerte
     * @param InfoSuivi $infoSuivi Objet InfoSuivi à créer
     * @return int FK des informations créées (0 si erreur)
     */
    public function createInfoSuivi(InfoSuivi $infoSuivi): int
    {
        $query = "INSERT INTO T_informations_suivi (FK_alertes, salle_refuge, nb_personnes, nb_blesses, appeler, last_update) 
                  VALUES (?, ?, ?, ?, ?, NOW())";

        $params = [
            $infoSuivi->getFk_alerte(),
            $infoSuivi->getSalle_refuge(),
            $infoSuivi->getNb_personnes(),
            $infoSuivi->getNb_blesses(),
            $infoSuivi->getAppeler()
        ];

        if ($this->db->executeNonQuery($query, $params)) {
            return intval($this->db->getLastFK());
        }

        return 0; // Retourne 0 en cas d'erreur (toujours int)
    }

    /**
     * Met à jour les informations de suivi d'une alerte
     * @param int $alerteFK FK de l'alerte
     * @return array Tableau des informations de suivi
     */
    public function setInfoSuiviByAlerteFK(int $alerteFK): array
    {
        $query = "SELECT * FROM T_informations_suivi WHERE FK_alertes = ? ORDER BY last_update DESC";
        $results = $this->db->executeQuery($query, [$alerteFK]);

        $infosSuivi = [];
        foreach ($results as $row) {
            $infosSuivi[] = InfoSuivi::fromArray($row);
        }

        return $infosSuivi;
    }

    /**
     * Récupère les dernières informations de suivi d'une alerte
     * @param int $alerteFK FK de l'alerte
     * @return InfoSuivi Objet InfoSuivi
     */
    public function getLatestInfoForAlerte(int $alerteFK): InfoSuivi
    {
        $query = "SELECT * FROM T_informations_suivi WHERE FK_alertes = ? ORDER BY last_update DESC LIMIT 1";
        $result = $this->db->selectSingleQuery($query, [$alerteFK]);

        if ($result) {
            return InfoSuivi::fromArray($result);
        }

        // Retourne un InfoSuivi vide si non trouvé
        return new InfoSuivi();
    }

    /**
     * Récupère les informations de suivi pour un établissement
     * @param int $etablissementFK FK de l'établissement
     * @return array Tableau des informations de suivi
     */
    public function getLatestInfoForEtablissement(int $etablissementFK): array
    {
        $query = "SELECT s.* 
                  FROM T_informations_suivi s
                  INNER JOIN T_alerte a ON s.FK_alertes = a.PK_alertes
                  WHERE a.FK_etablissement = ? AND a.active = 1
                  ORDER BY s.last_update DESC";

        $results = $this->db->executeQuery($query, [$etablissementFK]);

        $infosSuivi = [];
        foreach ($results as $row) {
            $infosSuivi[] = InfoSuivi::fromArray($row);
        }

        return $infosSuivi;
    }

}
?>