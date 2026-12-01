// Point d'entrée de la plateforme de surveillance (version démo)

import { login, logout, isLoggedIn } from './utils/session.js';
import { showLogin, hideLogin, showLoginError } from './views/loginView.js';
import { initMainController, stopMainController, refreshData } from './ctrl/mainCtrl.js';
import { onChange } from '../../shared/store.js';

let started = false;

function start() {
    hideLogin();
    if (!started) {
        initMainController();
        started = true;
    } else {
        refreshData();
    }
}

window.addEventListener('DOMContentLoaded', () => {
    document.getElementById('loginForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const ok = login(document.getElementById('username').value, document.getElementById('password').value);
        if (ok) start();
        else showLoginError();
    });

    document.getElementById('logoutBtn').addEventListener('click', () => {
        logout();
        stopMainController();
        started = false;
        showLogin();
    });

    // Mises à jour en direct quand l'app enseignant envoie une alerte ou des informations
    onChange(() => {
        if (isLoggedIn() && started) refreshData();
        else if (!isLoggedIn() && started) {
            // Démo réinitialisée avec le bouton : retour à l'écran de connexion
            stopMainController();
            started = false;
            showLogin();
        }
    });

    if (isLoggedIn()) start();
    else showLogin();
});
