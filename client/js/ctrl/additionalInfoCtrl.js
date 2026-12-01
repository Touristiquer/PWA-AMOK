import { sendAdditionalInfo } from '../models/alertModel.js';
import { showToast } from '../views/toastView.js';

export function initAdditionalInfoListeners() {
    const form = document.getElementById('additionalInfoForm');
    if (!form) return;

    const check = document.getElementById('barricadeCheck');
    const room = document.getElementById('roomField');
    const person = document.getElementById('personCount');
    const injured = document.getElementById('injuredCount');
    const dangerClose = document.getElementById('dangerClose');

    document.getElementById('incrementPerson').onclick = () => person.value = parseInt(person.value) + 1;
    document.getElementById('decrementPerson').onclick = () => person.value = Math.max(1, parseInt(person.value) - 1);
    document.getElementById('incrementInjured').onclick = () => injured.value = parseInt(injured.value) + 1;
    document.getElementById('decrementInjured').onclick = () => injured.value = Math.max(0, parseInt(injured.value) - 1);

    check.addEventListener('change', () => {
        room.style.display = check.checked ? 'block' : 'none';
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            alerte_id: window.appState.currentAlertId,
            salle: check.checked ? document.getElementById('roomNumber').value : '',
            nb: person.value,
            blesses: injured.value,
            appelable: !dangerClose.checked
        };

        const res = await sendAdditionalInfo(data);
        if (res.success) showToast('Infos envoyées', 'success');
        else showToast('Erreur API', 'danger');
    });
}