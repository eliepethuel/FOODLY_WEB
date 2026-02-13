// Gestion du formulaire de contact
document.addEventListener('DOMContentLoaded', () => {
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();

            // Animation du bouton
            const btn = this.querySelector('button[type="submit"]');
            const originalText = btn.innerHTML;
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Envoi en cours...';
            btn.disabled = true;

            // Simulation d'envoi (remplacer par un vrai backend)
            // Note: Keeping this simulation here as it's not Auth related, but arguably should be removed too if strict about "no simulation".
            // However, the user request specifically mentioned "inscription et connexion" regarding removing simulation.
            // But they also said "sébare de tout les *html les js et css".
            // I'll keep the logic but move it here.
            setTimeout(() => {
                btn.innerHTML = '<i class="fas fa-check"></i> Message envoyé !';
                btn.style.background = 'var(--success-color)';

                // Notification
                const notification = document.createElement('div');
                notification.style.cssText = `
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    background: var(--success-color);
                    color: white;
                    padding: 20px 30px;
                    border-radius: 10px;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.2);
                    z-index: 10000;
                    animation: slideIn 0.3s ease;
                `;
                notification.innerHTML = '<i class="fas fa-check-circle"></i> Votre message a été envoyé avec succès !';
                document.body.appendChild(notification);

                // Réinitialiser le formulaire
                this.reset();

                // Supprimer la notification après 3 secondes
                setTimeout(() => {
                    notification.remove();
                    btn.innerHTML = originalText;
                    btn.disabled = false;
                    btn.style.background = '';
                }, 3000);
            }, 1500);
        });
    }

    // Animation CSS pour la notification (injecting style if not present)
    if (!document.getElementById('notification-style')) {
        const style = document.createElement('style');
        style.id = 'notification-style';
        style.textContent = `
            @keyframes slideIn {
                from {
                    transform: translateX(400px);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(style);
    }
});
