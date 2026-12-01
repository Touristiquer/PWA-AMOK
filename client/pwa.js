/**
 * AMOK Alert - Service Worker et fonctionnalités PWA
 * Gère l'installation et les mises à jour de l'application
 */

// Vérifier si le service worker est supporté
if ('serviceWorker' in navigator) {
  window.addEventListener('load', registerServiceWorker);
}

// AMOK Alert - PWA Support
if ('serviceWorker' in navigator) {
  window.addEventListener('load', registerServiceWorker);
}

async function registerServiceWorker() {
  try {
    const registration = await navigator.serviceWorker.register('/tpi/sw.js');

    registration.onupdatefound = () => {
      const installingWorker = registration.installing;
      installingWorker.onstatechange = () => {
        if (
          installingWorker.state === 'installed' &&
          navigator.serviceWorker.controller
        ) {
          console.log('Nouvelle version disponible. Actualisation nécessaire.');
          showUpdateNotification();
        }
      };
    };
  } catch (error) {
    console.error("Erreur lors de l'enregistrement du Service Worker:", error);
  }
}

// --- Bannière installation personnalisée (facultatif) ---
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  console.log('Bannière d’installation prête');
});

window.addEventListener('appinstalled', () => {
  console.log('Application installée');
});

/**
 * Affiche une notification de mise à jour
 */
function showUpdateNotification() {
  const updateToast = document.createElement('div');
  updateToast.className = 'position-fixed bottom-0 start-0 p-3';
  updateToast.style.zIndex = '11000';

  updateToast.innerHTML = `
    <div class="toast show align-items-center text-white bg-primary border-0" role="alert" aria-live="assertive" aria-atomic="true">
      <div class="d-flex">
        <div class="toast-body">
          <i class="bi bi-arrow-clockwise me-2"></i>Une mise à jour est disponible
        </div>
        <button type="button" class="btn btn-sm btn-primary ms-2 me-2" onclick="window.location.reload()">
          Mettre à jour
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(updateToast);
}
