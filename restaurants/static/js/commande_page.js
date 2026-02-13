document.addEventListener('DOMContentLoaded', () => {
    // Afficher le total
    const total = window.Cart.getTotal();
    const delivery = 2.50;
    const finalTotal = total > 0 ? (total + delivery).toFixed(2) : "0.00";
    document.getElementById('checkout-total').textContent = finalTotal + ' €';

    // Gérer la soumission
    document.getElementById('checkout-form').addEventListener('submit', (e) => {
        e.preventDefault();

        // Simuler l'envoi
        const btn = e.target.querySelector('button[type="submit"]');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Envoi en cours...';
        btn.disabled = true;

        setTimeout(() => {
            window.Cart.clear();
            document.getElementById('success-modal').style.display = 'flex';
        }, 1500);
    });
});
