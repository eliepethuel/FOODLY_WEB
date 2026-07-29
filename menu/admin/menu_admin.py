from django.contrib import admin
from menu.models import CategorieMenu, Plat


class PlatInline(admin.TabularInline):
    model = Plat
    extra = 1
    fields = ('nom', 'prix', 'temps_preparation', 'disponible', 'ordre')


@admin.register(CategorieMenu)
class CategorieMenuAdmin(admin.ModelAdmin):
    list_display = ('nom', 'restaurant', 'icone', 'ordre', 'active')
    list_filter = ('restaurant', 'active')
    search_fields = ('nom',)
    ordering = ('ordre', 'nom')
    inlines = [PlatInline]


@admin.register(Plat)
class PlatAdmin(admin.ModelAdmin):
    list_display = ('nom', 'categorie', 'prix', 'temps_preparation', 'disponible', 'active')
    list_filter = ('categorie__restaurant', 'categorie', 'disponible', 'active')
    search_fields = ('nom', 'description')
    ordering = ('categorie', 'ordre', 'nom')
    list_editable = ('disponible', 'prix')
    readonly_fields = ('created_at', 'updated_at')
    fieldsets = (
        ('Informations', {'fields': ('categorie', 'nom', 'description', 'image')}),
        ('Tarif & Temps', {'fields': ('prix', 'temps_preparation', 'calories')}),
        ('Affichage', {'fields': ('disponible', 'ordre')}),
        ('Métadonnées', {'fields': ('active', 'created_at', 'updated_at'), 'classes': ('collapse',)}),
    )
