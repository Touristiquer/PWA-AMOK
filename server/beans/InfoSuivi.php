<?php

/**
 * Classe beans::InfoSuivi
 * Représente les informations de suivi d'une alerte AMOK
 * 
 * @version 1.0
 * @author Romain Benedetti
 * @project PWA AMOK
 */
class InfoSuivi
{
    private $appeler;
    private $fk_alerte;
    private $last_update;
    private $nb_blesses;
    private $nb_personnes;
    private $pk_information_suivi;
    private $salle_refuge;

    public function __construct()
    {
        $this->last_update = date('Y-m-d H:i:s'); // Heure actuelle
        $this->appeler = 1; // Par défaut on peut appeler
        $this->nb_personnes = 1; // Au minimum 1 personne
        $this->nb_blesses = 0; // Par défaut pas de blessés
    }


    /**
     * Convertit l'objet en tableau associatif
     * @return array
     */
    public function toArray()
    {
        return [
            'fk' => $this->pk_information_suivi,
            'alerte_fk' => $this->fk_alerte,
            'salle_refuge' => $this->salle_refuge,
            'nb_personnes' => $this->nb_personnes,
            'nb_blesses' => $this->nb_blesses,
            'appeler' => $this->appeler,
            'last_update' => $this->last_update
        ];
    }

    /**
     * Crée un objet InfoSuivi à partir d'un tableau de données BDD
     * @param array $data
     * @return InfoSuivi
     */
    public static function fromArray($data)
    {
        $infoSuivi = new InfoSuivi();

        if (isset($data['PK_information_suivi'])) {
            $infoSuivi->setPk_information_suivi($data['PK_information_suivi']);
        }
        if (isset($data['FK_alertes'])) {
            $infoSuivi->setFk_alerte($data['FK_alertes']);
        }
        if (isset($data['salle_refuge'])) {
            $infoSuivi->setSalle_refuge($data['salle_refuge']);
        }
        if (isset($data['nb_personnes'])) {
            $infoSuivi->setNb_personnes($data['nb_personnes']);
        }
        if (isset($data['nb_blesses'])) {
            $infoSuivi->setNb_blesses($data['nb_blesses']);
        }
        if (isset($data['appeler'])) {
            $infoSuivi->setAppeler($data['appeler']);
        }
        if (isset($data['last_update'])) {
            $infoSuivi->setLast_update($data['last_update']);
        }

        return $infoSuivi;
    }

    public function getAppeler()
    {
        return $this->appeler;
    }

    public function setAppeler($appeler)
    {
        $this->appeler = intval($appeler);
    }

    public function getFk_alerte()
    {
        return $this->fk_alerte;
    }

    public function setFk_alerte($fk_alerte)
    {
        $this->fk_alerte = intval($fk_alerte);
    }

    public function getLast_update()
    {
        return $this->last_update;
    }

    public function setLast_update($last_update)
    {
        $this->last_update = $last_update;
    }

    public function getNb_blesses()
    {
        return $this->nb_blesses;
    }

    public function setNb_blesses($nb_blesses)
    {
        $this->nb_blesses = intval($nb_blesses);
    }

    public function getNb_personnes()
    {
        return $this->nb_personnes;
    }

    public function setNb_personnes($nb_personnes)
    {
        $this->nb_personnes = intval($nb_personnes);
    }

    public function getPk_information_suivi()
    {
        return $this->pk_information_suivi;
    }

    public function setPk_information_suivi($pk_information_suivi)
    {
        $this->pk_information_suivi = intval($pk_information_suivi);
    }

    public function getSalle_refuge()
    {
        return $this->salle_refuge;
    }

    public function setSalle_refuge($salle_refuge)
    {
        $this->salle_refuge = $salle_refuge;
    }
}
?>