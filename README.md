<p align="center"><img src="docs/logo.png" alt="Logo PWA AMOK" width="140"></p>

# PWA AMOK

Application web progressive (PWA) pour déclencher une alerte en cas d'attaque dans un établissement scolaire, et plateforme de surveillance pour les forces de l'ordre.

Travail pratique individuel (TPI) du CFC d'informaticien, École des métiers de Fribourg (EMF), 2025.

## Le problème

Dans le canton de Fribourg, les élèves apprennent dès la 9H comment réagir en cas d'attaque de type AMOK. Mais aucun outil ne permet de donner l'alerte rapidement : les enseignants doivent appeler le 117, ce qui peut être long, difficile, voire impossible dans une situation critique.

## La solution

Deux sites reliés entre eux :

- **L'application pour les enseignants**, installable sur l'écran d'accueil du téléphone. Un gros bouton rouge « ALERTE AMOK » déclenche l'alerte en moins de 10 secondes, avec la position GPS, puis permet d'ajouter des informations utiles : salle, nombre de personnes, blessés, contact.
- **La plateforme de surveillance pour les forces de l'ordre**, qui affiche en direct les établissements en alerte sur une carte interactive, avec le détail de chaque signalement. L'alerte est réinitialisée une fois la situation résolue.

C'est un prototype complet et fonctionnel, pensé pour des exercices de simulation ou comme base d'un véritable outil de sécurité.

## Technologies

- **Client** : HTML, CSS, JavaScript (modules ES, architecture MVC), Bootstrap, Service Worker et manifeste PWA, géolocalisation
- **Serveur** : PHP (API REST, architecture contrôleurs / workers), PHPMailer
- **Base de données** : MySQL (`db/schema.sql`)
- **Authentification** : connexion des enseignants par email, limitée aux domaines scolaires fribourgeois

## Structure

```
api/                   points d'entrée de l'API (alertes, établissements, suivi, authentification)
server/                logique serveur : beans, contrôleurs, workers, configuration
client/                application enseignants (PWA)
client/surveillance/   plateforme des forces de l'ordre
lib/                   PHPMailer
db/                    schéma de la base de données
```

## Installation

1. Créer la base de données avec `db/schema.sql`.
2. Copier `server/config/ConfigConnection.example.php` en `ConfigConnection.php`, et `mail_config.example.php` en `mail_config.php`, puis remplir les valeurs.
3. Servir le projet avec un serveur PHP (Apache, par exemple). Les chemins de l'API sont définis dans `client/js/config.js` (préfixe `/tpi/api/` par défaut).

## Auteur

Romain Benedetti
