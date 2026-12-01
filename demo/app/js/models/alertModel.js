import { createAlerte, addSuivi, getAlerte } from '../../../shared/store.js';

export async function sendAlert(alertData) {
    return await createAlerte(alertData);
}

export async function getAlertById(id) {
    return await getAlerte(id);
}

export async function sendAdditionalInfo(alerteId, infoData) {
    return await addSuivi(alerteId, infoData);
}
