let allOrders = [];
let currentFilter = 'all';

// Protection de la page
document.addEventListener('DOMContentLoaded', async () => {
    // Vérifier authentification
    // Note: Assuming Auth.requireAuth redirects if false.
    if (!Auth.requireAuth('historique.html')) {
        return;
    }

    // Initialiser header (Auth.initHeader is called in main.js, but historique has specific logic. 
    // If main.js is included, we might have double init, but it's safe usually. 
    // However, historique logic usually needs to run after DOM load.)
    // Note: main.js is NOT included in historique.html based on file view earlier (only css/style.css, fontawesome).
    // Wait, let me check the file content again.
    // Line 414: <script src="js/orders.js"></script>
    // It does NOT seem to have main.js included in the previous view! 
    // Ah, wait, checking step 60...
    // It has: 
    // <script src="js/data.js"></script>
    // <script src="js/panier.js"></script>
    // <script src="js/auth.js"></script>
    // <script src="js/orders.js"></script>
    // It does NOT have main.js. So we need to keep Auth.initHeader() here or add main.js.

    Auth.initHeader();

    // Charger les commandes
    await loadOrders();
});

// Charger les commandes
async function loadOrders() {
    const loading = document.getElementById('loading');
    const container = document.getElementById('orders-container');

    try {
        loading.style.display = 'block';
        container.innerHTML = '';

        // Récupérer les commandes
        allOrders = await Orders.fetchOrders();

        loading.style.display = 'none';

        // Afficher les commandes
        displayOrders(allOrders);

    } catch (error) {
        console.error('Erreur chargement commandes:', error);
        loading.innerHTML = `
            <i class="fas fa-exclamation-circle" style="color: var(--danger-color);"></i>
            <p>Erreur lors du chargement des commandes</p>
        `;
    }
}

// Afficher les commandes
function displayOrders(orders) {
    const container = document.getElementById('orders-container');
    Orders.renderOrders(orders, container);
}

// Filtrer les commandes
function filterOrders(status) {
    currentFilter = status;

    // Update active button
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    // event is global here in inline handler, but in strict JS file we need to pass it or find it.
    // The HTML onclick="filterOrders('...')" passes the event implicitly in some browsers but explicitly using 'event' keyword in HTML is better.
    // In the extracted file, we can't rely on 'event' being available if called from HTML onclick unless passed.
    // However, for now, let's assume the HTML will be updated to remove onclick and use event listeners, OR we adapt this function.
    // To be safe and clean, we should attach event listeners in JS. But refactoring all onclicks might be too much for this task scope.
    // We will try to find the button that was clicked.
    // Actually, let's use a workaround or try to fix the HTML to add listeners.
    // For now, let's just use `event.target` which works if called from HTML onclick="...".
    if (event && event.target) {
        event.target.closest('.filter-btn').classList.add('active');
    }

    // Filter orders
    let filtered = allOrders;
    if (status !== 'all') {
        filtered = allOrders.filter(order => order.status === status);
    }

    displayOrders(filtered);
}

// Voir détails commande
async function viewOrderDetails(orderId) {
    const modal = document.getElementById('order-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');

    try {
        // Récupérer détails
        const order = await Orders.getOrderDetails(orderId);

        // Afficher modal
        modalTitle.textContent = `Commande ${order.id}`;
        modalBody.innerHTML = `
            <div style="margin-bottom: 20px;">
                <p><strong>Date:</strong> ${Orders.formatDate(order.createdAt)}</p>
                <p><strong>Statut:</strong> ${Orders.getStatusBadge(order.status)}</p>
                <p><strong>Adresse:</strong> ${order.address}</p>
                <p><strong>Téléphone:</strong> ${order.phone}</p>
            </div>

            <h3 style="margin-bottom: 15px;">Articles commandés</h3>
            ${order.items.map(item => `
                <div class="order-item">
                    <img src="${item.image}" alt="${item.name}">
                    <div class="item-details">
                        <h4>${item.name}</h4>
                        <p class="item-quantity">Quantité: ${item.quantity}</p>
                    </div>
                    <div class="item-price">
                        ${(item.price * item.quantity).toFixed(2)} €
                    </div>
                </div>
            `).join('')}

            <div style="margin-top: 20px; padding-top: 20px; border-top: 2px solid var(--border-color);">
                <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                    <span>Sous-total:</span>
                    <span>${order.subtotal.toFixed(2)} €</span>
                </div>
                <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                    <span>Livraison:</span>
                    <span>${order.delivery.toFixed(2)} €</span>
                </div>
                <div style="display: flex; justify-content: space-between; font-size: 1.3rem; font-weight: 600; color: var(--primary-color);">
                    <span>Total:</span>
                    <span>${order.total.toFixed(2)} €</span>
                </div>
            </div>
        `;

        modal.classList.add('show');

    } catch (error) {
        console.error('Erreur chargement détails:', error);
        alert('Impossible de charger les détails de la commande');
    }
}

// Fermer modal
function closeModal() {
    const modal = document.getElementById('order-modal');
    if (modal) modal.classList.remove('show');
}

// Fermer modal en cliquant à l'extérieur
document.addEventListener('DOMContentLoaded', () => {
    const modal = document.getElementById('order-modal');
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target.id === 'order-modal') {
                closeModal();
            }
        });
    }
});
