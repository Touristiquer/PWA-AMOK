import { getEtablissements, getEtablissement } from '../../../shared/store.js';

export async function loadEtablissements() {
    return await getEtablissements();
}

export async function getEtablissementById(id) {
    return await getEtablissement(id);
}
