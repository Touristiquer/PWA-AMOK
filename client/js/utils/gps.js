import { CONFIG } from '../config.js';

export function requestGeolocation() {
    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(
        (position) => {
            window.appState.gpsPosition = {
                lat: position.coords.latitude,
                lng: position.coords.longitude
            };
        },
        (error) => {
            console.warn(`Erreur GPS : ${error.message}`);
        },
        CONFIG.GPS_OPTIONS
    );
}