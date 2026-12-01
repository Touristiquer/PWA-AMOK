<?php

/**
 * Classe beans::Alerte
 * Représente une alerte AMOK dans le système
 * 
 * @version 1.0
 * @author Romain Benedetti
 * @project PWA AMOK
 */
class Alerte
{
    private $active;
    private $fk_etablissement;
    private $gps_lat;
    private $gps_lng;
    private $nom;
    private $pk_alerte;
    private $prenom;
    private $telephone;
    private $time;

    public function __construct()
    {
        $this->active = 1; // Par défaut active
        $this->time = date('Y-m-d H:i:s'); // Heure actuelle
    }

    /**
     * Convertit l'objet en tableau associatif
     * @return array
     */
    public function toArray()
    {
        return [
            'fk' => $this->pk_alerte,
            'etablissement_fk' => $this->fk_etablissement,
            'nom' => $this->nom,
            'prenom' => $this->prenom,
            'telephone' => $this->telephone,
            'gps_lat' => $this->gps_lat,
            'gps_lng' => $this->gps_lng,
            'time' => $this->time,
            'active' => $this->active
        ];
    }

    /**
     * Crée un objet Alerte à partir d'un tableau de données BDD
     * @param array $data
     * @return Alerte
     */
    public static function fromArray($data)
    {
        $alerte = new Alerte();

        if (isset($data['PK_alertes'])) {
            $alerte->setPk_alerte($data['PK_alertes']);
        }
        if (isset($data['FK_etablissement'])) {
            $alerte->setFk_etablissement($data['FK_etablissement']);
        }
        if (isset($data['nom'])) {
            $alerte->setNom($data['nom']);
        }
        if (isset($data['prenom'])) {
            $alerte->setPrenom($data['prenom']);
        }
        if (isset($data['telephone'])) {
            $alerte->setTelephone($data['telephone']);
        }
        if (isset($data['gps_lat'])) {
            $alerte->setGps_lat($data['gps_lat']);
        }
        if (isset($data['gps_lng'])) {
            $alerte->setGps_lng($data['gps_lng']);
        }
        if (isset($data['time'])) {
            $alerte->setTime($data['time']);
        }
        if (isset($data['active'])) {
            $alerte->setActive($data['active']);
        }

        return $alerte;
    }

    public function getActive()
    {
        return $this->active;
    }

    public function setActive($active)
    {
        $this->active = intval($active);
    }

    public function getFk_etablissement()
    {
        return $this->fk_etablissement;
    }

    public function setFk_etablissement($fk_etablissement)
    {
        $this->fk_etablissement = intval($fk_etablissement);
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

    public function getPk_alerte()
    {
        return $this->pk_alerte;
    }

    public function setPk_alerte($pk_alerte)
    {
        $this->pk_alerte = intval($pk_alerte);
    }

    public function getPrenom()
    {
        return $this->prenom;
    }

    public function setPrenom($prenom)
    {
        $this->prenom = $prenom;
    }

    public function getTelephone()
    {
        return $this->telephone;
    }

    public function setTelephone($telephone)
    {
        $this->telephone = $telephone;
    }

    public function getTime()
    {
        return $this->time;
    }

    public function setTime($time)
    {
        $this->time = $time;
    }
}
?>