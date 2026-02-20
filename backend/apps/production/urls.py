from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import MasterFormulaViewSet, ProductionOrderViewSet, WeighingRecordViewSet

router = DefaultRouter()
router.register(r'formulas', MasterFormulaViewSet)
router.register(r'orders', ProductionOrderViewSet)
router.register(r'weighing-records', WeighingRecordViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
