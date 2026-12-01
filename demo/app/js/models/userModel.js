import { CONFIG } from '../config.js';

function lire(cle, defaut) {
    try {
        return JSON.parse(localStorage.getItem(cle)) ?? defaut;
    } catch {
        return defaut;
    }
}

export function getUserConfig() {
    return lire(CONFIG.STORAGE_KEYS.USER_CONFIG, {});
}

export function saveUserConfig(config) {
    localStorage.setItem(CONFIG.STORAGE_KEYS.USER_CONFIG, JSON.stringify(config));
}

export function getActiveAlertId() {
    return lire(CONFIG.STORAGE_KEYS.ACTIVE_ALERT, null);
}

export function setActiveAlertId(id) {
    if (id) localStorage.setItem(CONFIG.STORAGE_KEYS.ACTIVE_ALERT, JSON.stringify(id));
    else localStorage.removeItem(CONFIG.STORAGE_KEYS.ACTIVE_ALERT);
}
