<p align="center"><img src="docs/logo.png" alt="Logo PWA AMOK" width="140"></p>

# PWA AMOK

Application web progressive (PWA) pour déclencher une alerte en cas d'attaque dans un établissement scolaire, et plateforme de surveillance pour les forces de l'ordre.

Travail pratique individuel (TPI) du CFC d'informaticien, École des métiers de Fribourg (EMF), 2025.

> **À propos de ce dépôt** : le code n'était pas sur GitHub pendant le TPI. Je l'ai importé ici en 2026, en un seul commit, pour que le projet puisse être consulté. Les commits suivants ajoutent la démo publique.

## Le problème

Dans le canton de Fribourg, les élèves apprennent dès la 9H comment réagir en cas d'attaque de type AMOK. Mais aucun outil ne permet de donner l'alerte rapidement : les enseignants doivent appeler le 117, ce qui peut être long, difficile, voire impossible dans une situation critique.

## La solution

Deux sites reliés entre eux :

- **L'application pour les enseignants**, installable sur l'écran d'accueil du téléphone. Un gros bouton rouge « ALERTE AMOK » déclenche l'alerte en moins de 10 secondes, avec la position GPS, puis permet d'ajouter des informations utiles : salle, nombre de personnes, blessés, contact.
- **La plateforme de surveillance pour les forces de l'ordre**, qui affiche en direct les établissements en alerte sur une carte interactive, avec le détail de chaque signalement. L'alerte est réinitialisée une fois la situation résolue.

Au moment du TPI, c'était un prototype complet et fonctionnel, pensé pour des exercices de simulation ou comme base d'un véritable outil de sécurité.

## Démo en ligne

Le dossier [`demo/`](demo/) contient une version de démonstration que tout le monde peut tester sans risque :

- l'app enseignant et la plateforme de surveillance tournent entièrement dans le navigateur, avec un faux serveur (`demo/shared/store.js`) qui reprend les opérations de l'API PHP ;
- les deux écrans se mettent à jour en direct (BroadcastChannel), côte à côte sur la page d'accueil de la démo ;
- chaque visiteur a son propre bac à sable : rien n'est envoyé sur Internet, aucune donnée personnelle n'est stockée sur un serveur, et la démo revient à son état de base après 15 minutes ;
- les établissements sont fictifs, la position GPS est simulée et la vérification par email est remplacée par une validation locale ;
- la carte utilise Leaflet et OpenStreetMap (pas de clé d'API).

C'est un site statique : il suffit de publier le contenu de `demo/` sur un hébergement web. Le fichier `demo/.htaccess` ajoute les en-têtes de sécurité (CSP, anti-iframe externe, etc.) sur Apache.

## État du code

Le code PHP et le client de ce dépôt viennent d'une version intermédiaire du projet : certaines requêtes ne correspondent plus au schéma de la base, et le JavaScript de la plateforme de surveillance d'origine a été perdu (seule la page HTML subsiste). La plateforme de surveillance de la démo a été reconstruite à partir du rapport de TPI, en gardant l'architecture MVC.

## Sécurité

Points relevés lors de la relecture du code, à corriger avant toute mise en production du backend PHP :

- l'API ne vérifie pas l'authentification : il faudrait contrôler la session (ou un jeton) sur chaque requête, et réserver la surveillance aux comptes des forces de l'ordre ;
- les données des personnes qui donnent l'alerte (nom, téléphone, position) ne doivent être lisibles que par la surveillance ;
- l'envoi du code par email doit être limité (nombre d'essais, délai) pour éviter les abus ;
- CORS est ouvert à toutes les origines, et les messages d'erreur renvoient des détails techniques.

Les identifiants (base de données, SMTP) ne sont pas versionnés : voir les fichiers `*.example.php`.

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
