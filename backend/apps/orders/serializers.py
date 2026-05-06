from rest_framework import serializers

from apps.payments.models import PaymentMethod

from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ('id', 'product', 'product_title', 'price', 'quantity', 'total')
        read_only_fields = fields


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    coupon_code = serializers.CharField(source='coupon.code', read_only=True)
    payment_method_code = serializers.CharField(source='payment_method.code', read_only=True)

    class Meta:
        model = Order
        fields = ('id', 'user', 'items', 'subtotal', 'discount', 'total', 'coupon', 'coupon_code', 'status', 'payment_method', 'payment_method_code', 'shipping_full_name', 'shipping_phone', 'shipping_address_line1', 'shipping_address_line2', 'shipping_city', 'shipping_state', 'shipping_postal_code', 'shipping_country', 'created_at', 'updated_at')
        read_only_fields = ('id', 'user', 'items', 'subtotal', 'discount', 'total', 'coupon', 'coupon_code', 'status', 'created_at', 'updated_at')


class CheckoutSerializer(serializers.Serializer):
    payment_method = serializers.PrimaryKeyRelatedField(queryset=PaymentMethod.objects.filter(is_active=True))
    shipping_full_name = serializers.CharField(max_length=160)
    shipping_phone = serializers.CharField(max_length=32)
    shipping_address_line1 = serializers.CharField(max_length=255)
    shipping_address_line2 = serializers.CharField(max_length=255, required=False, allow_blank=True)
    shipping_city = serializers.CharField(max_length=100)
    shipping_state = serializers.CharField(max_length=100, required=False, allow_blank=True)
    shipping_postal_code = serializers.CharField(max_length=32)
    shipping_country = serializers.CharField(max_length=100)


class AdminOrderUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Order
        fields = ('status',)
