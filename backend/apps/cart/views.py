from rest_framework import generics, permissions, status
from rest_framework.response import Response

from apps.catalog.models import Product

from .models import Cart, CartItem
from .serializers import ApplyCouponSerializer, CartItemSerializer, CartSerializer, CartSyncSerializer


def get_cart(user):
    cart, _ = Cart.objects.get_or_create(user=user)
    return cart


class CartView(generics.RetrieveAPIView):
    serializer_class = CartSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return get_cart(self.request.user)


class CartItemListCreateView(generics.ListCreateAPIView):
    serializer_class = CartItemSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if getattr(self, 'swagger_fake_view', False):
            return CartItem.objects.none()
        return get_cart(self.request.user).items.select_related('product', 'product__category')

    def get_serializer_context(self):
        return {**super().get_serializer_context(), 'cart': get_cart(self.request.user)}

    def create(self, request, *args, **kwargs):
        response = super().create(request, *args, **kwargs)
        return Response(CartSerializer(get_cart(request.user), context=self.get_serializer_context()).data, status=response.status_code)


class CartItemDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = CartItemSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if getattr(self, 'swagger_fake_view', False):
            return CartItem.objects.none()
        return get_cart(self.request.user).items.select_related('product', 'product__category')

    def get_serializer_context(self):
        return {**super().get_serializer_context(), 'cart': get_cart(self.request.user)}

    def update(self, request, *args, **kwargs):
        super().update(request, *args, **kwargs)
        return Response(CartSerializer(get_cart(request.user), context=self.get_serializer_context()).data)

    def destroy(self, request, *args, **kwargs):
        super().destroy(request, *args, **kwargs)
        return Response(CartSerializer(get_cart(request.user), context=self.get_serializer_context()).data)


class CartClearView(generics.GenericAPIView):
    serializer_class = CartSerializer
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        cart = get_cart(request.user)
        cart.items.all().delete()
        cart.coupon = None
        cart.save(update_fields=['coupon', 'updated_at'])
        return Response(CartSerializer(cart).data)


class CartSyncView(generics.GenericAPIView):
    serializer_class = CartSyncSerializer
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        cart = get_cart(request.user)
        for row in serializer.validated_data['items']:
            try:
                product = Product.objects.get(pk=row['product_id'], is_active=True)
            except Product.DoesNotExist:
                continue
            item, created = CartItem.objects.get_or_create(cart=cart, product=product, defaults={'quantity': min(row['quantity'], product.stock)})
            if not created:
                item.quantity = min(item.quantity + row['quantity'], product.stock)
                item.save(update_fields=['quantity', 'updated_at'])
        return Response(CartSerializer(cart).data, status=status.HTTP_200_OK)


class ApplyCouponView(generics.GenericAPIView):
    serializer_class = ApplyCouponSerializer
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        cart = get_cart(request.user)
        serializer = self.get_serializer(data=request.data, context={'cart': cart})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(CartSerializer(cart).data)
