<?php
require_once __DIR__ . '/WrkDB.php';
require_once __DIR__ . '/../beans/Etablissement.php';

/**
 * Classe WrkEtablissement
 * Worker pour la gestion des établissements
 * 
 * @version 1.1
 * @author Romain Benedetti
 * @project PWA AMOK
 */
class WrkEtablissement
{
    private $db;

    // Constantes pour les états d'établissement (correspondent à l'ENUM)
    const ETAT_NORMAL = 'NORMAL';
    const ETAT_TEST = 'TEST';
    const ETAT_ALARME = 'ALARME';

    public function __construct()
    {
        $this->db = WrkDB::getInstance();
    }

    /**
     * Récupère tous les établissements
     * @return array Tableau d'établissements
     */
    public function getEtablissements(): array
    {
        $query = "SELECT * FROM T_etablissement ORDER BY nom";
        $results = $this->db->executeQuery($query);

        $etablissements = [];
        foreach ($results as $row) {
            $etablissements[] = Etablissement::fromArray($row);
        }

        return $etablissements;
    }

    /**
     * Récupère un établissement par sa clé étrangère
     * @param int $etablissementFK FK de l'établissement
     * @return Etablissement Objet Etablissement
     */
    public function getEtablissementFK(int $etablissementFK): Etablissement
    {
        $query = "SELECT * FROM T_etablissement WHERE PK_etablissement = ?";
        $result = $this->db->selectSingleQuery($query, [$etablissementFK]);

        if ($result) {
            return Etablissement::fromArray($result);
        }

        return new Etablissement();
    }

    /**
     * Récupère tous les établissements avec leurs alertes actives
     * @return array Tableau d'établissements avec statistiques d'alertes
     */
    public function getEtablissementsAlertes(): array
    {
        $query = "SELECT 
                    e.*,
                    COUNT(a.PK_alertes) as nb_alertes_actives,
                    MAX(a.time) as derniere_alerte_time,
                    COALESCE(SUM(s.nb_personnes), 0) as total_personnes,
                    COALESCE(SUM(s.nb_blesses), 0) as total_blesses
                  FROM T_etablissement e
                  LEFT JOIN T_alerte a ON e.PK_etablissement = a.FK_etablissement AND a.active = 1
                  LEFT JOIN T_informations_suivi s ON a.PK_alertes = s.FK_alertes
                  GROUP BY e.PK_etablissement
                  ORDER BY 
                    CASE e.etat 
                        WHEN 'ALARME' THEN 1 
                        WHEN 'TEST' THEN 2 
                        WHEN 'NORMAL' THEN 3 
                    END,
                    derniere_alerte_time DESC";

        $results = $this->db->executeQuery($query);

        $etablissements = [];
        foreach ($results as $row) {
            $etablissement = Etablissement::fromArray($row);
            $etablissements[] = [
                'etablissement' => $etablissement->toArray(),
                'nb_alertes_actives' => intval($row['nb_alertes_actives']),
                'derniere_alerte_time' => $row['derniere_alerte_time'],
                'total_personnes' => intval($row['total_personnes']),
                'total_blesses' => intval($row['total_blesses'])
            ];
        }

        return $etablissements;
    }

    /**
     * Met à jour l'état d'un établissement
     * @param int $etablissementFK ID de l'établissement
     * @param string $etat Nouvel état (NORMAL, TEST, ALARME)
     * @return bool True si succès
     */
    public function updateEtatAmok(int $etablissementFK, string $etat): bool
    {
        // Validation de l'état
        $etatsValides = [self::ETAT_NORMAL, self::ETAT_TEST, self::ETAT_ALARME];
        if (!in_array($etat, $etatsValides)) {
            throw new InvalidArgumentException("État invalide: $etat");
        }

        // Logique spéciale : Ne pas passer en ALARME si déjà en TEST
        if ($etat === self::ETAT_ALARME) {
            $etablissement = $this->getEtablissementFK($etablissementFK);
            if ($etablissement->getEtat() === self::ETAT_TEST) {
                return true; // Ne change pas l'état TEST, garde le mode test
            }
        }

        $query = "UPDATE T_etablissement SET etat = ? WHERE PK_etablissement = ?";
        return $this->db->executeNonQuery($query, [$etat, $etablissementFK]);
    }

    /**
     * Bascule un établissement entre NORMAL et TEST
     * @param int $etablissementFK FK de l'établissement
     * @return string Nouvel état après basculement
     */
    public function toggleTestMode(int $etablissementFK): string
    {
        $etablissement = $this->getEtablissementFK($etablissementFK);
        $etatActuel = $etablissement->getEtat();

        // Bascule entre NORMAL et TEST seulement
        if ($etatActuel === self::ETAT_TEST) {
            $nouvelEtat = self::ETAT_NORMAL;
        } else {
            $nouvelEtat = self::ETAT_TEST;
        }

        $this->updateEtatAmok($etablissementFK, $nouvelEtat);
        return $nouvelEtat;
    }

    /**
     * Vérifie si un établissement est en mode TEST
     * @param int $etablissementFK FK de l'établissement
     * @return bool True si en mode TEST
     */
    public function isTestMode(int $etablissementFK): bool
    {
        $etablissement = $this->getEtablissementFK($etablissementFK);
        return $etablissement->getEtat() === self::ETAT_TEST;
    }
}
?>