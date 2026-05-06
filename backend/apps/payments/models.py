from django.conf import settings
from django.db import models


class PaymentMethod(models.Model):
    name = models.CharField(max_length=100)
    code = models.SlugField(max_length=60, unique=True)
    is_active = models.BooleanField(default=True)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ('name',)

    def __str__(self):
        return self.name


class Payment(models.Model):
    SUCCESS = 'success'
    FAILED = 'failed'
    STATUS_CHOICES = ((SUCCESS, 'Success'), (FAILED, 'Failed'))

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    order = models.ForeignKey('orders.Order', related_name='payments', on_delete=models.CASCADE)
    payment_method = models.ForeignKey(PaymentMethod, on_delete=models.PROTECT)
    status = models.CharField(max_length=16, choices=STATUS_CHOICES)
    message = models.CharField(max_length=255)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ('-created_at',)

    def __str__(self):
        return f'{self.order_id} {self.status}'
