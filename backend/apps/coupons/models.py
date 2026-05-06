from decimal import Decimal

from django.core.exceptions import ValidationError
from django.db import models
from django.utils import timezone


class Coupon(models.Model):
    PERCENTAGE = 'percentage'
    FIXED = 'fixed'
    TYPE_CHOICES = ((PERCENTAGE, 'Percentage'), (FIXED, 'Fixed amount'))

    code = models.CharField(max_length=40, unique=True)
    type = models.CharField(max_length=16, choices=TYPE_CHOICES)
    value = models.DecimalField(max_digits=10, decimal_places=2)
    min_order_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    max_discount_amount = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    usage_limit = models.PositiveIntegerField(default=1)
    used_count = models.PositiveIntegerField(default=0)
    valid_from = models.DateTimeField()
    valid_to = models.DateTimeField()
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ('-created_at',)

    def __str__(self):
        return self.code

    def clean(self):
        if self.valid_to <= self.valid_from:
            raise ValidationError('valid_to must be after valid_from.')

    def validation_error(self, subtotal):
        now = timezone.now()
        if not self.is_active:
            return 'Coupon is inactive.'
        if self.valid_from > now or self.valid_to < now:
            return 'Coupon is outside its valid date range.'
        if self.used_count >= self.usage_limit:
            return 'Coupon usage limit exceeded.'
        if subtotal < self.min_order_amount:
            return f'Minimum order amount is {self.min_order_amount}.'
        return None

    def calculate_discount(self, subtotal):
        subtotal = Decimal(subtotal)
        error = self.validation_error(subtotal)
        if error:
            raise ValidationError(error)
        if self.type == self.PERCENTAGE:
            discount = subtotal * (self.value / Decimal('100'))
        else:
            discount = self.value
        if self.max_discount_amount is not None:
            discount = min(discount, self.max_discount_amount)
        return min(discount, subtotal).quantize(Decimal('0.01'))
