import { CONFIG } from '../config.js';
import { sendAlert, getAlertById } from '../models/alertModel.js';
import { getUserConfig, getActiveAlertId, setActiveAlertId } from '../models/userModel.js';
import { showView } from '../views/mainView.js';
import { showToast } from '../views/toastView.js';
import { resetAdditionalInfoForm, sendCurrentInfo } from './additionalInfoCtrl.js';

let countdownInterval = null;

export function initAlertListeners() {
    const btn = document.getElementById('alertButton');
    const cancel = document.getElementById('cancelAlert');
    const confirm = document.getElementById('confirmAlert');
    const modal = new bootstrap.Modal(document.getElementById('confirmationModal'));
    const timer = document.getElementById('countdownTimer');

    if (!btn) return;

    btn.addEventListener('click', () => {
        let countdown = CONFIG.COUNTDOWN_SECONDS;
        timer.textContent = countdown;
        modal.show();
        countdownInterval = setInterval(() => {
            countdown--;
            timer.textContent = countdown;
            if (countdown <= 0) {
                clearInterval(countdownInterval);
                modal.hide();
                triggerAlert();
            }
        }, 1000);
    });

    cancel.addEventListener('click', () => {
        clearInterval(countdownInterval);
        modal.hide();
    });

    confirm.addEventListener('click', () => {
        clearInterval(countdownInterval);
        modal.hide();
        triggerAlert();
    });
}

/** Au démarrage ou après un changement : reprend l'alerte en cours, ou revient au bouton si elle est terminée */
export async function syncAlertState() {
    const id = getActiveAlertId();
    const status = document.getElementById('statusBar');
    if (!id) {
        status.classList.add('d-none');
        return;
    }
    const alerte = await getAlertById(id);
    if (alerte?.active) {
        window.appState.currentAlertId = id;
        status.classList.remove('d-none');
        showView('additionalInfoView');
    } else {
        // Alerte clôturée par les forces de l'ordre
        setActiveAlertId(null);
        window.appState.currentAlertId = null;
        status.classList.add('d-none');
        resetAdditionalInfoForm();
        showView('mainView');
        document.getElementById('thanksMessage')?.classList.remove('d-none');
        showToast("L'alerte a été clôturée par les forces de l'ordre", 'success');
    }
}

async function triggerAlert() {
    const config = getUserConfig();
    try {
        const response = await sendAlert({
            etablissementId: config.etablissement,
            nom: config.userName,
            telephone: config.userPhone
        });
        if (!response.success) {
            showToast(response.error || 'Erreur lors du déclenchement', 'danger');
            return;
        }
        setActiveAlertId(response.alerteId);
        window.appState.currentAlertId = response.alerteId;
        document.getElementById('thanksMessage')?.classList.add('d-none');
        document.getElementById('statusBar').classList.remove('d-none');
        document.getElementById('testBadge')?.classList.toggle('d-none', !response.test);
        showToast(response.test ? 'Alerte de TEST déclenchée' : 'Alerte AMOK déclenchée', 'danger');
        showView('additionalInfoView');
        await sendCurrentInfo(); // envoie tout de suite les valeurs par défaut (1 personne, 0 blessé)
    } catch (e) {
        console.error(e);
        showToast('Erreur lors du déclenchement', 'danger');
    }
}
