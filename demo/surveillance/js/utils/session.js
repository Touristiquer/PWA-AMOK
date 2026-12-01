// Gestion de la session de l'utilisateur (démo : stockée dans l'onglet uniquement)
const KEY = 'amok-demo-session';

// Démo : identifiants affichés sur la page de connexion. Dans la vraie application,
// la vérification se fait côté serveur (mot de passe haché, session PHP).
const DEMO_USER = 'police';
const DEMO_PASS = 'demo';

export function login(username, password) {
    const ok = username.trim().toLowerCase() === DEMO_USER && password === DEMO_PASS;
    if (ok) sessionStorage.setItem(KEY, '1');
    return ok;
}

export function logout() {
    sessionStorage.removeItem(KEY);
}

export function isLoggedIn() {
    return sessionStorage.getItem(KEY) === '1';
}
