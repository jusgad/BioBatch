# Estrategia de Backend - BioBatch

## 1. Estrategia de Modelos (Audit Trail & Soft Delete)

Implementación de un `BaseModel` abstracto que garantiza el cumplimiento de ALCOA+ mediante Soft Delete y un Audit Trail inmutable.

```python
# apps/core/models.py
from django.db import models
from django.contrib.auth import get_user_model
from django.utils import timezone
import json

User = get_user_model()

class AuditLog(models.Model):
    """
    Audit Trail Inmutable (ALCOA+).
    Registra quién, cuándo, qué y por qué cambió un registro.
    """
    ACTION_CHOICES = [
        ('CREATE', 'Create'),
        ('UPDATE', 'Update'),
        ('DELETE', 'Soft Delete'),
    ]

    model_name = models.CharField(max_length=100)
    object_id = models.CharField(max_length=50)
    action = models.CharField(max_length=20, choices=ACTION_CHOICES)
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)
    previous_values = models.JSONField(null=True, blank=True)
    new_values = models.JSONField(null=True, blank=True)
    reason = models.TextField(blank=True, null=True, help_text="Razón del cambio (GxP)")

    def __str__(self):
        return f"{self.model_name} - {self.action} by {self.user} at {self.timestamp}"

class BaseModel(models.Model):
    """
    Modelo base abstracto con Soft Delete y registro automático de auditoría.
    """
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    created_by = models.ForeignKey(User, related_name="created_%(class)s_set", on_delete=models.PROTECT, null=True)
    updated_by = models.ForeignKey(User, related_name="updated_%(class)s_set", on_delete=models.PROTECT, null=True)

    class Meta:
        abstract = True

    def save(self, *args, **kwargs):
        user = kwargs.pop('user', None) # Pasar usuario explícitamente si no está en request
        reason = kwargs.pop('reason', None)
        is_new = self.pk is None
        
        old_instance = None
        if not is_new:
            old_instance = self.__class__.objects.get(pk=self.pk)

        # 1. Guardar registro
        super().save(*args, **kwargs)

        # 2. Generar Audit Log
        self._create_audit_log(user, is_new, old_instance, reason)

    def delete(self, *args, **kwargs):
        """Soft Delete inmutable"""
        user = kwargs.pop('user', None)
        reason = kwargs.pop('reason', "Soft Delete")
        
        self.is_active = False
        self.save(user=user, reason=reason)

    def _create_audit_log(self, user, is_new, old_instance, reason):
        action = 'CREATE' if is_new else 'UPDATE'
        if not self.is_active and old_instance and old_instance.is_active:
             action = 'DELETE'

        new_values = {}
        previous_values = {}
        
        # Serializar campos simples para el log
        for field in self._meta.fields:
            field_name = field.name
            current_value = str(getattr(self, field_name))
            new_values[field_name] = current_value
            
            if old_instance:
                prev_value = str(getattr(old_instance, field_name))
                previous_values[field_name] = prev_value

        AuditLog.objects.create(
            model_name=self.__class__.__name__,
            object_id=str(self.pk),
            action=action,
            user=user,
            previous_values=previous_values if not is_new else None,
            new_values=new_values,
            reason=reason
        )

# Ejemplo de implementación: MATERIAL
class Material(BaseModel):
    STATUS_CHOICES = [
        ('QUARANTINE', 'Cuarentena'),
        ('RELEASED', 'Aprobado'),
        ('REJECTED', 'Rechazado'),
    ]
    
    code = models.CharField(max_length=50, unique=True)
    name = models.CharField(max_length=200)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='QUARANTINE')
    
    def __str__(self):
        return f"{self.code} - {self.name} ({self.status})"
```

## 2. Lógica de Bloqueo (Business Logic)

Ejemplo de Servicios y Validadores para impedir el uso de materiales en Cuarentena o Equipos vencidos.

```python
# apps/production/services.py
from django.core.exceptions import ValidationError
from django.utils import timezone
from apps.inventory.models import Batch
from apps.maintenance.models import Equipment

class ProductionValidator:
    
    @staticmethod
    def validate_material_usage(batch_id):
        """
        Valida si un lote de material puede ser usado en producción.
        Regla: No permitir si está en CUARENTENA, RECHAZADO o VENCIDO.
        """
        try:
            batch = Batch.objects.get(id=batch_id)
        except Batch.DoesNotExist:
            raise ValidationError(f"El lote {batch_id} no existe.")

        # Bloqueo por Estado de Calidad
        if batch.quality_status != 'RELEASED':
            raise ValidationError(
                f"BLOQUEO GxP: El lote {batch.batch_number} está en estado {batch.quality_status}. "
                "Solo materiales APROBADOS pueden usarse."
            )

        # Bloqueo por Fecha de Vencimiento
        if batch.expiry_date < timezone.now().date():
             raise ValidationError(
                f"BLOQUEO GxP: El lote {batch.batch_number} ha expirado el {batch.expiry_date}."
            )

        return True

    @staticmethod
    def validate_equipment_usage(equipment_id):
        """
        Valida si un equipo puede ser usado.
        Regla: No permitir si la calibración está vencida.
        """
        try:
            equipment = Equipment.objects.get(id=equipment_id)
        except Equipment.DoesNotExist:
            raise ValidationError("Equipo no encontrado.")

        if equipment.status != 'ACTIVE':
             raise ValidationError(f"El equipo {equipment.code} no está ACTIVO (Estado: {equipment.status}).")

        if equipment.next_calibration_due < timezone.now().date():
            raise ValidationError(
                f"BLOQUEO MANTENIMIENTO: El equipo {equipment.code} tiene la calibración vencida desde {equipment.next_calibration_due}. "
                "Debe recalibrarse antes de su uso."
            )
        
        return True

# apps/production/serializers.py
from rest_framework import serializers
from .models import WeighingRecord

class WeighingRecordSerializer(serializers.ModelSerializer):
    class Meta:
        model = WeighingRecord
        fields = '__all__'

    def validate(self, data):
        # Validar Lote de Material
        ProductionValidator.validate_material_usage(data['material_batch'].id)
        
        # Validar Balanza/Equipo
        ProductionValidator.validate_equipment_usage(data['equipment'].id)
        
        # Validar Tolerancia de Peso (±X%)
        master_item = data['production_batch'].production_order.master_formula.items.get(
            material=data['material_batch'].material
        )
        
        target = master_item.quantity
        tolerance = master_item.tolerance_percent  # e.g., 0.05
        min_allowed = target * (1 - tolerance)
        max_allowed = target * (1 + tolerance)
        
        if not (min_allowed <= data['actual_weight'] <= max_allowed):
             raise serializers.ValidationError(
                f"Pesaje fuera de tolerancia ({tolerance*100}%). "
                f"Rango permitido: {min_allowed} - {max_allowed}. Valor reportado: {data['actual_weight']}"
            )

        return data
```
