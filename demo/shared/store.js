/**
 * PWA AMOK - Serveur de démonstration
 *
 * Remplace l'API PHP pour la démo publique : toutes les données restent dans le
 * navigateur du visiteur (localStorage). Rien n'est envoyé sur Internet, chaque
 * visiteur a son propre bac à sable, et tout revient à l'état de base après
 * 15 minutes (ou avec le bouton « Réinitialiser »).
 *
 * L'app enseignant et la surveillance (deux onglets ou deux iframes) se tiennent
 * au courant en direct grâce à BroadcastChannel.
 *
 * @author Romain Benedetti
 * @project PWA AMOK
 */

const KEY = 'amok-demo-db';
const CHANNEL = 'amok-demo';
export const DUREE_DEMO = 15 * 60 * 1000;

export const ETATS = { NORMAL: 'NORMAL', TEST: 'TEST', ALARME: 'ALARME' };

// Établissements fictifs (coordonnées dans le canton de Fribourg)
const ETABLISSEMENTS = [
    { id: 1, nom: 'École primaire des Tilleuls', adresse: 'Fribourg', lat: 46.8065, lng: 7.1619, etat: ETATS.NORMAL },
    { id: 2, nom: "Cycle d'orientation de la Sarine", adresse: 'Fribourg', lat: 46.7985, lng: 7.1530, etat: ETATS.NORMAL },
    { id: 3, nom: 'Collège du Belvédère', adresse: 'Bulle', lat: 46.6190, lng: 7.0570, etat: ETATS.NORMAL },
    { id: 4, nom: 'École primaire des Vergers', adresse: 'Romont', lat: 46.6960, lng: 6.9180, etat: ETATS.TEST },
    { id: 5, nom: 'Centre scolaire du Moléson', adresse: 'Châtel-Saint-Denis', lat: 46.5270, lng: 6.9010, etat: ETATS.NORMAL },
];

// Limites de taille : la démo reste légère, même si quelqu'un insiste
const MAX_ALERTES = 30;
const MAX_SUIVIS = 20;
const MAX_TEXTE = 60;

const canal = 'BroadcastChannel' in window ? new BroadcastChannel(CHANNEL) : null;

function seed() {
    return {
        version: 1,
        creeLe: Date.now(),
        prochainId: 1,
        etablissements: ETABLISSEMENTS.map((e) => ({ ...e })),
        alertes: [],
    };
}

function lire() {
    let db = null;
    try {
        db = JSON.parse(localStorage.getItem(KEY));
    } catch {
        db = null;
    }
    if (!db || db.version !== 1 || Date.now() - db.creeLe > DUREE_DEMO) {
        db = seed();
        ecrire(db, 'reset');
    }
    return db;
}

function ecrire(db, type = 'change') {
    try {
        localStorage.setItem(KEY, JSON.stringify(db));
    } catch {
        // Stockage indisponible (navigation privée stricte) : la démo marche quand même dans l'onglet
    }
    canal?.postMessage({ type });
    window.dispatchEvent(new CustomEvent('amok-demo', { detail: { type } }));
}

const texte = (v) => String(v ?? '').trim().slice(0, MAX_TEXTE);
const entier = (v, min, max) => Math.min(max, Math.max(min, parseInt(v, 10) || 0));
const pause = () => new Promise((r) => setTimeout(r, 120 + Math.random() * 180)); // simule le réseau

// ---------------------------------------------------------------------------
// API (mêmes opérations que le backend PHP)
// ---------------------------------------------------------------------------

export async function getEtablissements() {
    await pause();
    return lire().etablissements;
}

export async function getEtablissement(id) {
    await pause();
    return lire().etablissements.find((e) => e.id === Number(id)) ?? null;
}

