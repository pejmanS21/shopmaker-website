from rest_framework import serializers

from .models import PaymentMethod


class PaymentMethodSerializer(serializers.ModelSerializer):
    class Meta:
        model = PaymentMethod
        fields = ('id', 'name', 'code', 'is_active', 'description', 'created_at', 'updated_at')
        read_only_fields = ('id', 'created_at', 'updated_at')


class MockPaymentSerializer(serializers.Serializer):
    order_id = serializers.IntegerField()
    force_fail = serializers.BooleanField(required=False, default=False)
