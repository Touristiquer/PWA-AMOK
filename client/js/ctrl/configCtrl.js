import { saveUserConfig } from '../models/userModel.js';
import { showView } from '../views/mainView.js';
import { showToast } from '../views/toastView.js';

export function initConfigListeners() {
    const form = document.getElementById('configForm');
    if (!form) return;

    form.addEventListener('submit', function (event) {
        event.preventDefault();
        if (!form.checkValidity()) {
            event.stopPropagation();
            form.classList.add('was-validated');
            return;
        }

        const config = {
            etablissement: document.getElementById('etablissement').value,
            userName: document.getElementById('userName').value,
            userPhone: document.getElementById('userPhone').value
        };

        saveUserConfig(config);
        showToast('Configuration enregistrée', 'success');
        showView('mainView');
    });
} 