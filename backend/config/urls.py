from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from apps.cart.views import ApplyCouponView, CartClearView, CartItemDetailView, CartItemListCreateView, CartSyncView, CartView
from apps.catalog.views import AdminCategoryViewSet, AdminProductViewSet, CategoryViewSet, ProductViewSet
from apps.coupons.views import AdminCouponViewSet
from apps.orders.views import AdminOrderViewSet, CheckoutView, OrderViewSet
from apps.payments.views import AdminPaymentMethodViewSet, MockPaymentView, PaymentMethodViewSet
from apps.settings_app.views import AdminWebsiteSettingsView, WebsiteSettingsView
from apps.users.views import LogoutView, MeView, RegisterView

public_router = DefaultRouter()
public_router.register('categories', CategoryViewSet, basename='category')
public_router.register('products', ProductViewSet, basename='product')
public_router.register('orders', OrderViewSet, basename='order')
public_router.register('payment-methods', PaymentMethodViewSet, basename='payment-method')

admin_router = DefaultRouter()
admin_router.register('categories', AdminCategoryViewSet, basename='admin-category')
admin_router.register('products', AdminProductViewSet, basename='admin-product')
admin_router.register('coupons', AdminCouponViewSet, basename='admin-coupon')
admin_router.register('orders', AdminOrderViewSet, basename='admin-order')
admin_router.register('payment-methods', AdminPaymentMethodViewSet, basename='admin-payment-method')

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
    path('api/auth/register/', RegisterView.as_view(), name='register'),
    path('api/auth/login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/auth/logout/', LogoutView.as_view(), name='logout'),
    path('api/auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/auth/me/', MeView.as_view(), name='me'),
    path('api/cart/', CartView.as_view(), name='cart'),
    path('api/cart/items/', CartItemListCreateView.as_view(), name='cart-items'),
    path('api/cart/items/<int:pk>/', CartItemDetailView.as_view(), name='cart-item-detail'),
    path('api/cart/clear/', CartClearView.as_view(), name='cart-clear'),
    path('api/cart/sync/', CartSyncView.as_view(), name='cart-sync'),
    path('api/cart/apply-coupon/', ApplyCouponView.as_view(), name='cart-apply-coupon'),
    path('api/checkout/', CheckoutView.as_view(), name='checkout'),
    path('api/payments/mock/', MockPaymentView.as_view(), name='mock-payment'),
    path('api/settings/', WebsiteSettingsView.as_view(), name='settings'),
    path('api/admin/settings/', AdminWebsiteSettingsView.as_view(), name='admin-settings'),
    path('api/admin/', include(admin_router.urls)),
    path('api/', include(public_router.urls)),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
