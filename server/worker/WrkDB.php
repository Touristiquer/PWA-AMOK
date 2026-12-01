<?php
require_once __DIR__ . '/../config/ConfigConnection.php';

/**
 * Classe WrkDB - Worker pour la gestion de la base de données
 * Gère la connexion PDO et les opérations de base de données (Pattern Singleton)
 * 
 * @version 1.0
 * @author Romain Benedetti
 * @project PWA AMOK
 */
class WrkDB
{

    /** @var PDO Connexion à la base de données */
    private $pdo;

    /** @var WrkDB|null Instance unique (Singleton) */
    private static $_instance = null;

    /**
     * Constructeur privé - Établit la connexion à la base de données
     * @throws PDOException Si la connexion échoue
     */
    private function __construct()
    {
        try {
            $this->pdo = new PDO(
                DB_TYPE . ':host=' . DB_HOST . ';dbname=' . DB_NAME,
                DB_USER,
                DB_PASS,
                array(PDO::MYSQL_ATTR_INIT_COMMAND => 'SET NAMES utf8')
            );

            // Configuration PDO
            $this->pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            $this->pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);

        } catch (PDOException $e) {
            print "Erreur de connexion !: " . $e->getMessage() . "<br/>";
            die();
        }
    }

    /**
     * Obtient l'instance unique du singleton de connexion à la base de données
     * @return WrkDB Instance unique de la connexion à la base de données
     */
    public static function getInstance()
    {
        if (is_null(self::$_instance)) {
            self::$_instance = new WrkDB();
        }
        return self::$_instance;
    }

    /**
     * Retourne la connexion PDO
     * @return PDO Connexion à la base de données
     */
    public function getConnection()
    {
        return $this->pdo;
    }

    /**
     * Exécute une requête SELECT et retourne tous les résultats
     * A utiliser pour les SELECT multiples
     * @param string $query Requête SQL à exécuter
     * @param array $params Paramètres pour la requête préparée
     * @return array Toutes les lignes du select
     */
    public function executeQuery($query, $params = [])
    {
        try {
            $queryPrepared = $this->pdo->prepare($query);
            $queryPrepared->execute($params);
            return $queryPrepared->fetchAll();
        } catch (PDOException $e) {
            print "Erreur executeQuery !: " . $e->getMessage() . "<br/>";
            die();
        }
    }

    /**
     * Exécute une requête SELECT et retourne un seul résultat
     * A utiliser pour les SELECT avec un seul résultat attendu
     * @param string $query Requête SQL à exécuter
     * @param array $params Paramètres pour la requête préparée
     * @return array|false Résultat de la requête ou false si aucun résultat
     */
    public function selectSingleQuery($query, $params = [])
    {
        try {
            $queryPrepared = $this->pdo->prepare($query);
            $queryPrepared->execute($params);
            return $queryPrepared->fetch();
        } catch (PDOException $e) {
            print "Erreur selectSingleQuery !: " . $e->getMessage() . "<br/>";
            die();
        }
    }

    /**
     * Exécute une requête MySQL
     * A utiliser pour les UPDATE, DELETE, INSERT
     * @param string $query Requête SQL à exécuter
     * @param array $params Paramètres pour la requête préparée
     * @return bool True si la requête a été exécutée avec succès
     */
    public function executeNonQuery($query, $params = [])
    {
        try {
            $queryPrepared = $this->pdo->prepare($query);
            $queryRes = $queryPrepared->execute($params);
            return $queryRes;
        } catch (PDOException $e) {
            print "Erreur executeNonQuery !: " . $e->getMessage() . "<br/>";
            die();
        }
    }

    /**
     * Retourne le FK du dernier enregistrement inséré
     * @return string ID du dernier enregistrement
     */
    public function getLastFK()
    {
        return $this->pdo->lastInsertId();
    }

    /**
     * Démarre une transaction
     * @return bool Retourne true si la transaction démarre avec succès
     */
    public function beginTransaction()
    {
        try {
            $this->pdo->beginTransaction();
            return true;
        } catch (PDOException $e) {
            print "Erreur beginTransaction !: " . $e->getMessage() . "<br/>";
            die();
        }
    }

    /**
     * Valide une transaction (commit)
     * @return bool Retourne true si la transaction est validée avec succès
     */
    public function commit()
    {
        try {
            $this->pdo->commit();
            return true;
        } catch (PDOException $e) {
            $this->pdo->rollback();
            print "Erreur commit !: " . $e->getMessage() . "<br/>";
            die();
        }
    }

    /**
     * Annule une transaction (rollback)
     * @return bool Retourne true si la transaction est annulée avec succès
     */
    public function rollback()
    {
        try {
            $this->pdo->rollback();
            return true;
        } catch (PDOException $e) {
            print "Erreur rollback !: " . $e->getMessage() . "<br/>";
            die();
        }
    }

    /**
     * Ferme la connexion à la base de données
     * @return void
     */
    public function close()
    {
        $this->pdo = null;
        self::$_instance = null;
    }
}
?>