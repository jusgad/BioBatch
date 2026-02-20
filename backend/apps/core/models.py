from django.db import models
from django.conf import settings
from django.contrib.contenttypes.models import ContentType
from django.contrib.contenttypes.fields import GenericForeignKey
import uuid
import hashlib
import json

class ALCOAModel(models.Model):
    """
    Modelo base abstracto que implementa Soft Delete y Trazabilidad básica.
    Cumple con el principio de PERMANENCIA de datos (no borrar físicamente).
    """
    id = models.BigAutoField(primary_key=True)
    created_at = models.DateTimeField(auto_now_add=True, editable=False)
    updated_at = models.DateTimeField(auto_now=True)
    
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.PROTECT,
        related_name='%(class)s_created', 
        editable=False,
        null=True, blank=True
    )
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.PROTECT,
        related_name='%(class)s_updated', 
        null=True, blank=True
    )
    
    # Soft Delete: En lugar de borrar, marcamos como inactivo.
    is_active = models.BooleanField(default=True, help_text="Indica si el registro está activo (Soft Delete)")

    class Meta:
        abstract = True

    def delete(self, *args, **kwargs):
        """
        Sobrescribe el método delete para evitar borrado físico.
        """
        self.is_active = False
        self.save(update_fields=['is_active', 'updated_at'])

class AuditLog(models.Model):
    """
    Registro inmutable de auditoría (Audit Trail) Centralizado.
    Captura eventos críticos del sistema.
    """
    ACTION_CHOICES = (
        ('CREATE', 'Creación'),
        ('UPDATE', 'Modificación'),
        ('DELETE', 'Borrado Lógico'), # Soft delete
        ('LOGIN', 'Inicio Sesión'),
        ('SIGN', 'Firma Electrónica'),
        ('RELEASE', 'Liberación de Lote'),
    )

    id = models.BigAutoField(primary_key=True)
    event_id = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    action = models.CharField(max_length=20, choices=ACTION_CHOICES)
    
    # Objeto auditado
    table_name = models.CharField(max_length=100)
    record_id = models.CharField(max_length=50, null=True, blank=True)
    
    # Detalles (Old/New values para trazabilidad granular)
    details = models.JSONField(null=True, blank=True)
    reason = models.TextField(null=True, blank=True, help_text="Razón del cambio (ALCOA+)")
    
    # Actor
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, null=True)
    username = models.CharField(max_length=150) # Snapshot
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    
    timestamp = models.DateTimeField(auto_now_add=True, editable=False)
    
    # Integridad criptográfica (Simple check)
    checksum = models.CharField(max_length=64, editable=False)

    class Meta:
        ordering = ['-timestamp']

    def save(self, *args, **kwargs):
        if self.pk:
            # Los logs no se editan
            return 
        # Calcular checksum simple
        data = f"{self.event_id}{self.action}{self.table_name}{self.timestamp}{self.username}"
        self.checksum = hashlib.sha256(data.encode('utf-8')).hexdigest()
        super().save(*args, **kwargs)

class ElectronicSignature(models.Model):
    """
    Firma Electrónica simple (Usuario + Password check previo + Motivo).
    """
    signature_id = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    signer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)
    meaning = models.CharField(max_length=50, help_text="Significado: APROBADO, REVISADO, ETC")
    reason = models.TextField()
    
    content_type = models.ForeignKey(ContentType, on_delete=models.PROTECT)
    object_id = models.PositiveIntegerField()
    content_object = GenericForeignKey('content_type', 'object_id')
    
    signed_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"Signed by {self.signer} at {self.signed_at}"
