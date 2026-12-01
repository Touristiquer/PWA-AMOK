// Point d'entrée principal de l'application AMOK
// Initialise l'application et orchestre les vues (SPA)

import { initConfigListeners } from './ctrl/configCtrl.js';
import { initAlertListeners, checkEstablishmentStatus } from './ctrl/alertCtrl.js';
import { initAdditionalInfoListeners } from './ctrl/additionalInfoCtrl.js';
import { showView } from './views/mainView.js';
import { loadEtablissements } from './models/etablissementModel.js';
import { getUserConfig } from './models/userModel.js';
import { requestGeolocation } from './utils/gps.js';

const appState = {
    isConfigured: false,
    isAlertActive: false,
    currentView: null,
    currentEtablissement: null,
    currentAlertId: null,
    gpsPosition: null,
    etablissementsList: []
};

window.appState = appState;

// Initialisation
window.addEventListener('DOMContentLoaded', async () => {
    try {
        appState.etablissementsList = await loadEtablissements();
        requestGeolocation();

        const config = getUserConfig();
        if (config && config.userName && config.userPhone && config.etablissement) {
            appState.isConfigured = true;
            appState.currentEtablissement = config.etablissement;
            showView('mainView');
            await checkEstablishmentStatus();
        } else {
            showView('welcomeView');
        }

        document.getElementById('startConfigBtn')?.addEventListener('click', () => {
            showView('configView');
        });

        // Init listeners
        initConfigListeners();
        initAlertListeners();
        initAdditionalInfoListeners();

    } catch (err) {
        console.error("Erreur lors de l'initialisation de l'application:", err);
    }
});
