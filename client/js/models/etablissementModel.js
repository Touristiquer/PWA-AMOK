import { CONFIG } from '../config.js';

export async function loadEtablissements() {
    const response = await fetch(CONFIG.API.ETABLISSEMENTS);
    if (!response.ok) throw new Error('Erreur de chargement des établissements');
    return await response.json();
}

export async function getEtablissementById(id) {
    const response = await fetch(`${CONFIG.API.ETABLISSEMENTS}?id=${id}`);
    return await response.json();
}