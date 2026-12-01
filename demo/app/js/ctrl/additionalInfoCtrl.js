import { sendAdditionalInfo } from '../models/alertModel.js';
import { showToast } from '../views/toastView.js';

let timer = null;

const el = (id) => document.getElementById(id);

function readForm() {
    const check = el('barricadeCheck');
    return {
        salle: check.checked ? el('roomNumber').value : '',
        nbPersonnes: el('personCount').value,
        nbBlesses: el('injuredCount').value,
        appelable: el('canCall').checked
    };
}

export async function sendCurrentInfo() {
    const id = window.appState.currentAlertId;
    if (!id) return;
    const res = await sendAdditionalInfo(id, readForm());
    if (res.success) {
        el('lastSent').textContent = `Transmis à ${new Date().toLocaleTimeString('fr-CH')}`;
    } else {
        showToast(res.error || 'Erreur de transmission', 'danger');
    }
}

// Les informations partent automatiquement, une seconde après la dernière modification
function scheduleSend() {
    clearTimeout(timer);
    timer = setTimeout(sendCurrentInfo, 1000);
}

export function resetAdditionalInfoForm() {
    el('additionalInfoForm')?.reset();
    el('personCount').value = 1;
    el('injuredCount').value = 0;
    el('roomField').style.display = 'none';
    el('lastSent').textContent = '';
}

export function initAdditionalInfoListeners() {
    const form = el('additionalInfoForm');
    if (!form) return;

    const person = el('personCount');
    const injured = el('injuredCount');
    const step = (input, delta, min) => {
        input.value = Math.min(999, Math.max(min, (parseInt(input.value, 10) || 0) + delta));
        scheduleSend();
    };

    el('incrementPerson').onclick = () => step(person, 1, 1);
    el('decrementPerson').onclick = () => step(person, -1, 1);
    el('incrementInjured').onclick = () => step(injured, 1, 0);
    el('decrementInjured').onclick = () => step(injured, -1, 0);

    el('barricadeCheck').addEventListener('change', (e) => {
        el('roomField').style.display = e.target.checked ? 'block' : 'none';
    });

    form.addEventListener('input', scheduleSend);
    form.addEventListener('change', scheduleSend);
    form.addEventListener('submit', (e) => e.preventDefault());
}
