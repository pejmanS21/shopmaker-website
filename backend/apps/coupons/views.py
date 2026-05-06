from rest_framework import permissions, viewsets

from .models import Coupon
from .serializers import CouponSerializer


class AdminCouponViewSet(viewsets.ModelViewSet):
    queryset = Coupon.objects.all()
    serializer_class = CouponSerializer
    permission_classes = [permissions.IsAdminUser]
    search_fields = ('code',)
    ordering_fields = ('created_at', 'valid_to', 'used_count')
