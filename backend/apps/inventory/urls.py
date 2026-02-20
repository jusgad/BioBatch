from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import SupplierViewSet, MaterialViewSet, ReceptionViewSet, StockLevelViewSet

router = DefaultRouter()
router.register(r'suppliers', SupplierViewSet)
router.register(r'materials', MaterialViewSet)
router.register(r'receptions', ReceptionViewSet)
router.register(r'stock', StockLevelViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
