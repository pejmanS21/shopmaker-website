from rest_framework import permissions, viewsets
from rest_framework.filters import OrderingFilter, SearchFilter
from django_filters.rest_framework import DjangoFilterBackend

from .filters import ProductFilter
from .models import Category, Product
from .serializers import CategorySerializer, ProductSerializer, ProductWriteSerializer


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = CategorySerializer
    lookup_field = 'slug'
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        queryset = Category.objects.filter(is_active=True).prefetch_related('children')
        if self.action == 'list':
            return queryset.filter(parent__isnull=True)
        return queryset


class AdminCategoryViewSet(viewsets.ModelViewSet):
    serializer_class = CategorySerializer
    queryset = Category.objects.all().select_related('parent')
    lookup_field = 'slug'
    permission_classes = [permissions.IsAdminUser]
    search_fields = ('name', 'description')
    ordering_fields = ('name', 'created_at')


class ProductViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ProductSerializer
    lookup_field = 'slug'
    permission_classes = [permissions.AllowAny]
    filterset_class = ProductFilter
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    search_fields = ('title', 'description', 'sku')
    ordering_fields = ('created_at', 'price', 'title')

    def get_queryset(self):
        qs = Product.objects.filter(is_active=True).select_related('category').prefetch_related('gallery')
        ordering = self.request.query_params.get('ordering')
        if ordering == 'newest':
            return qs.order_by('-created_at')
        if ordering == 'price_low':
            return qs.order_by('price')
        if ordering == 'price_high':
            return qs.order_by('-price')
        if ordering == 'title':
            return qs.order_by('title')
        return qs


class AdminProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all().select_related('category').prefetch_related('gallery')
    lookup_field = 'slug'
    permission_classes = [permissions.IsAdminUser]
    filterset_class = ProductFilter
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    search_fields = ('title', 'description', 'sku')
    ordering_fields = ('created_at', 'price', 'title', 'stock')

    def get_serializer_class(self):
        if self.action in ('create', 'update', 'partial_update'):
            return ProductWriteSerializer
        return ProductSerializer
