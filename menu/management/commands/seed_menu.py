# -*- coding: utf-8 -*-
"""
Commande Django : python manage.py seed_menu
Peuple la base avec un restaurant et des donnees de menu de demonstration.
Usage : python manage.py seed_menu [--reset]
"""
from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from restaurants.models import Restaurant, Table
from menu.models import CategorieMenu, Plat
from accounts.models import ProfilUtilisateur


class Command(BaseCommand):
    help = 'Cree les donnees initiales : restaurant, tables, categories et plats de demo'

    def add_arguments(self, parser):
        parser.add_argument('--reset', action='store_true', help='Supprime les donnees existantes avant de recreer')

    def handle(self, *args, **options):
        if options['reset']:
            self.stdout.write('Suppression des donnees existantes...')
            Plat.objects.all().delete()
            CategorieMenu.objects.all().delete()
            Table.objects.all().delete()
            Restaurant.objects.all().delete()

        # 1. Superuser admin
        if not User.objects.filter(username='adminfoodly').exists():
            admin = User.objects.create_superuser('adminfoodly', 'admin@foodly.com', 'adminfoodly')
            admin.first_name = 'Super'
            admin.last_name = 'Admin'
            admin.save()
            ProfilUtilisateur.objects.get_or_create(utilisateur=admin, defaults={'role': 'admin'})
            self.stdout.write(self.style.SUCCESS('[OK] Admin cree : adminfoodly / adminfoodly'))
        else:
            self.stdout.write('[INFO] Compte adminfoodly deja existant')

        # 2. Restaurant
        admin_user = User.objects.filter(username='adminfoodly').first() or User.objects.filter(is_superuser=True).first()

        restaurant, created = Restaurant.objects.get_or_create(
            nom='Foodly Restaurant',
            defaults={
                'proprietaire': admin_user,
                'description': "Le meilleur restaurant de Grand-Bassam",
                'adresse': "Grand-Bassam, Cote d'Ivoire",
                'telephone': '+225 07 07 07 07 07',
                'tva': 18.00,
                'devise': 'FCFA',
                'frais_livraison': 1000,
                'horaires': 'Lun-Dim 8h00 - 23h00',
            }
        )
        if created:
            self.stdout.write(self.style.SUCCESS(f'[OK] Restaurant "{restaurant.nom}" cree'))

        # 3. Tables
        tables_data = [
            (1, 2, 0.1, 0.1), (2, 4, 0.3, 0.1), (3, 4, 0.5, 0.1), (4, 6, 0.7, 0.1),
            (5, 2, 0.1, 0.4), (6, 4, 0.3, 0.4), (7, 4, 0.5, 0.4), (8, 8, 0.7, 0.4),
            (9, 2, 0.1, 0.7), (10, 6, 0.4, 0.7),
        ]
        created_tables = 0
        for num, cap, px, py in tables_data:
            _, c = Table.objects.get_or_create(
                restaurant=restaurant, numero=num,
                defaults={'capacite': cap, 'position_x': px, 'position_y': py}
            )
            if c:
                created_tables += 1
        self.stdout.write(self.style.SUCCESS(f'[OK] {created_tables} tables creees'))

        # 4. Categories
        categories_data = [
            ("Entrees", "fa-leaf", 1),
            ("Plats Principaux", "fa-utensils", 2),
            ("Grillades", "fa-fire", 3),
            ("Poissons et Fruits de Mer", "fa-fish", 4),
            ("Desserts", "fa-ice-cream", 5),
            ("Boissons", "fa-glass-water", 6),
            ("Jus Naturels", "fa-lemon", 7),
        ]
        cats = {}
        for nom, icone, ordre in categories_data:
            cat, _ = CategorieMenu.objects.get_or_create(
                restaurant=restaurant, nom=nom,
                defaults={'icone': icone, 'ordre': ordre}
            )
            cats[nom] = cat
        self.stdout.write(self.style.SUCCESS(f'[OK] {len(categories_data)} categories creees'))

        # 5. Plats
        plats_data = [
            # Entrees
            (cats["Entrees"], "Salade Cesar Croustillante", "Laitue romaine, croutons a l'ail, parmesan, poulet grille.", 3500, 15, 1),
            (cats["Entrees"], "Soupe de Poisson", "Poisson frais, tomates, oignons, epices locales.", 2500, 20, 2),
            (cats["Entrees"], "Salade Mixte", "Laitue, tomates, concombre, carottes rapees, vinaigrette maison.", 2000, 10, 3),
            # Plats Principaux
            (cats["Plats Principaux"], "Poulet Braise", "Poulet entier marine aux epices locales, braise lentement. Servi avec attieke ou riz.", 5500, 35, 1),
            (cats["Plats Principaux"], "Riz Gras au Poulet", "Riz cuit dans un bouillon epice avec legumes et morceaux de poulet.", 4000, 25, 2),
            (cats["Plats Principaux"], "Alloco et Poisson", "Bananes plantains frites, poisson frit, sauce tomate aux oignons.", 3500, 20, 3),
            (cats["Plats Principaux"], "Burger Gourmet Foodly", "Steak de boeuf hache frais, cheddar fondu, bacon, oignons confits.", 5000, 20, 4),
            # Grillades
            (cats["Grillades"], "Cote de Porc Grillee", "Cote de porc marinee aux herbes et epices, grillee au charbon.", 6000, 30, 1),
            (cats["Grillades"], "Brochettes de Boeuf", "Cubes de boeuf marines, grilles avec legumes.", 5500, 25, 2),
            (cats["Grillades"], "Poulet Entier Grille", "Poulet entier grille lentement, marinade epicee maison. Pour 2 personnes.", 9000, 45, 3),
            # Poissons
            (cats["Poissons et Fruits de Mer"], "Poisson Braise", "Tilapia frais entier, braise aux epices africaines. Servi avec attieke.", 6000, 30, 1),
            (cats["Poissons et Fruits de Mer"], "Crevettes Sautees", "Grosses crevettes sautees a l'ail et au beurre.", 7500, 20, 2),
            (cats["Poissons et Fruits de Mer"], "Capitaine Frit", "Filet de capitaine frit croustillant, servi avec sauce tomate.", 5500, 25, 3),
            # Desserts
            (cats["Desserts"], "Fondant au Chocolat", "Coeur coulant chocolat noir, servi avec glace vanille.", 2500, 15, 1),
            (cats["Desserts"], "Salade de Fruits Frais", "Fruits frais : mangue, ananas, papaye, banane.", 2000, 10, 2),
            (cats["Desserts"], "Tarte Noix de Coco", "Tarte sablee a la creme de noix de coco fraiche.", 2000, 10, 3),
            # Boissons
            (cats["Boissons"], "Eau Minerale 1.5L", "Eau minerale naturelle fraiche.", 500, 2, 1),
            (cats["Boissons"], "Coca-Cola 33cl", "Boisson gazeuse fraiche.", 700, 2, 2),
            (cats["Boissons"], "Biere Locale 65cl", "Biere fraiche de production locale.", 1200, 2, 3),
            (cats["Boissons"], "Cafe Chaud", "Cafe arabica servi chaud.", 800, 5, 4),
            # Jus Naturels
            (cats["Jus Naturels"], "Jus de Gingembre", "Gingembre frais mixe avec citron vert et sucre de canne.", 1000, 5, 1),
            (cats["Jus Naturels"], "Jus de Bissap", "Fleurs d'hibiscus infusees, sucrées legerement.", 800, 5, 2),
            (cats["Jus Naturels"], "Jus de Baobab", "Pulpe de baobab mixee a l'eau, naturellement sucre.", 900, 5, 3),
            (cats["Jus Naturels"], "Jus de Mangue Frais", "Mangues fraiches mixees sans sucre ajoute. 100% naturel.", 1200, 5, 4),
        ]

        count = 0
        for cat, nom, desc, prix, temps, ordre in plats_data:
            _, created_plat = Plat.objects.get_or_create(
                categorie=cat, nom=nom,
                defaults={
                    'description': desc, 'prix': prix,
                    'temps_preparation': temps, 'ordre': ordre,
                    'disponible': True,
                }
            )
            if created_plat:
                count += 1

        self.stdout.write(self.style.SUCCESS(f'[OK] {count} plats crees'))
        self.stdout.write(self.style.SUCCESS('\n[DONE] Base de donnees initialisee avec succes !'))
        self.stdout.write('   -> Admin ERP : http://localhost:8000/staff/  |  Login: adminfoodly / adminfoodly')
        self.stdout.write('   -> Admin Django : http://localhost:8000/foodly/  |  Login: adminfoodly / adminfoodly')

