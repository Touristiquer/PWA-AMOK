// Page d'accueil de la démo : compte à rebours, réinitialisation, onglets sur mobile
import { finDemo, resetDemo, onChange } from '../shared/store.js';

const timer = document.getElementById('timer');
const tick = () => {
  const reste = Math.max(0, finDemo() - Date.now());
  const m = Math.floor(reste / 60000);
  const s = Math.floor((reste % 60000) / 1000);
  timer.textContent = `${m}:${String(s).padStart(2, '0')}`;
};
tick();
setInterval(tick, 1000);
onChange(tick);

document.getElementById('reset').addEventListener('click', () => {
  try { sessionStorage.clear(); } catch { }
  resetDemo();
  tick();
});

// Onglets sur petit écran
const tabs = [['tab-app', 'pane-app'], ['tab-surv', 'pane-surv']];
tabs.forEach(([tabId]) => document.getElementById(tabId).addEventListener('click', () => {
  tabs.forEach(([t, p]) => {
    const on = t === tabId;
    document.getElementById(t).setAttribute('aria-selected', on);
    document.getElementById(p).toggleAttribute('hidden-mobile', !on);
  });
}));
