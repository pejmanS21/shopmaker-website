from django.db import models


class WebsiteSettings(models.Model):
    site_name = models.CharField(max_length=120, default='ShopMaker')
    logo = models.ImageField(upload_to='branding/', null=True, blank=True)
    favicon = models.ImageField(upload_to='branding/', null=True, blank=True)
    primary_color = models.CharField(max_length=20, default='#0f766e')
    secondary_color = models.CharField(max_length=20, default='#f59e0b')
    font_family = models.CharField(max_length=160, blank=True, default='Satoshi, sans-serif')
    homepage_banner_image = models.ImageField(upload_to='branding/', null=True, blank=True)
    homepage_title = models.CharField(max_length=180, default='Build a beautiful shop in minutes')
    homepage_subtitle = models.CharField(max_length=280, default='A configurable storefront with products, carts, coupons, and mock checkout.')
    footer_text = models.CharField(max_length=240, default='Powered by ShopMaker')
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name_plural = 'website settings'

    def __str__(self):
        return self.site_name

    @classmethod
    def singleton(cls):
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj

    def save(self, *args, **kwargs):
        self.pk = 1
        super().save(*args, **kwargs)
