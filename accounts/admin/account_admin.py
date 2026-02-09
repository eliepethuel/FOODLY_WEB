from django.contrib import admin
from accounts.models import ProfilUtilisateur

@admin.register(ProfilUtilisateur)
class ProfilUtilisateurAdmin(admin.ModelAdmin):
    list_display = ('utilisateur', 'role', 'telephone', 'afficher_date_creation')

    def afficher_date_creation(self, obj):
        return obj.date_creation
    afficher_date_creation.admin_order_field = 'date_creation'
    afficher_date_creation.short_description = 'Date de création'
