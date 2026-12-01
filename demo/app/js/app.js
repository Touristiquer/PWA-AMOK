// Point d'entrée de l'application AMOK (version démo)
// Initialise l'application et orchestre les vues (SPA)

import { initConfigListeners, fillEtablissements } from './ctrl/configCtrl.js';
import { initAlertListeners, syncAlertState } from './ctrl/alertCtrl.js';
import { initAdditionalInfoListeners, resetAdditionalInfoForm } from './ctrl/additionalInfoCtrl.js';
import { showView } from './views/mainView.js';
import { loadEtablissements } from './models/etablissementModel.js';
import { getUserConfig, saveUserConfig, setActiveAlertId } from './models/userModel.js';
import { onChange } from '../../shared/store.js';

const appState = {
    currentAlertId: null,
    etablissementsList: []
};
window.appState = appState;

function isConfigured() {
    const c = getUserConfig();
    return Boolean(c.userName && c.userPhone && c.etablissement);
}

async function refreshEtablissements() {
    appState.etablissementsList = await loadEtablissements();
    fillEtablissements(appState.etablissementsList);
    const c = getUserConfig();
    const etab = appState.etablissementsList.find((e) => String(e.id) === String(c.etablissement));
    const label = document.getElementById('currentEtab');
    if (label) label.textContent = etab ? etab.nom : '';
}

window.addEventListener('DOMContentLoaded', async () => {
    initConfigListeners();
    initAlertListeners();
    initAdditionalInfoListeners();

    document.getElementById('startConfigBtn')?.addEventListener('click', () => showView('configView'));
    document.getElementById('editConfigBtn')?.addEventListener('click', () => showView('configView'));
    document.getElementById('helpBtn')?.addEventListener('click', () => {
        new bootstrap.Modal(document.getElementById('helpModal')).show();
    });
    document.addEventListener('amok-configured', refreshEtablissements);

    await refreshEtablissements();
    showView(isConfigured() ? 'mainView' : 'welcomeView');
    await syncAlertState();

    onChange(async (type) => {
        if (type === 'reset') {
            // La démo repart de zéro : configuration et alerte effacées
            saveUserConfig({});
            setActiveAlertId(null);
            appState.currentAlertId = null;
            resetAdditionalInfoForm();
            document.getElementById('statusBar').classList.add('d-none');
            document.getElementById('thanksMessage')?.classList.add('d-none');
            document.getElementById('configForm')?.reset();
            document.getElementById('configForm')?.classList.remove('was-validated');
            await refreshEtablissements();
            showView('welcomeView');
            return;
        }
        await syncAlertState();
    });
});
