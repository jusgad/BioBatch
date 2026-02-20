from django.db import models
from apps.core.models import ALCOAModel, ElectronicSignature
from apps.production.models import ProductionOrder
from django.conf import settings

class BatchRelease(ALCOAModel):
    """
    Registro de Liberación de Lote (Batch Release Record).
    Documenta la decisión final de calidad sobre un lote.
    """
    production_order = models.OneToOneField(ProductionOrder, on_delete=models.PROTECT, related_name='quality_release')
    
    is_approved = models.BooleanField(default=False, help_text="True=Liberado, False=Rechazado")
    
    comments = models.TextField(help_text="Justificación de la decisión")
    
    released_at = models.DateTimeField(auto_now_add=True)
    released_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name='batch_releases')
    
    # Enlace fuerte a la firma electrónica
    signature = models.OneToOneField(ElectronicSignature, on_delete=models.PROTECT, related_name='batch_release_event')

    def __str__(self):
        status = "APROBADO" if self.is_approved else "RECHAZADO"
        return f"{self.production_order.order_number} - {status}"
