from decimal import Decimal

from django.conf import settings
from django.db import models

from apps.catalog.models import Product
from apps.coupons.models import Coupon


class Cart(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, related_name='cart', on_delete=models.CASCADE)
    coupon = models.ForeignKey(Coupon, null=True, blank=True, on_delete=models.SET_NULL)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f'{self.user.username} cart'

    @property
    def subtotal(self):
        return sum((item.total for item in self.items.select_related('product')), Decimal('0.00'))

    @property
    def discount(self):
        if not self.coupon:
            return Decimal('0.00')
        try:
            return self.coupon.calculate_discount(self.subtotal)
        except Exception:
            return Decimal('0.00')

    @property
    def total(self):
        return max(self.subtotal - self.discount, Decimal('0.00'))


class CartItem(models.Model):
    cart = models.ForeignKey(Cart, related_name='items', on_delete=models.CASCADE)
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('cart', 'product')

    @property
    def unit_price(self):
        return self.product.current_price

    @property
    def total(self):
        return self.unit_price * self.quantity

    def __str__(self):
        return f'{self.quantity} x {self.product.title}'
