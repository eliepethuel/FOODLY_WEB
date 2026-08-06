# FOODLY — Front-end statique (HTML5 / CSS3 / JavaScript vanilla)

Aucun framework, aucun build, aucun backend. Ouvrez `index.html` dans un navigateur.

## Structure
- `*.html` — 11 pages : index, login, register, menu, food-detail, cart, checkout, payment, tracking, orders-history, profile
- `css/` — main.css (tokens :root, layout), animations.css, components.css, public.css
- `js/` — auth.js (session + garde d'accès), app.js (catalogue, rendu, header/footer, formulaires), cart.js (panier localStorage), animations.js (parallax, tilt 3D, magnetic, reveal), tracking.js (timeline)
- `img/` — visuels

## Accès
La landing page (`index.html`) est publique. Toutes les autres pages (menu, panier, commande, paiement, suivi, historique, profil) exigent une connexion : elles portent `data-protected` sur `<html>` et redirigent vers `login.html?next=...`.

## Django plus tard
Copier `css/`, `js/`, `img/` dans `static/` et les `.html` dans `templates/`, puis remplacer la session localStorage de `auth.js` par l'auth Django.
