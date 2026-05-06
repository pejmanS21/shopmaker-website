from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers

from apps.catalog.models import Product
from apps.catalog.serializers import ProductSerializer
from apps.coupons.models import Coupon
from apps.coupons.serializers import CouponSerializer

from .models import Cart, CartItem


class CartItemSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)
    product_id = serializers.PrimaryKeyRelatedField(queryset=Product.objects.filter(is_active=True), source='product', write_only=True)
    unit_price = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    total = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)

    class Meta:
        model = CartItem
        fields = ('id', 'product', 'product_id', 'quantity', 'unit_price', 'total', 'created_at', 'updated_at')
        read_only_fields = ('id', 'created_at', 'updated_at')

    def validate_quantity(self, value):
        if value < 1:
            raise serializers.ValidationError('Quantity must be at least 1.')
        return value

    def validate(self, attrs):
        product = attrs.get('product') or getattr(self.instance, 'product', None)
        quantity = attrs.get('quantity') or getattr(self.instance, 'quantity', 1)
        if product and quantity > product.stock:
            raise serializers.ValidationError({'quantity': f'Only {product.stock} in stock.'})
        return attrs

    def create(self, validated_data):
        cart = self.context['cart']
        product = validated_data['product']
        quantity = validated_data.get('quantity', 1)
        item, created = CartItem.objects.get_or_create(cart=cart, product=product, defaults={'quantity': quantity})
        if not created:
            item.quantity = min(item.quantity + quantity, product.stock)
            item.save(update_fields=['quantity', 'updated_at'])
        return item


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    coupon = CouponSerializer(read_only=True)
    subtotal = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    discount = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    total = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)

    class Meta:
        model = Cart
        fields = ('id', 'items', 'coupon', 'subtotal', 'discount', 'total', 'created_at', 'updated_at')
        read_only_fields = ('id', 'created_at', 'updated_at')


class CartSyncItemSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1)


class CartSyncSerializer(serializers.Serializer):
    items = CartSyncItemSerializer(many=True)


class ApplyCouponSerializer(serializers.Serializer):
    code = serializers.CharField(max_length=40, allow_blank=True)

    def validate_code(self, value):
        return value.strip().upper()

    def save(self, **kwargs):
        cart = self.context['cart']
        code = self.validated_data['code']
        if not code:
            cart.coupon = None
            cart.save(update_fields=['coupon', 'updated_at'])
            return cart
        try:
            coupon = Coupon.objects.get(code__iexact=code)
            coupon.calculate_discount(cart.subtotal)
        except Coupon.DoesNotExist:
            raise serializers.ValidationError({'code': 'Coupon does not exist.'})
        except DjangoValidationError as exc:
            raise serializers.ValidationError({'code': exc.messages[0] if hasattr(exc, 'messages') else str(exc)})
        cart.coupon = coupon
        cart.save(update_fields=['coupon', 'updated_at'])
        return cart
