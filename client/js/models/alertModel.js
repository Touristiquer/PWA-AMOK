import { CONFIG } from '../config.js';

export async function sendAlert(alertData) {
    const response = await fetch(CONFIG.API.ALERTES, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(alertData)
    });
    return await response.json();
}

export async function getAlertes() {
    const response = await fetch(CONFIG.API.ALERTES);
    return await response.json();
}

export async function sendAdditionalInfo(infoData) {
    const response = await fetch(CONFIG.API.SUIVI, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(infoData)
    });
    return await response.json();
}