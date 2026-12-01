/**
 * AMOK Alert - Configuration
 * Contient les paramètres globaux de l'application
 */

// Configuration globale
export const CONFIG = {
    COUNTDOWN_SECONDS: 5,

    GPS_OPTIONS: {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0
    },

    VIEWS: {
        WELCOME: 'welcomeView',
        CONFIG: 'configView',
        MAIN: 'mainView',
        ADDITIONAL_INFO: 'additionalInfoView'
    },

    API: {
        ETABLISSEMENTS: '/tpi/api/etablissements.php',
        ALERTES: '/tpi/api/alertes.php',
        SUIVI: '/tpi/api/suivi.php',
    },

    STORAGE_KEYS: {
        USER_CONFIG: 'amokConfig'
    },

    AMOK_STATES: {
        NORMAL: 'NORMAL',
        ALARM: 'ALARM',
        TEST: 'TEST'
    }
};
