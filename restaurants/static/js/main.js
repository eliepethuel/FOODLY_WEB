/*
    Foodly - Logique Principale
    Gère l'affichage dynamique du menu, les filtres et les interactions.
*/


function renderMenu(items) {
    const container = document.getElementById('menu-container');
    if (!container) return;

    container.innerHTML = '';

    if (items.length === 0) {
        container.innerHTML = `<p class="text-center w-100">Aucun plat trouvé.</p>`;
        return;
    }

    items.forEach(item => {
        const card = document.createElement('div');
        card.className = 'card fade-in';
        card.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="card-img">
            <div class="card-body">
                <div class="d-flex justify-content-between align-items-center mb-2">
                    <span class="badge bg-light text-dark text-uppercase small">${item.category}</span>
                    <div class="rating text-warning small">
                        <i class="fas fa-star"></i> 4.5
                    </div>
                </div>
                <h3 class="card-title">${item.name}</h3>
                <p class="card-description text-muted small">${item.description}</p>
                <div class="card-footer d-flex justify-content-between align-items-center mt-3">
                    <span class="price h5 mb-0 fw-bold text-primary">${item.price.toFixed(2)} €</span>
                    <button class="btn btn-add btn-sm btn-outline-primary rounded-circle" onclick="addToCart(${item.id})">
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
            </div>
        `;
        container.appendChild(card);
    });
}

function setupFilters() {
    const filters = document.querySelectorAll('.filter-btn');
    filters.forEach(btn => {
        btn.addEventListener('click', () => {
            // Active state
            filters.forEach(f => f.classList.remove('active'));
            btn.classList.add('active');

            const category = btn.dataset.category;

            if (category === 'all') {
                renderMenu(menuData);
            } else {
                const filtered = menuData.filter(item => item.category === category);
                renderMenu(filtered);
            }
        });
    });
}

function setupSearch() {
    const searchInput = document.getElementById('search-input');
    if (!searchInput) return;

    searchInput.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const filtered = menuData.filter(item =>
            item.name.toLowerCase().includes(term) ||
            item.description.toLowerCase().includes(term)
        );
        renderMenu(filtered);
    });
}

// Fonction globale pour ajouter au panier (appelée depuis le HTML généré)
window.addToCart = (id) => {
    const item = menuData.find(p => p.id === id);
    if (item && window.Cart) {
        window.Cart.addItem(item);
    }
};

function handleScrollAnimations() {
    const elements = document.querySelectorAll('.fade-in-scroll');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target); // Only animate once
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    elements.forEach(el => observer.observe(el));
}

// --- Landing Page Specific Animations ---

// Animated Counters for Hero Stats
function animateCounters() {
    const counters = document.querySelectorAll('.stat-number');

    counters.forEach(counter => {
        const target = parseFloat(counter.getAttribute('data-target'));
        const duration = 2000; // 2 seconds
        const increment = target / (duration / 16); // 60fps
        let current = 0;

        const updateCounter = () => {
            current += increment;
            if (current < target) {
                // Format number with decimal if needed
                if (target % 1 !== 0) {
                    counter.textContent = current.toFixed(1);
                } else {
                    counter.textContent = Math.floor(current).toLocaleString();
                }
                requestAnimationFrame(updateCounter);
            } else {
                if (target % 1 !== 0) {
                    counter.textContent = target.toFixed(1);
                } else {
                    counter.textContent = target.toLocaleString();
                }
            }
        };

        updateCounter();
    });
}

// Smooth Scroll for Navigation Links
function setupSmoothScroll() {
    const navLinks = document.querySelectorAll('a[href^="#"]');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href === '#' || href === '') return;

            e.preventDefault();
            const target = document.querySelector(href);

            if (target) {
                const headerHeight = 80; // Approximate header height
                const targetPosition = target.offsetTop - headerHeight;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Hero Scroll Indicator
function setupScrollIndicator() {
    const indicator = document.querySelector('.hero-scroll-indicator');
    if (indicator) {
        indicator.addEventListener('click', () => {
            const nextSection = document.querySelector('.about-section');
            if (nextSection) {
                nextSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    }
}

// Initialize all landing page features
document.addEventListener('DOMContentLoaded', () => {
    // Chargement asynchrone du menu depuis l'API Django
    if (document.getElementById('menu-container')) {
        // Afficher un loader pendant le chargement
        const container = document.getElementById('menu-container');
        container.innerHTML = `
            <div style="text-align:center; padding:60px; width:100%;">
                <i class="fas fa-spinner fa-spin" style="font-size:2rem; color:var(--primary-color);"></i>
                <p style="margin-top:15px; color:var(--text-light);">Chargement du menu...</p>
            </div>`;

        // Charger les catégories (boutons filtres) et les plats depuis l'API
        setupDynamicFilters().then(() => {
            loadMenuFromAPI().then(data => {
                window.menuData = data;
                renderMenu(data);
                setupFilters();
                setupSearch();
            });
        });
    }

    // Landing page specific features
    handleScrollAnimations();

    // Start counter animation after a short delay
    setTimeout(() => {
        if (document.querySelector('.stat-number')) {
            animateCounters();
        }
    }, 500);

    // Setup smooth scrolling
    setupSmoothScroll();

    // Setup scroll indicator
    setupScrollIndicator();

    // Update cart badge
    if (window.Cart) {
        document.querySelector('.cart-badge').textContent = Cart.getCount();
    }

    // Initialize auth header
    if (window.Auth) {
        Auth.initHeader();
    }

    // Add active state on scroll for navigation
    window.addEventListener('scroll', () => {
        const sections = document.querySelectorAll('section[id]');
        const navLinks = document.querySelectorAll('.nav-links a');

        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (window.pageYOffset >= sectionTop - 100) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });
});

