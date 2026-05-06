from rest_framework import serializers

from .models import Category, Product, ProductImage


class RecursiveCategorySerializer(serializers.Serializer):
    def to_representation(self, value):
        return CategorySerializer(value, context=self.context).data


class CategorySerializer(serializers.ModelSerializer):
    children = RecursiveCategorySerializer(many=True, read_only=True)

    class Meta:
        model = Category
        fields = ('id', 'name', 'slug', 'parent', 'image', 'description', 'is_active', 'children', 'created_at', 'updated_at')
        read_only_fields = ('id', 'created_at', 'updated_at')


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ('id', 'image', 'alt_text', 'sort_order')
        read_only_fields = ('id',)


class ProductSerializer(serializers.ModelSerializer):
    category_detail = CategorySerializer(source='category', read_only=True)
    gallery = ProductImageSerializer(many=True, read_only=True)
    current_price = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    is_available = serializers.BooleanField(read_only=True)

    class Meta:
        model = Product
        fields = ('id', 'title', 'slug', 'description', 'short_description', 'category', 'category_detail', 'price', 'discount_price', 'current_price', 'stock', 'sku', 'image', 'gallery', 'is_active', 'is_featured', 'is_available', 'created_at', 'updated_at')
        read_only_fields = ('id', 'created_at', 'updated_at')


class ProductWriteSerializer(ProductSerializer):
    uploaded_gallery = serializers.ListField(child=serializers.ImageField(), write_only=True, required=False)

    class Meta(ProductSerializer.Meta):
        fields = ProductSerializer.Meta.fields + ('uploaded_gallery',)

    def create(self, validated_data):
        images = validated_data.pop('uploaded_gallery', [])
        product = super().create(validated_data)
        for order, image in enumerate(images):
            ProductImage.objects.create(product=product, image=image, sort_order=order)
        return product
