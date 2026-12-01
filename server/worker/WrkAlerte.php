<?php
require_once __DIR__ . '/WrkDB.php';
require_once __DIR__ . '/../beans/Alerte.php';

/**
 * Classe WrkAlerte
 * Worker pour la gestion des alertes AMOK
 * 
 * @version 1.0
 * @author Romain Benedetti
 * @project PWA AMOK
 */
class WrkAlerte
{
    private $db;

    public function __construct()
    {
        $this->db = WrkDB::getInstance();
    }

    /**
     * Crée une nouvelle alerte AMOK
     * @param Alerte $alerte Objet alerte à créer
     * @return int FK de l'alerte créée (0 si erreur)
     */
    public function createAlerte(Alerte $alerte): int
    {
        $query = "INSERT INTO T_alerte (FK_etablissement, nom, prenom, telephone, gps_lat, gps_lng, time, active) 
                  VALUES (?, ?, ?, ?, ?, ?, NOW(), 1)";

        $params = [
            $alerte->getFk_etablissement(),
            $alerte->getNom(),
            $alerte->getPrenom(),
            $alerte->getTelephone(),
            $alerte->getGps_lat(),
            $alerte->getGps_lng()
        ];

        if ($this->db->executeNonQuery($query, $params)) {
            return intval($this->db->getLastFK());
        }

        return 0; // Retourne 0 en cas d'erreur (toujours int)
    }

    /**
     * Désactive une alerte par son PK
     * @param int $alertePK FK de l'alerte
     * @return bool True si succès
     */
    public function disableAlerte(int $alertePK): bool
    {
        $query = "UPDATE T_alerte SET active = 0 WHERE PK_alertes = ?";
        return $this->db->executeNonQuery($query, [$alertePK]);
    }

    /**
     * Récupère une alerte par sa clé étrangère
     * @param int $alerteFK Clé étrangère (FK de l'alerte)
     * @return Alerte Objet Alerte
     */
    public function getAlertes(int $alerteFK): Alerte
    {
        $query = "SELECT * FROM T_alerte WHERE PK_alertes = ?";
        $result = $this->db->selectSingleQuery($query, [$alerteFK]);

        if ($result) {
            return Alerte::fromArray($result);
        }

        // Retourne une alerte vide si non trouvée
        return new Alerte();
    }

    /**
     * Récupère toutes les alertes d'un établissement
     * @param int $etablissementFK FK de l'établissement
     * @return array Tableau d'alertes
     */
    public function getAlertesByEtablissement(int $etablissementFK): array
    {
        $query = "SELECT * FROM T_alerte 
                  WHERE FK_etablissement = ? AND active = 1 
                  ORDER BY time DESC";

        $results = $this->db->executeQuery($query, [$etablissementFK]);

        $alertes = [];
        foreach ($results as $row) {
            $alertes[] = Alerte::fromArray($row);
        }

        return $alertes;
    }

    /**
     * Récupère toutes les alertes actives
     * @return array Tableau de toutes les alertes
     */
    public function getActiveAlertes(): array
    {
        $query = "SELECT * FROM T_alerte WHERE active = 1 ORDER BY time DESC";
        $results = $this->db->executeQuery($query);

        $alertes = [];
        foreach ($results as $row) {
            $alertes[] = Alerte::fromArray($row);
        }

        return $alertes;
    }

}
?>