/**
 * Foodly - Gestion de l'Authentification (Frontend)
 * 
 * ⚠️ IMPORTANT : Ce fichier contient uniquement la logique UI/UX
 * Toutes les fonctions sont des SIMULATIONS pour le développement
 * 
 * TODO: BACKEND INTEGRATION REQUIRED
 * Remplacer toutes les simulations par de vrais appels API
 */

const Auth = {
    /**
     * Clés localStorage
     */
    STORAGE_KEY: 'foodly_user',
    TOKEN_KEY: 'foodly_token',

    /**
     * Vérifie si un utilisateur est connecté
     * @returns {boolean}
     */
    isLoggedIn() {
        return localStorage.getItem(this.TOKEN_KEY) !== null;
    },

    /**
     * Récupère l'utilisateur connecté
     * @returns {Object|null}
     */
    getCurrentUser() {
        const userData = localStorage.getItem(this.STORAGE_KEY);
        return userData ? JSON.parse(userData) : null;
    },

    /**
     * Connexion utilisateur
     * 
     * TODO: BACKEND INTEGRATION
     * Endpoint: POST /api/auth/login
     * Body: { email: string, password: string }
     * Response: { token: string, user: { id, name, email } }
     * 
     * @param {string} email 
     * @param {string} password 
     * @returns {Promise<Object>}
     */
    async login(email, password) {
        try {
            const response = await fetch('http://localhost:3000/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Email ou mot de passe incorrect');
            }

            const data = await response.json();

            // Stockage LOCAL (sera remplacé par JWT du backend)
            localStorage.setItem(this.TOKEN_KEY, data.token);
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data.user));

            return { success: true, user: data.user, token: data.token };
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    },

    /**
     * Inscription utilisateur
     * 
     * TODO: BACKEND INTEGRATION
     * Endpoint: POST /api/auth/signup
     * Body: { name: string, email: string, password: string }
     * Response: { token: string, user: { id, name, email } }
     * 
     * @param {string} name 
     * @param {string} email 
     * @param {string} password 
     * @returns {Promise<Object>}
     */
    async signup(name, email, password) {
        try {
            const response = await fetch('http://localhost:3000/api/auth/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password })
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Erreur lors de l\'inscription');
            }

            const data = await response.json();

            // Stockage LOCAL (sera remplacé par JWT du backend)
            localStorage.setItem(this.TOKEN_KEY, data.token);
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data.user));

            return { success: true, user: data.user, token: data.token };
        } catch (error) {
            console.error('Signup error:', error);
            throw error;
        }
    },

    /**
     * Déconnexion
     * 
     * TODO: BACKEND INTEGRATION
     * Endpoint: POST /api/auth/logout
     * Headers: { Authorization: Bearer {token} }
     */
    logout() {
        console.log('[SIMULATION] Logout');

        /* TODO: Remplacer par:
        await fetch('/api/auth/logout', {
            method: 'POST',
            headers: {
                'Authorization': 'Bearer ' + this.getToken()
            }
        });
        */

        // Nettoyage localStorage
        localStorage.removeItem(this.TOKEN_KEY);
        localStorage.removeItem(this.STORAGE_KEY);

        // Redirection vers accueil
        window.location.href = 'index.html';
    },

    /**
     * Récupère le token d'authentification
     * @returns {string|null}
     */
    getToken() {
        return localStorage.getItem(this.TOKEN_KEY);
    },

    /**
     * Validation email (côté client uniquement pour UX)
     * @param {string} email 
     * @returns {boolean}
     */
    isValidEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    },

    /**
     * Initialise le header avec l'état de connexion
     * À appeler sur chaque page
     */
    initHeader() {
        const isLoggedIn = this.isLoggedIn();
        const user = this.getCurrentUser();

        // Éléments du DOM
        const navLogin = document.getElementById('nav-login');
        const navHistorique = document.getElementById('nav-historique');
        const userMenu = document.getElementById('user-menu');
        const userName = document.getElementById('user-name');

        if (isLoggedIn && user) {
            // Utilisateur connecté
            if (navLogin) navLogin.style.display = 'none';
            if (navHistorique) navHistorique.style.display = 'block';
            if (userMenu) userMenu.style.display = 'flex';
            if (userName) userName.textContent = user.name;
        } else {
            // Utilisateur non connecté
            if (navLogin) navLogin.style.display = 'block';
            if (navHistorique) navHistorique.style.display = 'none';
            if (userMenu) userMenu.style.display = 'none';
        }
    },

    /**
     * Protège une page (redirection si non connecté)
     * @param {string} redirectUrl - URL de redirection après connexion
     */
    requireAuth(redirectUrl = null) {
        if (!this.isLoggedIn()) {
            if (redirectUrl) {
                localStorage.setItem('redirectAfterLogin', redirectUrl);
            }
            window.location.href = 'login.html';
            return false;
        }
        return true;
    },

    /**
     * Gère la redirection après connexion
     */
    handleRedirectAfterLogin() {
        const redirectUrl = localStorage.getItem('redirectAfterLogin');
        localStorage.removeItem('redirectAfterLogin');

        if (redirectUrl) {
            window.location.href = redirectUrl;
        } else {
            window.location.href = 'index.html';
        }
    }
};

// Export pour utilisation globale
window.Auth = Auth;
