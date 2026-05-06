from django.db import transaction
from rest_framework import generics, permissions, viewsets
from rest_framework.response import Response

from apps.cart.views import get_cart

from .models import Order, OrderItem
from .serializers import AdminOrderUpdateSerializer, CheckoutSerializer, OrderSerializer


class CheckoutView(generics.GenericAPIView):
    serializer_class = CheckoutSerializer
    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        cart = get_cart(request.user)
        items = list(cart.items.select_related('product'))
        if not items:
            return Response({'detail': 'Cart is empty.'}, status=400)
        for item in items:
            if item.quantity > item.product.stock:
                return Response({'detail': f'Not enough stock for {item.product.title}.'}, status=400)
        if cart.coupon:
            try:
                cart.coupon.calculate_discount(cart.subtotal)
            except Exception as exc:
                return Response({'detail': str(exc)}, status=400)
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order = Order.objects.create(
            user=request.user,
            subtotal=cart.subtotal,
            discount=cart.discount,
            total=cart.total,
            coupon=cart.coupon,
            **serializer.validated_data,
        )
        for item in items:
            OrderItem.objects.create(
                order=order,
                product=item.product,
                product_title=item.product.title,
                price=item.unit_price,
                quantity=item.quantity,
                total=item.total,
            )
        cart.items.all().delete()
        cart.coupon = None
        cart.save(update_fields=['coupon', 'updated_at'])
        return Response(OrderSerializer(order, context=self.get_serializer_context()).data, status=201)


class OrderViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if getattr(self, 'swagger_fake_view', False):
            return Order.objects.none()
        return Order.objects.filter(user=self.request.user).prefetch_related('items').select_related('coupon', 'payment_method')


class AdminOrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.all().prefetch_related('items').select_related('user', 'coupon', 'payment_method')
    permission_classes = [permissions.IsAdminUser]
    ordering_fields = ('created_at', 'total', 'status')
    search_fields = ('id', 'user__username', 'user__email', 'shipping_full_name')

    def get_serializer_class(self):
        if self.action in ('update', 'partial_update'):
            return AdminOrderUpdateSerializer
        return OrderSerializer
