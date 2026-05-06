from django.contrib import admin

from .models import WebsiteSettings


@admin.register(WebsiteSettings)
class WebsiteSettingsAdmin(admin.ModelAdmin):
    list_display = ('site_name', 'primary_color', 'secondary_color', 'updated_at')

    def has_add_permission(self, request):
        return not WebsiteSettings.objects.exists()
