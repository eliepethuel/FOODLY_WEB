/*
    Foodly - Chargement du Menu depuis l'API Django
    Remplace les données codées en dur par un appel à /menu/api/plats/
*/

// Variable globale utilisée par main.js pour les filtres et la recherche
let menuData = [];

/**
 * Charge les plats depuis l'API Django REST.
 * Convertit le format API → format attendu par renderMenu() et Cart.
 */
async function loadMenuFromAPI() {
    try {
        const response = await fetch('/menu/api/plats/', {
            headers: { 'Accept': 'application/json' }
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const plats = await response.json();

        // Convertir le format API → format JS (compatibilité avec main.js et panier.js)
        menuData = plats.map(plat => ({
            id:          plat.id,
            name:        plat.nom,
            description: plat.description,
            price:       parseFloat(plat.prix),
            image:       plat.image_url,
            category:    plat.categorie_nom,
            category_id: plat.categorie_id,
            duration:    plat.temps_preparation,
            available:   plat.disponible,
        }));

        return menuData;

    } catch (error) {
        console.warn('⚠️  API indisponible, utilisation des données de secours', error);
        // Données de secours minimales pour éviter une page blanche
        menuData = FALLBACK_DATA;
        return menuData;
    }
}

/**
 * Charge les catégories depuis l'API pour générer les boutons de filtre dynamiquement.
 */
async function loadCategoriesFromAPI() {
    try {
        const response = await fetch('/menu/api/categories/', {
            headers: { 'Accept': 'application/json' }
        });
        if (!response.ok) return [];
        return await response.json();
    } catch {
        return [];
    }
}

/**
 * Génère les boutons de filtre de catégorie dynamiquement depuis la DB.
 */
async function setupDynamicFilters() {
    const filtersContainer = document.querySelector('.filters');
    if (!filtersContainer) return;

    const categories = await loadCategoriesFromAPI();
    if (categories.length === 0) return;

    // Conserver le bouton "Tout" et recréer les autres
    filtersContainer.innerHTML = `<button class="filter-btn active" data-category="all">Tout</button>`;

    categories.forEach(cat => {
        if (cat.nombre_plats > 0) {
            const btn = document.createElement('button');
            btn.className = 'filter-btn';
            btn.dataset.category = cat.nom;
            btn.innerHTML = `<i class="fas ${cat.icone} me-1"></i>${cat.nom}`;
            filtersContainer.appendChild(btn);
        }
    });
}

// ─── Données de secours (si API indisponible) ─────────────────────────────
const FALLBACK_DATA = [
    {
        id: 1, name: 'Poulet Braisé', description: 'Poulet mariné aux épices locales.',
        price: 5500, image: 'https://images.unsplash.com/photo-1598103442097-8b74394b95c8?w=400&q=80',
        category: 'Plats Principaux', duration: 35, available: true
    },
    {
        id: 2, name: 'Jus de Gingembre', description: 'Gingembre frais avec citron vert.',
        price: 1000, image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80',
        category: 'Jus Naturels', duration: 5, available: true
    },
];

// Export global pour rétrocompatibilité avec main.js
window.menuData = menuData;
window.loadMenuFromAPI = loadMenuFromAPI;
window.setupDynamicFilters = setupDynamicFilters;
