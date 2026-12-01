import { esc } from '../../../shared/store.js';

const heure = (t) => new Date(t).toLocaleTimeString('fr-CH', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

const BADGES = {
    ALARME: '<span class="badge bg-danger"><i class="bi bi-exclamation-triangle-fill me-1"></i>Alerte</span>',
    TEST: '<span class="badge bg-warning text-dark"><i class="bi bi-gear me-1"></i>Test</span>',
    NORMAL: '<span class="badge bg-success"><i class="bi bi-check-circle me-1"></i>Normal</span>',
};

/** Dernière information connue d'un signalement */
export const dernierSuivi = (a) => a.suivis[0] ?? { nbPersonnes: 1, nbBlesses: 0, salle: '', appelable: false, temps: a.lancement };

export function renderSummary(nbEtablissements, derniereAlerte) {
    document.getElementById('etabCount').textContent = nbEtablissements;
    document.getElementById('lastActivity').textContent = derniereAlerte ? heure(derniereAlerte) : '--';
}

export function setLastRefresh() {
    document.getElementById('lastRefresh').innerHTML = `<i class="bi bi-arrow-repeat me-1"></i>${heure(Date.now())}`;
}

export function renderActiveAlerts(groupes, nouveaux) {
    const container = document.getElementById('activeAlertsContainer');
    const total = groupes.reduce((n, g) => n + g.alertes.length, 0);
    document.getElementById('activeAlerts').textContent = total;
    document.getElementById('noActiveAlerts').classList.toggle('d-none', groupes.length > 0);
    container.classList.toggle('d-none', groupes.length === 0);

    container.innerHTML = groupes.map(({ etablissement: e, alertes }) => {
        const personnes = alertes.reduce((n, a) => n + dernierSuivi(a).nbPersonnes, 0);
        const blesses = alertes.reduce((n, a) => n + dernierSuivi(a).nbBlesses, 0);
        const debut = Math.min(...alertes.map((a) => a.lancement));
        const maj = Math.max(...alertes.map((a) => dernierSuivi(a).temps));
        const test = alertes.every((a) => a.test);
        return `
        <div class="col-lg-6">
          <article class="card alert-card ${test ? 'is-test' : ''} ${nouveaux.has(e.id) ? 'is-new' : ''}">
            <div class="card-header d-flex justify-content-between align-items-center">
              <strong><i class="bi bi-building me-2"></i>${esc(e.nom)}</strong>
              ${test ? '<span class="badge bg-dark">TEST</span>' : '<span class="badge bg-light text-danger">EN COURS</span>'}
            </div>
            <div class="card-body">
              <div class="row text-center mb-3">
                <div class="col"><div class="stat">${alertes.length}</div><small class="text-muted">signalement${alertes.length > 1 ? 's' : ''}</small></div>
                <div class="col"><div class="stat">${personnes}</div><small class="text-muted">personnes</small></div>
                <div class="col"><div class="stat ${blesses ? 'text-danger' : ''}">${blesses}</div><small class="text-muted">blessés</small></div>
              </div>
              <p class="small text-muted mb-3">
                <i class="bi bi-geo-alt me-1"></i>${esc(e.adresse)} · depuis ${heure(debut)} · mis à jour à ${heure(maj)}
              </p>
              <div class="d-flex gap-2">
                <button class="btn btn-danger btn-sm flex-grow-1" data-action="details" data-id="${e.id}">
                  <i class="bi bi-list-ul me-1"></i>Détails
                </button>
                <button class="btn btn-outline-primary btn-sm flex-grow-1" data-action="map" data-id="${e.id}">
                  <i class="bi bi-geo-alt-fill me-1"></i>Carte
                </button>
              </div>
            </div>
          </article>
        </div>`;
    }).join('');
}

export function renderTable(etablissements, alertesParEtab, filtre) {
    const rows = etablissements
        .filter((e) => filtre === 'all' || e.etat === filtre)
        .map((e) => {
            const nb = alertesParEtab.get(e.id)?.length ?? 0;
            return `
            <tr class="${e.etat === 'ALARME' ? 'table-danger' : ''}">
              <td>${e.id}</td>
              <td><strong>${esc(e.nom)}</strong><br><small class="text-muted">${esc(e.adresse)}</small></td>
              <td>${BADGES[e.etat] ?? esc(e.etat)}</td>
              <td>
                <div class="form-check form-switch m-0">
                  <input class="form-check-input" type="checkbox" role="switch" data-action="test" data-id="${e.id}"
                    aria-label="Mode test pour ${esc(e.nom)}" ${e.etat === 'TEST' ? 'checked' : ''} ${nb ? 'disabled' : ''}>
                </div>
              </td>
              <td class="text-end text-nowrap">
                <button class="btn btn-sm btn-outline-danger" data-action="details" data-id="${e.id}" ${nb ? '' : 'disabled'}
                  aria-label="Détails des alertes"><i class="bi bi-list-ul"></i></button>
                <button class="btn btn-sm btn-outline-primary" data-action="map" data-id="${e.id}" aria-label="Voir sur la carte">
                  <i class="bi bi-geo-alt-fill"></i></button>
              </td>
            </tr>`;
        });
    document.querySelector('#etablissementsTable tbody').innerHTML =
        rows.join('') || '<tr><td colspan="5" class="text-center text-muted py-4">Aucun établissement dans cette catégorie</td></tr>';
}

export function setFilterLabel(label) {
    document.getElementById('filterBtn').innerHTML = `<i class="bi bi-filter me-1"></i>${esc(label)}`;
}

export function renderDetails(etablissement, alertes) {
    document.querySelector('#alertDetailsTitle span').textContent = etablissement.nom;
    const content = document.getElementById('alertDetailsContent');
    if (!alertes.length) {
        content.innerHTML = '<p class="text-muted mb-0">Aucune alerte active pour cet établissement.</p>';
        return;
    }
    content.innerHTML = `
      <div class="d-flex gap-3 overflow-auto pb-2">
        ${alertes.map((a, i) => {
            const s = dernierSuivi(a);
            return `
            <section class="card report-col flex-shrink-0">
              <div class="card-header bg-light">
                <strong>Signalement ${i + 1}</strong>${a.test ? ' <span class="badge bg-warning text-dark">TEST</span>' : ''}
                <div class="small text-muted">Déclenché à ${heure(a.lancement)}</div>
              </div>
              <div class="card-body small">
                <p class="mb-1"><i class="bi bi-person me-1"></i>${esc(a.nom)}</p>
                <p class="mb-2"><i class="bi bi-telephone me-1"></i>${esc(a.telephone)}</p>
                <p class="mb-3">${s.appelable
                    ? '<span class="badge bg-success"><i class="bi bi-telephone-fill me-1"></i>Peut être appelé</span>'
                    : '<span class="badge bg-danger"><i class="bi bi-volume-mute-fill me-1"></i>Ne pas appeler, danger proche</span>'}</p>
                <dl class="row mb-3">
                  <dt class="col-7">Personnes</dt><dd class="col-5 mb-1">${s.nbPersonnes}</dd>
                  <dt class="col-7">Blessés</dt><dd class="col-5 mb-1 ${s.nbBlesses ? 'text-danger fw-bold' : ''}">${s.nbBlesses}</dd>
                  <dt class="col-7">Salle (barricadés)</dt><dd class="col-5 mb-1">${s.salle ? esc(s.salle) : '-'}</dd>
                </dl>
                <h6 class="small text-uppercase text-muted">Chronologie</h6>
                <ol class="timeline">
                  ${a.suivis.map((x) => `<li><strong>${heure(x.temps)}</strong> · ${x.nbPersonnes} pers., ${x.nbBlesses} blessé(s)${x.salle ? `, salle ${esc(x.salle)}` : ''}</li>`).join('')}
                  <li><strong>${heure(a.lancement)}</strong> · Alerte déclenchée</li>
                </ol>
              </div>
            </section>`;
        }).join('')}
      </div>`;
}

export function showToast(message, type = 'success') {
    const el = document.getElementById('toast');
    el.className = `toast align-items-center text-bg-${type} border-0`;
    document.getElementById('toastMessage').textContent = message;
    bootstrap.Toast.getOrCreateInstance(el, { delay: 2500 }).show();
}
