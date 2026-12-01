import { sendAlert, getAlertes } from '../models/alertModel.js';
import { getEtablissementById } from '../models/etablissementModel.js';
import { getUserConfig } from '../models/userModel.js';
import { showView } from '../views/mainView.js';
import { showToast } from '../views/toastView.js';

export function initAlertListeners() {
    const btn = document.getElementById('alertButton');
    const cancel = document.getElementById('cancelAlert');
    const confirm = document.getElementById('confirmAlert');
    const modal = new bootstrap.Modal(document.getElementById('confirmationModal'));

    if (!btn) return;

    btn.addEventListener('click', () => {
        let countdown = 5;
        document.getElementById('countdownTimer').textContent = countdown;
        modal.show();
        window.countdownInterval = setInterval(() => {
            countdown--;
            document.getElementById('countdownTimer').textContent = countdown;
            if (countdown <= 0) {
                clearInterval(window.countdownInterval);
                triggerAlert();
                modal.hide();
            }
        }, 1000);
    });

    cancel.addEventListener('click', () => {
        clearInterval(window.countdownInterval);
        modal.hide();
    });

    confirm.addEventListener('click', () => {
        clearInterval(window.countdownInterval);
        triggerAlert();
        modal.hide();
    });
}

export async function checkEstablishmentStatus() {
    const config = getUserConfig();
    if (!config?.etablissement) return;
    const data = await getEtablissementById(config.etablissement);
    if (data.etat_amok === 'ALARM') {
        const alertes = await getAlertes();
        const match = alertes.find(a => a.nom_alerte === config.userName && a.telephone === config.userPhone);
        if (match) {
            window.appState.currentAlertId = match.PK_alertes;
            showView('additionalInfoView');
        }
    }
}

async function triggerAlert() {
    const config = getUserConfig();
    const data = {
        etablissement: config.etablissement,
        nom: config.userName,
        telephone: config.userPhone,
        gps_lat: window.appState.gpsPosition?.lat,
        gps_lng: window.appState.gpsPosition?.lng
    };

    try {
        const response = await sendAlert(data);
        if (response.success) {
            window.appState.currentAlertId = response.alert_id;
            showToast('Alerte AMOK déclenchée', 'danger');
            showView('additionalInfoView');
        } else {
            showToast('Erreur API', 'danger');
        }
    } catch (e) {
        console.error(e);
        showToast('Erreur déclenchement', 'danger');
    }
}