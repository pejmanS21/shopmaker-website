from rest_framework import serializers

from .models import WebsiteSettings


class WebsiteSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = WebsiteSettings
        fields = ('site_name', 'logo', 'favicon', 'primary_color', 'secondary_color', 'font_family', 'homepage_banner_image', 'homepage_title', 'homepage_subtitle', 'footer_text', 'updated_at')
        read_only_fields = ('updated_at',)
