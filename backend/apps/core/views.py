from rest_framework import viewsets, mixins, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import AuditLog, ElectronicSignature
from .serializers import AuditLogSerializer, ElectronicSignatureSerializer
from django.contrib.contenttypes.models import ContentType
from .middleware import get_audit_context

class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    """
    Vista de solo lectura para los Registros de Auditoría.
    """
    queryset = AuditLog.objects.all()
    serializer_class = AuditLogSerializer
    permission_classes = [IsAuthenticated]
    filterset_fields = ['action', 'table_name', 'username', 'event_id']
    search_fields = ['old_value', 'new_value', 'reason']

class ElectronicSignatureViewSet(mixins.CreateModelMixin, mixins.RetrieveModelMixin, mixins.ListModelMixin, viewsets.GenericViewSet):
    queryset = ElectronicSignature.objects.all()
    serializer_class = ElectronicSignatureSerializer
    permission_classes = [IsAuthenticated]

    def create(self, request, *args, **kwargs):
        """
        Creación personalizada para verificar contraseña y capturar contexto.
        Payload esperado: {
            "meaning": "APPROVED",
            "reason": "Batch release",
            "content_type_id": 15, 
            "object_id": 101,
            "password": "user_password_for_verification"
        }
        """
        password = request.data.get('password')
        if not request.user.check_password(password):
            return Response({'detail': 'Contraseña incorrecta. Firma rechazada.'}, status=status.HTTP_403_FORBIDDEN)
        
        ctx = get_audit_context()
        
        # Preparar datos para el serializer
        data = request.data.copy()
        if 'password' in data:
            del data['password']
            
        serializer = self.get_serializer(data=data)
        serializer.is_valid(raise_exception=True)
        
        # Guardar con campos del sistema
        serializer.save(
            signer=request.user,
            signer_role=request.user.role.name if request.user.role else 'Desconocido',
            ip_address=ctx.get('ip')
        )
        
        return Response(serializer.data, status=status.HTTP_201_CREATED)
