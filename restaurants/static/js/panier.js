/*
    Foodly - Gestion du Panier via API Django
    Remplace le localStorage par des appels API persistants en base de données.
    Compatible visiteur (session) et utilisateur connecté.
*/

function getCsrfToken() {
    const name = 'csrftoken';
    const cookies = document.cookie.split(';');
    for (let c of cookies) {
        const trimmed = c.trim();
        if (trimmed.startsWith(name + '=')) {
            return decodeURIComponent(trimmed.substring(name.length + 1));
        }
    }
    return '';
}

const Cart = {
    data: { articles: [], total: 0, nombre_articles: 0 },

    async init() {
        await this.refresh();
        this.updateBadge();
    },

    async refresh() {
        try {
            const res = await fetch('/cart/api/', { headers: { 'Accept': 'application/json' } });
            if (res.ok) {
                this.data = await res.json();
                this.updateBadge();
                window.dispatchEvent(new Event('cartUpdated'));
            }
        } catch (e) { /* silencieux */ }
    },

    async addItem(product) {
        try {
            const res = await fetch('/cart/api/add/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': getCsrfToken(),
                },
                body: JSON.stringify({ plat_id: product.id, quantite: 1 }),
            });
            const json = await res.json();
            if (json.success) {
                this.data = json.panier;
                this.updateBadge();
                window.dispatchEvent(new Event('cartUpdated'));
                this.showNotification(`"${product.name}" ajouté au panier !`);
            }
        } catch (e) {
            this.showNotification('Erreur réseau. Réessayez.', 'error');
        }
    },

    async updateQuantity(articleId, newQuantite) {
        try {
            const res = await fetch('/cart/api/update/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': getCsrfToken(),
                },
                body: JSON.stringify({ article_id: articleId, quantite: newQuantite }),
            });
            const json = await res.json();
            if (json.success) {
                this.data = json.panier;
                this.updateBadge();
                window.dispatchEvent(new Event('cartUpdated'));
            }
        } catch (e) { /* silencieux */ }
    },

    async removeItem(articleId) {
        try {
            const res = await fetch('/cart/api/remove/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': getCsrfToken(),
                },
                body: JSON.stringify({ article_id: articleId }),
            });
            const json = await res.json();
            if (json.success) {
                this.data = json.panier;
                this.updateBadge();
                window.dispatchEvent(new Event('cartUpdated'));
            }
        } catch (e) { /* silencieux */ }
    },

    async clear() {
        try {
            const res = await fetch('/cart/api/clear/', {
                method: 'POST',
                headers: { 'X-CSRFToken': getCsrfToken() },
            });
            const json = await res.json();
            if (json.success) {
                this.data = json.panier;
                this.updateBadge();
                window.dispatchEvent(new Event('cartUpdated'));
            }
        } catch (e) { /* silencieux */ }
    },

    getCount() { return this.data.nombre_articles || 0; },
    getTotal() { return this.data.total || 0; },

    updateBadge() {
        const count = this.getCount();
        document.querySelectorAll('.cart-badge').forEach(badge => {
            badge.textContent = count;
            badge.style.display = count > 0 ? 'inline-block' : 'none';
        });
    },

    showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = 'toast-notification';
        notification.innerHTML = `
            <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
            ${message}`;
        Object.assign(notification.style, {
            position: 'fixed', bottom: '24px', right: '24px',
            background: type === 'success' ? 'linear-gradient(135deg,#FF6B35,#FF8C5A)' : '#e74c3c',
            color: 'white', padding: '14px 22px', borderRadius: '12px',
            boxShadow: '0 8px 24px rgba(255,107,53,0.35)',
            zIndex: '10000', opacity: '0',
            transform: 'translateY(20px) scale(0.95)',
            transition: 'all 0.3s cubic-bezier(.175,.885,.32,1.275)',
            display: 'flex', alignItems: 'center', gap: '10px',
            fontWeight: '500', fontSize: '0.9rem',
        });
        document.body.appendChild(notification);
        requestAnimationFrame(() => {
            notification.style.opacity = '1';
            notification.style.transform = 'translateY(0) scale(1)';
        });
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateY(10px)';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
};

window.Cart = Cart;

document.addEventListener('DOMContentLoaded', () => {
    Cart.init();
});
