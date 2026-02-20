from django.db.models.signals import pre_save, post_save, post_delete
from django.dispatch import receiver
from django.forms.models import model_to_dict
from .models import BaseAuditModel, AuditLog
from .middleware import get_audit_context
import json
from django.core.serializers.json import DjangoJSONEncoder

@receiver(pre_save)
def capture_old_values(sender, instance, **kwargs):
    """Antes de guardar, captura los valores anteriores si es una actualización."""
    if not issubclass(sender, BaseAuditModel):
        return
    
    if instance.pk:
        try:
            old = sender.objects.get(pk=instance.pk)
            # Usar model_to_dict pero manejar relaciones manualmente si es necesario o excluirlas
            instance._old_values = model_to_dict(old)
        except sender.DoesNotExist:
            instance._old_values = None
    else:
        instance._old_values = None

@receiver(post_save)
def log_changes(sender, instance, created, **kwargs):
    """Después de guardar, registra la creación o los cambios campo por campo."""
    if not issubclass(sender, BaseAuditModel):
        return

    ctx = get_audit_context()
    user = ctx.get('user')
    username = user.username if user else 'SYSTEM'
    
    if created:
        AuditLog.objects.create(
            action='CREATE', 
            table_name=sender.__name__,
            record_id=str(instance.pk), 
            new_value=json.dumps(model_to_dict(instance), cls=DjangoJSONEncoder),
            user=user, 
            username=username,
            ip_address=ctx.get('ip'),
            user_agent=ctx.get('user_agent')
        )
    else:
        old = getattr(instance, '_old_values', {}) or {}
        new = model_to_dict(instance)
        
        # Detectar cambios de formato o cambios reales
        for field, new_val in new.items():
            old_val = old.get(field)
            if old_val != new_val: # Esta comparación ayuda
                AuditLog.objects.create(
                    action='UPDATE', 
                    table_name=sender.__name__,
                    record_id=str(instance.pk),
                    field_name=field,
                    old_value=str(old_val), 
                    new_value=str(new_val),
                    user=user,
                    username=username,
                    ip_address=ctx.get('ip'),
                    user_agent=ctx.get('user_agent')
                )

@receiver(post_delete)
def log_deletion(sender, instance, **kwargs):
    if not issubclass(sender, BaseAuditModel):
        return
        
    ctx = get_audit_context()
    user = ctx.get('user')
    
    AuditLog.objects.create(
        action='DELETE',
        table_name=sender.__name__,
        record_id=str(instance.pk),
        old_value=json.dumps(model_to_dict(instance), cls=DjangoJSONEncoder),
        user=user,
        username=user.username if user else 'SYSTEM',
        ip_address=ctx.get('ip'),
        user_agent=ctx.get('user_agent')
    )
