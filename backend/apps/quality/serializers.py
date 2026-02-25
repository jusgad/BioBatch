from rest_framework import serializers
from django.contrib.auth import authenticate
from django.db import transaction
from .models import BatchRelease
from apps.production.models import ProductionOrder
from apps.core.models import ElectronicSignature
from django.contrib.contenttypes.models import ContentType

class BatchReleaseSerializer(serializers.ModelSerializer):
    """
    Serializer para Liberación de Lote.
    Maneja la lógica crítica de Firma Electrónica (Doble Factor: User + Password).
    """
    batch_id = serializers.IntegerField(write_only=True)
    password = serializers.CharField(write_only=True, style={'input_type': 'password'})
    reason = serializers.CharField(write_only=True)
    
    class Meta:
        model = BatchRelease
        fields = ['id', 'batch_id', 'is_approved', 'comments', 'password', 'reason', 'released_at']
        read_only_fields = ['id', 'released_at']

    def validate(self, data):
        request = self.context.get('request')
        user = request.user
        
        # 1. Validar Rol (Solo QUIMICO / CALIDAD)
        if user.role != 'QUIMICO':
            raise serializers.ValidationError({"detail": "Solo Químico / Calidad puede liberar lotes."})

        # 2. Validar Existencia del Lote
        try:
            batch = ProductionOrder.objects.get(id=data['batch_id'])
        except ProductionOrder.DoesNotExist:
            raise serializers.ValidationError({"batch_id": "Lote no encontrado."})
            
        if hasattr(batch, 'quality_release'):
            raise serializers.ValidationError({"batch_id": "Este lote ya ha sido procesado por Calidad."})

        # 3. Validar Contraseña (Re-autenticación obligatoria)
        # Esto cumple con "Intent" y "Identity" de ALCOA+
        user_auth = authenticate(username=user.username, password=data['password'])
        if not user_auth:
            raise serializers.ValidationError({"password": "Contraseña incorrecta. Firma fallida."})

        data['production_order'] = batch
        return data

    @transaction.atomic
    def create(self, validated_data):
        user = self.context['request'].user
        password = validated_data.pop('password')
        reason = validated_data.pop('reason')
        batch = validated_data.pop('batch_id') # Eliminar del dict, ya está en production_order
        production_order = validated_data['production_order']
        
        # 1. Crear Firma Electrónica
        # Nota: Usamos un objeto temporal o ficticio para content_object al inicio, 
        # o creamos el Release primero sin firma y luego actualizamos. 
        # Estrategia: Crear Firma primero apuntando a la Orden de Producción como objeto firmado temporalmente
        # O mejor: Guardar el BatchRelease y luego enlazar.
        
        # Paso A: Crear BatchRelease (sin firma aun)
        # Necesitamos que signature sea null=True temporalmente o creamos firma antes.
        # Dado que signature es OneToOne y required, lo crearemos en orden.
        
        # Enfoque correcto para la transacción atómica:
        # Crear la Firma primero (id de objeto provisional o objeto real)
        # Django GenericForeignKey necesita un id.
        
        # Vamos a guardar el BatchRelease primero, permitiendo que Signature se cree y enlace.
        # Ajuste en modelo: Signature puede ser null momentaneamente o creamos junto.
        
        # Simplificación: Crear la Firma apuntando a la Orden de Producción (que es lo que se firma realmente)
        ct = ContentType.objects.get_for_model(ProductionOrder)
        signature = ElectronicSignature.objects.create(
            signer=user,
            meaning='BATCH_RELEASE',
            reason=reason,
            content_type=ct,
            object_id=production_order.id,
            is_valid=True
        )
        
        # 2. Crear BatchRelease
        release = BatchRelease.objects.create(
            production_order=production_order,
            is_approved=validated_data['is_approved'],
            comments=validated_data['comments'],
            released_by=user,
            signature=signature
        )
        
        # 3. Actualizar estado de la Orden de Producción
        if release.is_approved:
            production_order.status = 'RELEASED'
            # production_order.batch.status = 'RELEASED' # Si existiera relación inversa directa
        else:
             production_order.status = 'COMPLETED' # O rechazado
        
        production_order.save()
        
        return release
