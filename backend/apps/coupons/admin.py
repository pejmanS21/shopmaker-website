from django.contrib import admin

from .models import Coupon


@admin.register(Coupon)
class CouponAdmin(admin.ModelAdmin):
    list_display = ('code', 'type', 'value', 'usage_limit', 'used_count', 'valid_from', 'valid_to', 'is_active')
    list_filter = ('type', 'is_active')
    search_fields = ('code',)
