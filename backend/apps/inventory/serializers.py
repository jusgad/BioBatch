from rest_framework import serializers
from .models import InventoryItem, Material, Supplier
from apps.core.models import ElectronicSignature
from django.contrib.auth import authenticate

class MaterialSerializer(serializers.ModelSerializer):
    class Meta:
        model = Material
        fields = '__all__'

class InventoryItemSerializer(serializers.ModelSerializer):
    material_code = serializers.CharField(source='material.code', read_only=True)
    material_name = serializers.CharField(source='material.name', read_only=True)
    
    # Campos para firma electrónica (solo escritura)
    password = serializers.CharField(write_only=True, required=False)
    reason = serializers.CharField(write_only=True, required=False)

    class Meta:
        model = InventoryItem
        fields = [
            'id', 'lpn', 'material', 'material_code', 'material_name', 
            'quantity', 'status', 'location_code', 'expiry_date', 
            'batch_supplier', 'password', 'reason', 'updated_at'
        ]
        read_only_fields = ['id', 'updated_at', 'lpn'] # LPN usually immutable after creation

    def validate(self, data):
        """
        Validación estricta de cambio de estado.
        """
        if self.instance: # Es una actualización
            new_status = data.get('status')
            old_status = self.instance.status
            
            # Regla: Solo se puede pasar a ACCEPTED si se tiene firma de QA_MANAGER
            if new_status == 'ACCEPTED' and old_status != 'ACCEPTED':
                user = self.context['request'].user
                password = data.get('password')
                reason = data.get('reason')

                # 1. Verificar Rol
                if user.role != 'QA_MANAGER':
                    raise serializers.ValidationError(
                        {"status": "Solo el Gerente de Calidad (QA_MANAGER) puede aprobar material."}
                    )

                # 2. Verificar Credenciales (Firma)
                if not password or not reason:
                    raise serializers.ValidationError(
                        {"detail": "Se requiere contraseña y motivo para firmar la liberación."}
                    )

                user_auth = authenticate(username=user.username, password=password)
                if not user_auth:
                    raise serializers.ValidationError(
                        {"password": "La contraseña de la firma es incorrecta."}
                    )
                
                # (Opcional) Aquí se podría crear el registro de ElectronicSignature explícitamente,
                # o dejar que el AuditLog capture el evento si está configurado.
                # Para cumplimiento estricto, crearemos el registro de firma.
                self.context['signature_data'] = {
                    'signer': user,
                    'reason': reason,
                    'meaning': 'RELEASE_MATERIAL'
                }

        return data

    def update(self, instance, validated_data):
        # Extraer datos de firma antes de actualizar
        password = validated_data.pop('password', None)
        reason = validated_data.pop('reason', None)
        
        instance = super().update(instance, validated_data)
        
        # Si hubo firma válida en validate(), registrarla
        signature_data = self.context.get('signature_data')
        if signature_data:
            from django.contrib.contenttypes.models import ContentType
            ElectronicSignature.objects.create(
                signer=signature_data['signer'],
                meaning=signature_data['meaning'],
                reason=signature_data['reason'],
                content_type=ContentType.objects.get_for_model(instance),
                object_id=instance.id,
                is_valid=True
            )
            
        return instance
