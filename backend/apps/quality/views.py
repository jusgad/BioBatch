from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.decorators import action
from .models import BatchRelease
from .serializers import BatchReleaseSerializer
from rest_framework.permissions import IsAuthenticated

class BatchReleaseViewSet(viewsets.GenericViewSet):
    """
    ViewSet exclusivo para operaciones de Liberación de Lotes.
    """
    queryset = BatchRelease.objects.all()
    serializer_class = BatchReleaseSerializer
    permission_classes = [IsAuthenticated] # La validación de rol se hace en el Serializer

    @action(detail=False, methods=['post'], url_path='release-batch')
    def release_batch(self, request):
        """
        Endpoint: /api/quality/release-batch/
        POST payload: { batch_id, is_approved, comments, password, reason }
        """
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        release = serializer.save()
        
        return Response({
            "message": "Lote procesado exitosamente.",
            "status": "RELEASED" if release.is_approved else "REJECTED",
            "release_id": release.id
        }, status=status.HTTP_201_CREATED)
