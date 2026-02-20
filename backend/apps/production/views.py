from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import MasterFormula, ProductionOrder, WeighingRecord
from .serializers import MasterFormulaSerializer, ProductionOrderSerializer, WeighingRecordSerializer

class MasterFormulaViewSet(viewsets.ModelViewSet):
    queryset = MasterFormula.objects.all()
    serializer_class = MasterFormulaSerializer
    permission_classes = [IsAuthenticated]

class ProductionOrderViewSet(viewsets.ModelViewSet):
    queryset = ProductionOrder.objects.all()
    serializer_class = ProductionOrderSerializer
    permission_classes = [IsAuthenticated]

    @action(detail=True, methods=['post'])
    def start_production(self, request, pk=None):
        order = self.get_object()
        # Lógica para cambiar estado a EN_PROCESO
        order.status = 'IN_PROCESS'
        order.save()
        return Response({'status': 'Producción iniciada'})

class WeighingRecordViewSet(viewsets.ModelViewSet):
    queryset = WeighingRecord.objects.all()
    serializer_class = WeighingRecordSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        # Asignar usuario automáticamente
        serializer.save(weighed_by=self.request.user)
