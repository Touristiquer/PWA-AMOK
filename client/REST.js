/**
 * REST.js - Client API pour PWA AMOK
 * Gère toutes les communications avec le backend PHP
 *
 * @version 1.0
 * @author Romain Benedetti
 * @project PWA AMOK
 */

class AMOK_REST {

    constructor() {
        this.baseURL = 'https://amok.emf-infopro-tpi.ch/tpi/server/ctrl';
        this.token = localStorage.getItem('amok_token') || null;
        this.userEmail = localStorage.getItem('amok_email') || null;
    }

    // ===============================
    // Utilitaires
    // ===============================

    // Méthodes utilitaires pour l'auth
    saveAuthInfo(token, email) {
        this.token = token;
        this.userEmail = email;
        localStorage.setItem('amok_token', token);
        localStorage.setItem('amok_email', email);
    }

    clearAuthInfo() {
        this.token = null;
        this.userEmail = null;
        localStorage.removeItem('amok_token');
        localStorage.removeItem('amok_email');
    }

    isAuthenticated() {
        return this.token !== null && this.userEmail !== null;
    }

    // ===============================
    // Authentification
    // ===============================

    async sendVerificationCode(email) {
        const result = await this.makeRequest('/CtrlAuth.php?action=sendVerificationCode', 'POST', { email });
        return result;
    }

    async verifyCode(email, code) {
        const result = await this.makeRequest('/CtrlAuth.php?action=verifyCode', 'POST', { email, code });

        // Si succès, sauvegarder les infos d'auth
        if (result.success && result.token) {
            this.saveAuthInfo(result.token, email);
        }

        return result;
    }

    async validateToken(token) {
        return await this.makeRequest('/CtrlAuth.php?action=validateToken', 'POST', { token });
    }

    // ===============================
    // Alertes
    // ===============================

    async createAlerte(data) {
        // data = { etablissement_id, nom, prenom, telephone, gps_lat, gps_lng }
        return await this.makeRequest('/CtrlAlerte.php?action=createAlerte', 'POST', data);
    }

    async getAllertes() {
        return await this.makeRequest('/CtrlAlerte.php?action=getAllertes', 'GET');
    }

    async getAlertes(alerteId) {
        return await this.makeRequest(`/CtrlAlerte.php?action=getAlertes&alerteFK=${alerteId}`, 'GET');
    }

    async getAlertesByEtablissement(etablissementId) {
        return await this.makeRequest(`/CtrlAlerte.php?action=getAlertesByEtablissement&etablissementFK=${etablissementId}`, 'GET');
    }

    async disableAlerte(alerteId) {
        return await this.makeRequest(`/CtrlAlerte.php?action=disableAlerte&alertePK=${alerteId}`, 'POST');
    }

    async getAlerteDetails(alerteId) {
        return await this.makeRequest(`/CtrlAlerte.php?action=getAlerteDetails&alerteFK=${alerteId}`, 'GET');
    }

    // ===============================
    // Etablissements
    // ===============================

    async getEtablissements() {
        return await this.makeRequest('/CtrlEtablissement.php?action=getEtablissements', 'GET');
    }

    async getEtablissementPK(etablissementId) {
        return await this.makeRequest(`/CtrlEtablissement.php?action=getEtablissementPK&etablissementFK=${etablissementId}`, 'GET');
    }

    async getEtablissementsAlertes() {
        return await this.makeRequest('/CtrlEtablissement.php?action=getEtablissementsAlertes', 'GET');
    }

    async getEtablissementsList() {
        return await this.makeRequest('/CtrlEtablissement.php?action=getEtablissementsList', 'GET');
    }

    async updateEtatAmok(etablissementId, nouvelEtat) {
        return await this.makeRequest('/CtrlEtablissement.php?action=updateEtatAmok', 'POST', {
            etablissementFK: etablissementId,
            etat: nouvelEtat
        });
    }

    // ===============================
    // Informations de Suivi
    // ===============================

    async createInfoSuivi(data) {
        // data = { alerte_id, salle_refuge, nb_personnes, nb_blesses, appeler }
        return await this.makeRequest('/CtrlInfoSuivi.php?action=createInfoSuivi', 'POST', data);
    }

    async updateInfoSuivi(data) {
        // data = { alerte_id, salle_refuge, nb_personnes, nb_blesses, appeler }
        return await this.makeRequest('/CtrlInfoSuivi.php?action=updateInfoSuivi', 'POST', data);
    }

    async setInfoSuiviByAlerteFK(alerteId) {
        return await this.makeRequest(`/CtrlInfoSuivi.php?action=setInfoSuiviByAlerteFK&alerteFK=${alerteId}`, 'GET');
    }

    async getLatestInfoForAlerte(alerteId) {
        return await this.makeRequest(`/CtrlInfoSuivi.php?action=getLatestInfoForAlerte&alerteFK=${alerteId}`, 'GET');
    }

    async getLatestInfoForEtablissement(etablissementId) {
        return await this.makeRequest(`/CtrlInfoSuivi.php?action=getLatestInfoForEtablissement&etablissementFK=${etablissementId}`, 'GET');
    }

    // ===============================
    // Géolocalisation
    // ===============================

    /**
     * Récupère la position GPS actuelle
     * @returns {Promise} Coordonnées GPS ou erreur
     */
    async getCurrentPosition() {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject({
                    success: false,
                    error: 'Géolocalisation non supportée par ce navigateur'
                });
                return;
            }

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    resolve({
                        success: true,
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude,
                        accuracy: position.coords.accuracy
                    });
                },
                (error) => {
                    let errorMessage = 'Erreur de géolocalisation';
                    switch (error.code) {
                        case error.PERMISSION_DENIED:
                            errorMessage = 'Accès à la géolocalisation refusé';
                            break;
                        case error.POSITION_UNAVAILABLE:
                            errorMessage = 'Position indisponible';
                            break;
                        case error.TIMEOUT:
                            errorMessage = 'Délai d\'attente dépassé';
                            break;
                    }
                    reject({
                        success: false,
                        error: errorMessage
                    });
                },
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 60000
                }
            );
        });
    }

    // ===============================
    // Méthodes de convenance
    // ===============================

    /**
     * Déclenche une alerte complète avec géolocalisation
     * @param {Object} userData - Données utilisateur
     * @returns {Promise} Résultat de l'alerte
     */
    async triggerAlerte(userData) {
        try {
            // Récupérer la position GPS
            const position = await this.getCurrentPosition();

            if (!position.success) {
                return position; // Retourne l'erreur GPS
            }

            // Données complètes de l'alerte
            const alerteData = {
                etablissement_id: userData.etablissement_id,
                nom: userData.nom,
                prenom: userData.prenom,
                telephone: userData.telephone,
                gps_lat: position.latitude,
                gps_lng: position.longitude
            };

            // Créer l'alerte
            return await this.createAlerte(alerteData);
        } catch (error) {
            return {
                success: false,
                error: 'Erreur lors du déclenchement de l\'alerte'
            };
        }
    }

    /**
     * Déconnecte l'utilisateur
     */
    logout() {
        this.clearAuthInfo();
        // Redirection vers la page de login si nécessaire
        window.location.reload();
    }
}

// Instance globale
const REST = new AMOK_REST();

// Export pour utilisation ES6 modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = REST;
} else if (typeof window !== 'undefined') {
    window.REST = REST;
}