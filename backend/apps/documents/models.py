from django.db import models
from apps.core.models import ALCOAModel
from django.conf import settings
from apps.production.models import MasterFormula
from simple_history.models import HistoricalRecords

class SOPTraining(ALCOAModel):
    """
    Registro de Capacitación en Procedimientos Operativos Estándar (SOPs).
    Si un operario no está capacitado en la Fórmula/SOP, no puede ejecutarla.
    """
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name='trainings')
    
    # Puede estar vinculado a una Fórmula específica o un SOP genérico (string)
    formula = models.ForeignKey(MasterFormula, on_delete=models.PROTECT, null=True, blank=True, help_text="Fórmula para la cual habilita")
    sop_code = models.CharField(max_length=50, blank=True, help_text="Código del SOP si es genérico")
    
    completion_date = models.DateField()
    expiration_date = models.DateField(help_text="Fecha de vencimiento de la capacitación")
    
    is_valid = models.BooleanField(default=True)
    
    history = HistoricalRecords()

    def __str__(self):
        target = self.formula.code if self.formula else self.sop_code
        return f"{self.user.username} - {target} (Vence: {self.expiration_date})"
