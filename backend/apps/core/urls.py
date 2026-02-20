from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AuditLogViewSet, ElectronicSignatureViewSet

router = DefaultRouter()
router.register(r'audit-logs', AuditLogViewSet)
router.register(r'signatures', ElectronicSignatureViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
