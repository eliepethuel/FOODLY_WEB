from django.contrib import admin
from orders.models import Commande, ArticleCommande

admin.site.register(Commande)
admin.site.register(ArticleCommande)

from django.utils.html import format_html

class CommandeAdmin(admin.ModelAdmin):
    list_display = ('id', 'utilisateur', 'statut', 'prix_total', 'date_creation', 'bouton_livree')

    def bouton_livree(self, obj):
        if obj.statut != 'livree':
            return format_html(
                '<a class="button" href="/admin/orders/commande/{}/livree/">✅ Livrée</a>', obj.id
            )
        return "✅ Déjà livrée"
    bouton_livree.short_description = 'Livraison'
    bouton_livree.allow_tags = True
