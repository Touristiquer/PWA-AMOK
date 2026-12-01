import { esc } from '../../../shared/store.js';
import { dernierSuivi } from '../views/mainView.js';

let map = null;
let layer = null;

function ensureMap() {
    if (map) return;
    map = L.map('map');
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);
    layer = L.layerGroup().addTo(map);
}

/** Affiche l'établissement et la position de chaque personne ayant donné l'alerte */
export function showMap(etablissement, alertes) {
    const modalEl = document.getElementById('mapModal');
    document.querySelector('#mapModalTitle span').textContent = etablissement.nom;
    const modal = bootstrap.Modal.getOrCreateInstance(modalEl);

    modalEl.addEventListener('shown.bs.modal', () => {
        ensureMap();
        map.invalidateSize();
        layer.clearLayers();

        const points = [[etablissement.lat, etablissement.lng]];
        L.marker([etablissement.lat, etablissement.lng])
            .bindPopup(`<strong>${esc(etablissement.nom)}</strong><br>${esc(etablissement.adresse)}`)
            .addTo(layer);

        alertes.forEach((a, i) => {
            const s = dernierSuivi(a);
            points.push([a.lat, a.lng]);
            L.circleMarker([a.lat, a.lng], { radius: 9, color: '#fff', weight: 2, fillColor: '#dc3545', fillOpacity: 1 })
                .bindPopup(`<strong>Signalement ${i + 1}</strong><br>${esc(a.nom)}<br>${s.nbPersonnes} pers., ${s.nbBlesses} blessé(s)${s.salle ? `<br>Salle ${esc(s.salle)}` : ''}`)
                .addTo(layer);
        });

        if (points.length > 1) map.fitBounds(points, { padding: [40, 40], maxZoom: 18 });
        else map.setView(points[0], 16);
    }, { once: true });

    modal.show();
}
