// Switch entre login et signup
function switchTab(tab) {
    // Update tabs
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    // If event is available (called from onclick), use it. otherwise find the button manually if needed.
    // In this specific case, it's called from onclick="switchTab('...')", so event is global or passed. 
    // To be safer, we can look for the button with the corresponding onclick or just trust the event.
    if (event && event.target) {
        event.target.classList.add('active');
    }

    // Update forms
    document.querySelectorAll('.form-content').forEach(form => form.classList.remove('active'));
    document.getElementById(tab + '-form').classList.add('active');

    // Clear error
    hideError();
}

// Afficher erreur
function showError(message) {
    const errorEl = document.getElementById('error-message');
    errorEl.textContent = message;
    errorEl.classList.add('show');
}

// Masquer erreur
function hideError() {
    const errorEl = document.getElementById('error-message');
    errorEl.classList.remove('show');
}

// Gérer connexion
async function handleLogin(e) {
    e.preventDefault();
    hideError();

    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const btn = document.getElementById('login-btn');

    // Disable button
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Connexion...';

    try {
        const result = await Auth.login(email, password);

        if (result.success) {
            // Redirection
            Auth.handleRedirectAfterLogin();
        }
    } catch (error) {
        showError(error.message);
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Se connecter';
    }
}

// Gérer inscription
async function handleSignup(e) {
    e.preventDefault();
    hideError();

    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    const btn = document.getElementById('signup-btn');

    // Disable button
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Inscription...';

    try {
        const result = await Auth.signup(name, email, password);

        if (result.success) {
            // Redirection
            Auth.handleRedirectAfterLogin();
        }
    } catch (error) {
        showError(error.message);
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-user-plus"></i> S\'inscrire';
    }
}

// Rediriger si déjà connecté
document.addEventListener('DOMContentLoaded', () => {
    if (Auth.isLoggedIn()) {
        window.location.href = 'menu.html';
    }
});
