<?php
/**
 * Classe beans::Etablissement
 * Représente un établissement dans le système AMOK
 * 
 * @version 1.1
 * @author Romain Benedetti
 * @project PWA AMOK
 */
class Etablissement
{
    private $adresse;
    private $etat; // ENUM('NORMAL', 'TEST', 'ALARME')
    private $gps_lat;
    private $gps_lng;
    private $nom;
    private $pk_etablissement;

    public function __construct()
    {
        $this->etat = 'NORMAL'; // Valeur par défaut
    }

    /**
     * Convertit l'objet en tableau associatif
     * @return array
     */
    public function toArray()
    {
        return [
            'fk' => $this->pk_etablissement,
            'nom' => $this->nom,
            'adresse' => $this->adresse,
            'etat' => $this->etat,
            'gps_lat' => $this->gps_lat,
            'gps_lng' => $this->gps_lng
        ];
    }

    /**
     * Crée un objet Etablissement à partir d'un tableau de données BDD
     * @param array $data
     * @return Etablissement
     */
    public static function fromArray($data)
    {
        $etablissement = new Etablissement();

        if (isset($data['PK_etablissement'])) {
            $etablissement->setPk_etablissement($data['PK_etablissement']);
        }
        if (isset($data['nom'])) {
            $etablissement->setNom($data['nom']);
        }
        if (isset($data['adresse'])) {
            $etablissement->setAdresse($data['adresse']);
        }
        if (isset($data['etat'])) {
            $etablissement->setEtat($data['etat']);
        }
        if (isset($data['gps_lat'])) {
            $etablissement->setGps_lat($data['gps_lat']);
        }
        if (isset($data['gps_lng'])) {
            $etablissement->setGps_lng($data['gps_lng']);
        }

        return $etablissement;
    }

    // Getters et Setters
    public function getAdresse()
    {
        return $this->adresse;
    }

    public function setAdresse($adresse)
    {
        $this->adresse = $adresse;
    }

    public function getEtat()
    {
        return $this->etat;
    }

    public function setEtat($etat)
    {
        // Validation de l'état selon l'ENUM
        $etatsValides = ['NORMAL', 'TEST', 'ALARME'];
        if (in_array($etat, $etatsValides)) {
            $this->etat = $etat;
        } else {
            throw new InvalidArgumentException("État invalide: $etat");
        }
    }

    public function getGps_lat()
    {
        return $this->gps_lat;
    }

    public function setGps_lat($gps_lat)
    {
        $this->gps_lat = floatval($gps_lat);
    }

    public function getGps_lng()
    {
        return $this->gps_lng;
    }

    public function setGps_lng($gps_lng)
    {
        $this->gps_lng = floatval($gps_lng);
    }

    public function getNom()
    {
        return $this->nom;
    }

    public function setNom($nom)
    {
        $this->nom = $nom;
    }

    public function getPk_etablissement()
    {
        return $this->pk_etablissement;
    }

    public function setPk_etablissement($pk_etablissement)
    {
        $this->pk_etablissement = intval($pk_etablissement);
    }
}
?>