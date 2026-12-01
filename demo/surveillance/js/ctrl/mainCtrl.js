import { getEtablissements, getAlertesActives, setEtat, closeAlertesEtablissement, ETATS } from '../../../shared/store.js';
import * as view from '../views/mainView.js';
import { showMap } from './mapCtrl.js';

const FILTRES = { all: 'Tous', ALARME: 'En alerte', TEST: 'En test', NORMAL: 'Normal' };

let etablissements = [];
let alertesParEtab = new Map();
let filtre = 'all';
let connus = new Set();
let detailsId = null;
let interval = null;
let bound = false;
let premierChargement = true;

function grouper(alertes) {
    const groupes = new Map();
    alertes.forEach((a) => {
        if (!groupes.has(a.etablissementId)) groupes.set(a.etablissementId, []);
        groupes.get(a.etablissementId).push(a);
    });
    return groupes;
}

export async function refreshData() {
    const [etabs, alertes] = await Promise.all([getEtablissements(), getAlertesActives()]);
    etablissements = etabs;
    alertesParEtab = grouper(alertes);

    // Met en évidence les établissements qui viennent de passer en alerte
    const actuels = new Set(alertesParEtab.keys());
    const nouveaux = premierChargement ? new Set() : new Set([...actuels].filter((id) => !connus.has(id)));
    premierChargement = false;
    if (nouveaux.size) {
        nouveaux.forEach((id) => {
            const e = etablissements.find((x) => x.id === id);
            if (e) view.showToast(`Nouvelle alerte : ${e.nom}`, 'danger');
        });
    }
    connus = actuels;

    const groupes = [...alertesParEtab.entries()]
        .map(([id, list]) => ({ etablissement: etablissements.find((e) => e.id === id), alertes: list }))
        .filter((g) => g.etablissement)
        .sort((a, b) => Math.max(...b.alertes.map((x) => x.lancement)) - Math.max(...a.alertes.map((x) => x.lancement)));

    view.renderActiveAlerts(groupes, nouveaux);
    view.renderTable(etablissements, alertesParEtab, filtre);
    view.renderSummary(etablissements.length, alertes.length ? Math.max(...alertes.map((a) => a.lancement)) : null);
    view.setLastRefresh();

    // Garde la fenêtre de détails à jour si elle est ouverte
    if (detailsId !== null) {
        const e = etablissements.find((x) => x.id === detailsId);
        if (e) view.renderDetails(e, alertesParEtab.get(e.id) ?? []);
    }
}

function openDetails(id) {
    const e = etablissements.find((x) => x.id === id);
    if (!e) return;
    detailsId = id;
    view.renderDetails(e, alertesParEtab.get(id) ?? []);
    bootstrap.Modal.getOrCreateInstance(document.getElementById('alertDetailsModal')).show();
}

async function onAction(event) {
    const target = event.target.closest('[data-action]');
    if (!target) return;
    const id = Number(target.dataset.id);
    const e = etablissements.find((x) => x.id === id);

    switch (target.dataset.action) {
        case 'details':
            openDetails(id);
            break;
        case 'map':
            if (e) showMap(e, alertesParEtab.get(id) ?? []);
            break;
        case 'test': {
            const res = await setEtat(id, target.checked ? ETATS.TEST : ETATS.NORMAL);
            view.showToast(res.success ? `${e?.nom} : mode ${res.etat === ETATS.TEST ? 'test activé' : 'normal'}` : res.error,
                res.success ? 'success' : 'danger');
            break;
        }
    }
}

export function initMainController() {
    premierChargement = true;
    // Comme dans le TPI : rafraîchissement toutes les 30 secondes, en plus des mises à jour en direct
    clearInterval(interval);
    interval = setInterval(refreshData, 30000);
    refreshData();
    if (bound) return;
    bound = true;

    document.getElementById('mainView').addEventListener('click', onAction);
    document.getElementById('mainView').addEventListener('change', (e) => {
        if (e.target.matches('[data-action="test"]')) onAction(e);
    });
    document.getElementById('refreshBtn').addEventListener('click', refreshData);

    document.querySelectorAll('[data-filter]').forEach((btn) => btn.addEventListener('click', () => {
        filtre = btn.dataset.filter;
        view.setFilterLabel(FILTRES[filtre]);
        view.renderTable(etablissements, alertesParEtab, filtre);
    }));

    const detailsModal = document.getElementById('alertDetailsModal');
    detailsModal.addEventListener('hidden.bs.modal', () => { detailsId = null; });
    document.getElementById('resetAlertButton').addEventListener('click', async () => {
        if (detailsId === null) return;
        const res = await closeAlertesEtablissement(detailsId);
        bootstrap.Modal.getOrCreateInstance(detailsModal).hide();
        view.showToast(res.success ? 'Alerte clôturée, établissement réinitialisé' : res.error, res.success ? 'success' : 'danger');
    });
}

export function stopMainController() {
    clearInterval(interval);
    detailsId = null;
    // Ferme les fenêtres encore ouvertes (déconnexion ou démo réinitialisée)
    document.querySelectorAll('.modal.show').forEach((m) => bootstrap.Modal.getInstance(m)?.hide());
    document.querySelectorAll('.modal-backdrop').forEach((b) => b.remove());
    document.body.classList.remove('modal-open');
    document.body.style.removeProperty('overflow');
    document.body.style.removeProperty('padding-right');
}
