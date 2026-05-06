from django.db import transaction
from django.db.models import F
from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, viewsets
from rest_framework.response import Response

from apps.catalog.models import Product
from apps.orders.models import Order
from apps.orders.serializers import OrderSerializer

from .models import Payment, PaymentMethod
from .serializers import MockPaymentSerializer, PaymentMethodSerializer


class PaymentMethodViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = PaymentMethodSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return PaymentMethod.objects.filter(is_active=True)


class AdminPaymentMethodViewSet(viewsets.ModelViewSet):
    queryset = PaymentMethod.objects.all()
    serializer_class = PaymentMethodSerializer
    permission_classes = [permissions.IsAdminUser]
    search_fields = ('name', 'code')
    ordering_fields = ('name', 'created_at')


class MockPaymentView(generics.GenericAPIView):
    serializer_class = MockPaymentSerializer
    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order = get_object_or_404(Order.objects.select_for_update().prefetch_related('items'), id=serializer.validated_data['order_id'], user=request.user)
        if order.status == Order.PAID:
            return Response(OrderSerializer(order).data)
        success = not serializer.validated_data['force_fail']
        if success:
            for item in order.items.select_related('product'):
                product = Product.objects.select_for_update().get(id=item.product_id)
                if product.stock < item.quantity:
                    order.status = Order.FAILED
                    order.save(update_fields=['status', 'updated_at'])
                    Payment.objects.create(user=request.user, order=order, payment_method=order.payment_method, status=Payment.FAILED, amount=order.total, message=f'Insufficient stock for {product.title}.')
                    return Response({'detail': 'Payment failed because stock changed.', 'order': OrderSerializer(order).data}, status=400)
                Product.objects.filter(id=product.id).update(stock=F('stock') - item.quantity)
            order.status = Order.PAID
            order.save(update_fields=['status', 'updated_at'])
            if order.coupon:
                order.coupon.used_count = F('used_count') + 1
                order.coupon.save(update_fields=['used_count'])
            Payment.objects.create(user=request.user, order=order, payment_method=order.payment_method, status=Payment.SUCCESS, amount=order.total, message='Mock payment succeeded.')
            return Response({'detail': 'Payment successful.', 'order': OrderSerializer(order).data})
        order.status = Order.FAILED
        order.save(update_fields=['status', 'updated_at'])
        Payment.objects.create(user=request.user, order=order, payment_method=order.payment_method, status=Payment.FAILED, amount=order.total, message='Mock payment failed by request.')
        return Response({'detail': 'Payment failed.', 'order': OrderSerializer(order).data}, status=400)
