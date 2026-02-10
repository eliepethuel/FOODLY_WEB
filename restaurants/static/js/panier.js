/*
    Foodly - Gestion du Panier (Shopping Cart)
    Utilise localStorage pour la persistance des données.
*/

const Cart = {
    key: 'foodly_cart',
    items: [],

    init() {
        const savedCart = localStorage.getItem(this.key);
        if (savedCart) {
            this.items = JSON.parse(savedCart);
        }
        this.updateBadge();
    },

    addItem(product) {
        const existingItem = this.items.find(item => item.id === product.id);

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.items.push({ ...product, quantity: 1 });
        }

        this.save();
        this.updateBadge();

        // Petit effet visuel ou notification pour confirmer l'ajout
        this.showNotification(`"${product.name}" ajouté au panier !`);
    },

    removeItem(productId) {
        this.items = this.items.filter(item => item.id !== productId);
        this.save();
        this.updateBadge();
    },

    updateQuantity(productId, change) {
        const item = this.items.find(item => item.id === productId);
        if (item) {
            item.quantity += change;
            if (item.quantity <= 0) {
                this.removeItem(productId);
            } else {
                this.save();
                this.updateBadge();
            }
        }
    },

    clear() {
        this.items = [];
        this.save();
        this.updateBadge();
    },

    save() {
        localStorage.setItem(this.key, JSON.stringify(this.items));
        // Déclenche un événement pour que les autres scripts (comme l'affichage du panier) sachent qu'il y a eu un changement.
        window.dispatchEvent(new Event('cartUpdated'));
    },

    getTotal() {
        return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    },

    getCount() {
        return this.items.reduce((total, item) => total + item.quantity, 0);
    },

    updateBadge() {
        const badges = document.querySelectorAll('.cart-badge');
        const count = this.getCount();
        badges.forEach(badge => {
            badge.textContent = count;
            badge.style.display = count > 0 ? 'inline-block' : 'none';
        });
    },

    showNotification(message) {
        // Création dynamique d'une notification toast
        const notification = document.createElement('div');
        notification.className = 'toast-notification';
        notification.textContent = message;

        Object.assign(notification.style, {
            position: 'fixed',
            bottom: '20px',
            right: '20px',
            backgroundColor: 'var(--secondary-color)',
            color: 'white',
            padding: '12px 24px',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            zIndex: '10000',
            opacity: '0',
            transform: 'translateY(20px)',
            transition: 'all 0.3s ease'
        });

        document.body.appendChild(notification);

        // Animation entrée
        requestAnimationFrame(() => {
            notification.style.opacity = '1';
            notification.style.transform = 'translateY(0)';
        });

        // Disparition
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateY(20px)';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
};

// Expose globally
window.Cart = Cart;

// Initialisation au chargement de la page
document.addEventListener('DOMContentLoaded', () => {
    Cart.init();
});
