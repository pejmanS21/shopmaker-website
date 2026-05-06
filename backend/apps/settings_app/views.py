from rest_framework import generics, permissions

from .models import WebsiteSettings
from .serializers import WebsiteSettingsSerializer


class WebsiteSettingsView(generics.RetrieveAPIView):
    serializer_class = WebsiteSettingsSerializer
    permission_classes = [permissions.AllowAny]

    def get_object(self):
        return WebsiteSettings.singleton()


class AdminWebsiteSettingsView(generics.RetrieveUpdateAPIView):
    serializer_class = WebsiteSettingsSerializer
    permission_classes = [permissions.IsAdminUser]

    def get_object(self):
        return WebsiteSettings.singleton()
