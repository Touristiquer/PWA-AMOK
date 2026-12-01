import { CONFIG } from '../config.js';

export function getUserConfig() {
    return JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEYS.USER_CONFIG) || '{}');
}

export function saveUserConfig(config) {
    localStorage.setItem(CONFIG.STORAGE_KEYS.USER_CONFIG, JSON.stringify(config));
}