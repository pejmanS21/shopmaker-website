from rest_framework import serializers

from .models import Coupon


class CouponSerializer(serializers.ModelSerializer):
    class Meta:
        model = Coupon
        fields = ('id', 'code', 'type', 'value', 'min_order_amount', 'max_discount_amount', 'usage_limit', 'used_count', 'valid_from', 'valid_to', 'is_active', 'created_at', 'updated_at')
        read_only_fields = ('id', 'used_count', 'created_at', 'updated_at')
