import { saveUserConfig, getUserConfig } from '../models/userModel.js';
import { showView } from '../views/mainView.js';
import { showToast } from '../views/toastView.js';

const DOMAINES = ['@edufr.ch', '@studentfr.ch'];

export function fillEtablissements(list) {
    const select = document.getElementById('etablissement');
    if (!select) return;
    select.querySelectorAll('option:not([disabled])').forEach((o) => o.remove());
    list.forEach((e) => {
        const opt = document.createElement('option');
        opt.value = e.id;
        opt.textContent = `${e.nom} (${e.adresse})`;
        select.appendChild(opt);
    });
    const config = getUserConfig();
    if (config.etablissement) select.value = config.etablissement;
}

export function initConfigListeners() {
    const form = document.getElementById('configForm');
    if (!form) return;

    const mail = document.getElementById('mail');
    const validate = document.getElementById('validateEmailBtn');
    const feedback = document.getElementById('emailFeedback');
    let emailOk = false;

    // Démo : la vérification par code email est simulée (aucun email n'est envoyé)
    validate.addEventListener('click', () => {
        const value = mail.value.trim().toLowerCase();
        emailOk = DOMAINES.some((d) => value.endsWith(d)) && value.length > DOMAINES[0].length;
        mail.classList.toggle('is-invalid', !emailOk);
        mail.classList.toggle('is-valid', emailOk);
        feedback.style.display = emailOk ? 'none' : 'block';
        if (emailOk) showToast('Adresse vérifiée (démo : aucun email envoyé)', 'success');
    });

    mail.addEventListener('input', () => {
        emailOk = false;
        mail.classList.remove('is-valid');
    });

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        if (!emailOk) {
            mail.classList.add('is-invalid');
            feedback.style.display = 'block';
        }
        if (!form.checkValidity() || !emailOk) {
            form.classList.add('was-validated');
            return;
        }

        saveUserConfig({
            email: mail.value.trim(),
            etablissement: document.getElementById('etablissement').value,
            userName: document.getElementById('userName').value.trim(),
            userPhone: document.getElementById('userPhone').value.trim()
        });
        showToast('Configuration enregistrée', 'success');
        showView('mainView');
        document.dispatchEvent(new Event('amok-configured'));
    });
}
