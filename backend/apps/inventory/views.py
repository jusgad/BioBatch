from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from .models import InventoryItem, Material
from .serializers import InventoryItemSerializer, MaterialSerializer

class InventoryItemViewSet(viewsets.ModelViewSet):
    """
    API para gestión de inventario (LPNs).
    """
    queryset = InventoryItem.objects.all()
    serializer_class = InventoryItemSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        # Filtros opcionales
        queryset = InventoryItem.objects.all()
        lpn = self.request.query_params.get('lpn')
        if lpn:
            queryset = queryset.filter(lpn=lpn)
        return queryset

class MaterialViewSet(viewsets.ModelViewSet):
    queryset = Material.objects.all()
    serializer_class = MaterialSerializer
    permission_classes = [permissions.IsAuthenticated]