export async function setEtat(id, etat) {
    await pause();
    if (![ETATS.NORMAL, ETATS.TEST].includes(etat)) return { success: false, error: 'État non autorisé' };
    const db = lire();
    const etab = db.etablissements.find((e) => e.id === Number(id));
    if (!etab) return { success: false, error: 'Établissement introuvable' };
    const actives = db.alertes.some((a) => a.active && a.etablissementId === etab.id);
    etab.etat = etat === ETATS.NORMAL && actives ? ETATS.ALARME : etat;
    ecrire(db);
    return { success: true, etat: etab.etat };
}

export async function createAlerte({ etablissementId, nom, telephone }) {
    await pause();
    const db = lire();
    const etab = db.etablissements.find((e) => e.id === Number(etablissementId));
    if (!etab) return { success: false, error: 'Établissement introuvable' };
    if (db.alertes.length >= MAX_ALERTES) return { success: false, error: 'Limite de la démo atteinte : réinitialisez-la.' };

    // Position simulée à quelques dizaines de mètres de l'établissement (pas de vraie géolocalisation)
    const alerte = {
        id: db.prochainId++,
        etablissementId: etab.id,
        nom: texte(nom) || 'Enseignant·e',
        telephone: texte(telephone),
        lat: etab.lat + (Math.random() - 0.5) * 0.0012,
        lng: etab.lng + (Math.random() - 0.5) * 0.0018,
        lancement: Date.now(),
        test: etab.etat === ETATS.TEST,
        active: true,
        suivis: [],
    };
    db.alertes.push(alerte);
    if (etab.etat !== ETATS.TEST) etab.etat = ETATS.ALARME;
    ecrire(db);
    return { success: true, alerteId: alerte.id, test: alerte.test };
}

export async function addSuivi(alerteId, { salle, nbPersonnes, nbBlesses, appelable }) {
    await pause();
    const db = lire();
    const alerte = db.alertes.find((a) => a.id === Number(alerteId) && a.active);
    if (!alerte) return { success: false, error: 'Alerte terminée' };
    alerte.suivis.unshift({
        temps: Date.now(),
        salle: texte(salle),
        nbPersonnes: entier(nbPersonnes, 1, 999),
        nbBlesses: entier(nbBlesses, 0, 999),
        appelable: Boolean(appelable),
    });
    alerte.suivis.length = Math.min(alerte.suivis.length, MAX_SUIVIS);
    ecrire(db);
    return { success: true };
}

export async function getAlerte(id) {
    await pause();
    return lire().alertes.find((a) => a.id === Number(id)) ?? null;
}

export async function getAlertesActives() {
    await pause();
    return lire().alertes.filter((a) => a.active);
}

export async function closeAlertesEtablissement(etablissementId) {
    await pause();
    const db = lire();
    const etab = db.etablissements.find((e) => e.id === Number(etablissementId));
    if (!etab) return { success: false, error: 'Établissement introuvable' };
    db.alertes.forEach((a) => {
        if (a.etablissementId === etab.id) a.active = false;
    });
    if (etab.etat === ETATS.ALARME) etab.etat = ETATS.NORMAL;
    ecrire(db);
    return { success: true };
}

// ---------------------------------------------------------------------------
// Démo : réinitialisation et synchronisation
// ---------------------------------------------------------------------------

export function resetDemo() {
    ecrire(seed(), 'reset');
}

/** Moment (timestamp) où la démo reviendra à l'état de base */
export function finDemo() {
    return lire().creeLe + DUREE_DEMO;
}

/** Appelle cb(type) à chaque changement, venant de cet onglet ou d'un autre */
export function onChange(cb) {
    canal?.addEventListener('message', (e) => cb(e.data?.type ?? 'change'));
    window.addEventListener('amok-demo', (e) => cb(e.detail.type));
    window.addEventListener('storage', (e) => {
        if (e.key === KEY) cb('change');
    });
    // Vérifie l'expiration même si personne n'agit
    setInterval(() => lire(), 10_000);
}

/** Échappe le texte avant de l'insérer dans du HTML */
export function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
