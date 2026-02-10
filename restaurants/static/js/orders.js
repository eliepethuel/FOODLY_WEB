/**
 * Foodly - Gestion des Commandes (Frontend)
 * 
 * ⚠️ IMPORTANT : Ce fichier contient uniquement l'affichage des données
 * Les commandes réelles doivent être stockées et gérées par le backend
 * 
 * TODO: BACKEND INTEGRATION REQUIRED
 */

const getAppUrl = (key, fallback) => {
    if (window.APP_URLS && window.APP_URLS[key]) {
        return window.APP_URLS[key];
    }
    return fallback;
};

const Orders = {
    /**
     * Clé localStorage pour simulation
     */
    STORAGE_KEY: 'foodly_orders',

    /**
     * Sauvegarde une commande (SIMULATION)
     * 
     * TODO: BACKEND INTEGRATION
     * Endpoint: POST /api/orders
     * Body: { userId, items, total, address, phone, paymentMethod }
     * Response: { orderId, status, estimatedDelivery }
     * 
     * @param {Object} orderData 
     * @returns {Promise<Object>}
     */
    async saveOrder(orderData) {
        console.log('[SIMULATION] Saving order:', orderData);

        /* TODO: Remplacer par:
        const response = await fetch('/api/orders', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + Auth.getToken()
            },
            body: JSON.stringify(orderData)
        });
        
        if (!response.ok) {
            throw new Error('Erreur lors de la création de la commande');
        }
        
        return await response.json();
        */

        // Simulation de délai réseau
        await new Promise(resolve => setTimeout(resolve, 1500));

        // Créer l'objet commande
        const order = {
            id: 'CMD' + Date.now(),
            userId: Auth.getCurrentUser()?.id || 'guest',
            items: orderData.items,
            subtotal: orderData.subtotal,
            delivery: orderData.delivery || 2.50,
            total: orderData.total,
            address: orderData.address,
            phone: orderData.phone,
            paymentMethod: orderData.paymentMethod || 'cash',
            status: 'pending', // pending, confirmed, preparing, delivered, cancelled
            createdAt: new Date().toISOString(),
            estimatedDelivery: new Date(Date.now() + 30 * 60000).toISOString() // +30 min
        };

        // Stockage LOCAL (simulation uniquement)
        const orders = this.getLocalOrders();
        orders.push(order);
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(orders));

        return order;
    },

    /**
     * Récupère toutes les commandes de l'utilisateur
     * 
     * TODO: BACKEND INTEGRATION
     * Endpoint: GET /api/orders?userId={userId}
     * Headers: { Authorization: Bearer {token} }
     * Response: { orders: [...] }
     * 
     * @returns {Promise<Array>}
     */
    async fetchOrders() {
        console.log('[SIMULATION] Fetching orders');

        /* TODO: Remplacer par:
        const response = await fetch('/api/orders', {
            headers: {
                'Authorization': 'Bearer ' + Auth.getToken()
            }
        });
        
        if (!response.ok) {
            throw new Error('Erreur lors de la récupération des commandes');
        }
        
        const data = await response.json();
        return data.orders;
        */

        // Simulation de délai réseau
        await new Promise(resolve => setTimeout(resolve, 800));

        const user = Auth.getCurrentUser();
        if (!user) {
            return [];
        }

        // Récupération depuis localStorage (simulation uniquement)
        const allOrders = this.getLocalOrders();
        return allOrders.filter(order => order.userId === user.id);
    },

    /**
     * Récupère les détails d'une commande
     * 
     * TODO: BACKEND INTEGRATION
     * Endpoint: GET /api/orders/:id
     * Headers: { Authorization: Bearer {token} }
     * Response: { order: {...} }
     * 
     * @param {string} orderId 
     * @returns {Promise<Object>}
     */
    async getOrderDetails(orderId) {
        console.log('[SIMULATION] Fetching order details:', orderId);

        /* TODO: Remplacer par:
        const response = await fetch(`/api/orders/${orderId}`, {
            headers: {
                'Authorization': 'Bearer ' + Auth.getToken()
            }
        });
        
        if (!response.ok) {
            throw new Error('Commande introuvable');
        }
        
        return await response.json();
        */

        // Simulation de délai réseau
        await new Promise(resolve => setTimeout(resolve, 500));

        const orders = this.getLocalOrders();
        const order = orders.find(o => o.id === orderId);

        if (!order) {
            throw new Error('Commande introuvable');
        }

        return order;
    },

    /**
     * Récupère les commandes depuis localStorage (SIMULATION)
     * @returns {Array}
     */
    getLocalOrders() {
        const ordersJson = localStorage.getItem(this.STORAGE_KEY);
        return ordersJson ? JSON.parse(ordersJson) : [];
    },

    /**
     * Formate la date pour affichage
     * @param {string} isoDate 
     * @returns {string}
     */
    formatDate(isoDate) {
        const date = new Date(isoDate);
        return date.toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    },

    /**
     * Retourne le badge de statut HTML
     * @param {string} status 
     * @returns {string}
     */
    getStatusBadge(status) {
        const badges = {
            pending: '<span class="badge badge-warning">En attente</span>',
            confirmed: '<span class="badge badge-info">Confirmée</span>',
            preparing: '<span class="badge badge-primary">En préparation</span>',
            delivering: '<span class="badge badge-success">En livraison</span>',
            delivered: '<span class="badge badge-success">Livrée</span>',
            cancelled: '<span class="badge badge-danger">Annulée</span>'
        };
        return badges[status] || badges.pending;
    },

    /**
     * Affiche les commandes dans le container
     * @param {Array} orders 
     * @param {HTMLElement} container 
     */
    renderOrders(orders, container) {
        if (!container) return;

        if (orders.length === 0) {
            const menuUrl = getAppUrl('menu', '/menu/');
            container.innerHTML = `
                <div style="text-align: center; padding: 60px 20px;">
                    <i class="fas fa-receipt" style="font-size: 4rem; color: var(--text-light); margin-bottom: 20px; display: block;"></i>
                    <p style="font-size: 1.2rem; color: var(--text-light); margin-bottom: 20px;">Aucune commande pour le moment</p>
                    <a href="${menuUrl}" class="btn btn-primary">
                        <i class="fas fa-utensils"></i> Découvrir le Menu
                    </a>
                </div>
            `;
            return;
        }

        // Trier par date décroissante (plus récent en premier)
        orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        container.innerHTML = orders.map(order => `
            <div class="order-card" onclick="viewOrderDetails('${order.id}')">
                <div class="order-header">
                    <div>
                        <h3>Commande ${order.id}</h3>
                        <p class="order-date">${this.formatDate(order.createdAt)}</p>
                    </div>
                    <div class="order-status">
                        ${this.getStatusBadge(order.status)}
                    </div>
                </div>
                <div class="order-body">
                    <div class="order-info">
                        <i class="fas fa-shopping-bag"></i>
                        <span>${order.items.length} article${order.items.length > 1 ? 's' : ''}</span>
                    </div>
                    <div class="order-total">
                        <strong>${order.total.toFixed(2)} €</strong>
                    </div>
                </div>
                <div class="order-footer">
                    <i class="fas fa-chevron-right"></i>
                </div>
            </div>
        `).join('');
    }
};

// Export pour utilisation globale
window.Orders = Orders;
