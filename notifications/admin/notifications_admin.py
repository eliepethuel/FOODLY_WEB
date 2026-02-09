from django.contrib import admin
from notifications.models import Notification

@admin.action(description="Marquer sélection comme lue")
def marquer_lue(modeladmin, request, queryset):
    queryset.update(lue=True)

@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ('titre', 'utilisateur', 'type_notification', 'lue', 'afficher_date_creation')
    actions = [marquer_lue]

    def afficher_date_creation(self, obj):
        return obj.date_creation
    afficher_date_creation.admin_order_field = 'date_creation'
    afficher_date_creation.short_description = 'Date de création'
