from datetime import timedelta

from django.core.management.base import BaseCommand
from django.utils import timezone

from apps.catalog.models import Category, Product
from apps.coupons.models import Coupon
from apps.payments.models import PaymentMethod
from apps.settings_app.models import WebsiteSettings


class Command(BaseCommand):
    help = 'Create demo categories, products, coupon, payment method, and website settings.'

    def handle(self, *args, **options):
        apparel, _ = Category.objects.get_or_create(name='Apparel', defaults={'slug': 'apparel', 'description': 'Daily essentials and statement pieces.'})
        accessories, _ = Category.objects.get_or_create(name='Accessories', defaults={'slug': 'accessories', 'description': 'Finishing touches for every order.'})
        hoodies, _ = Category.objects.get_or_create(name='Hoodies', parent=apparel, defaults={'slug': 'hoodies'})
        products = [
            ('Studio Hoodie', 'studio-hoodie', hoodies, 'SKU-HOODIE', 89, 69, 24, True),
            ('Canvas Tote', 'canvas-tote', accessories, 'SKU-TOTE', 34, None, 80, True),
            ('Everyday Tee', 'everyday-tee', apparel, 'SKU-TEE', 29, None, 120, False),
        ]
        for title, slug, category, sku, price, discount, stock, featured in products:
            Product.objects.get_or_create(
                sku=sku,
                defaults={'title': title, 'slug': slug, 'category': category, 'description': f'{title} demo product.', 'short_description': 'Demo product', 'price': price, 'discount_price': discount, 'stock': stock, 'is_featured': featured},
            )
        PaymentMethod.objects.get_or_create(code='mock', defaults={'name': 'Mock Payment', 'is_active': True, 'description': 'Demo success/failure payment gateway.'})
        now = timezone.now()
        Coupon.objects.get_or_create(code='WELCOME10', defaults={'type': Coupon.PERCENTAGE, 'value': 10, 'min_order_amount': 25, 'usage_limit': 100, 'valid_from': now - timedelta(days=1), 'valid_to': now + timedelta(days=365), 'is_active': True})
        settings = WebsiteSettings.singleton()
        settings.site_name = 'ShopMaker Studio'
        settings.homepage_title = 'Launch a polished storefront today'
        settings.homepage_subtitle = 'Products, coupons, checkout, and branding are all wired up.'
        settings.save()
        self.stdout.write(self.style.SUCCESS('Demo data created.'))
