import django_filters
from django.db.models import Q

from .models import Category, Product


class ProductFilter(django_filters.FilterSet):
    category = django_filters.CharFilter(method='filter_category')
    min_price = django_filters.NumberFilter(field_name='price', lookup_expr='gte')
    max_price = django_filters.NumberFilter(field_name='price', lookup_expr='lte')
    available = django_filters.BooleanFilter(method='filter_available')
    featured = django_filters.BooleanFilter(field_name='is_featured')
    q = django_filters.CharFilter(method='filter_query')

    class Meta:
        model = Product
        fields = ('category', 'min_price', 'max_price', 'available', 'featured', 'q')

    def filter_category(self, queryset, name, value):
        try:
            category = Category.objects.prefetch_related('children').get(slug=value)
        except Category.DoesNotExist:
            return queryset.none()
        return queryset.filter(category_id__in=category.descendant_ids())

    def filter_available(self, queryset, name, value):
        return queryset.filter(is_active=True, stock__gt=0) if value else queryset

    def filter_query(self, queryset, name, value):
        return queryset.filter(Q(title__icontains=value) | Q(description__icontains=value) | Q(sku__icontains=value))
