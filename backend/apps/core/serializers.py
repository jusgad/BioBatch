from rest_framework import serializers
from .models import AuditLog, ElectronicSignature
from django.contrib.auth import get_user_model

User = get_user_model()

class UserMinimalSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email']

class AuditLogSerializer(serializers.ModelSerializer):
    user_details = UserMinimalSerializer(source='user', read_only=True)

    class Meta:
        model = AuditLog
        fields = '__all__'
        read_only_fields = fields # Los logs de auditoría son inmutables vía API

class ElectronicSignatureSerializer(serializers.ModelSerializer):
    signer_details = UserMinimalSerializer(source='signer', read_only=True)
    
    class Meta:
        model = ElectronicSignature
        fields = '__all__'
        read_only_fields = ['signature_id', 'signer', 'signer_role', 'signed_at', 'ip_address', 'checksum', 'is_valid']

    def create(self, validated_data):
        # Logic to be handled in ViewSet or Service to verify password and create signature
        return super().create(validated_data)
