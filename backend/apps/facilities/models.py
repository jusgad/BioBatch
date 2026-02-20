from django.db import models
from apps.core.models import ALCOAModel
from simple_history.models import HistoricalRecords

class Equipment(ALCOAModel):
    """
    Equipos e Instrumentos (Balanzas, Reactores, etc.)
    Gestión de Calibración y Mantenimiento.
    """
    name = models.CharField(max_length=100)
    serial_number = models.CharField(max_length=50, unique=True)
    model = models.CharField(max_length=50, blank=True)
    location = models.CharField(max_length=50, blank=True)
    
    # Control de Calibración
    last_calibration_date = models.DateField(null=True, blank=True)
    calibration_due_date = models.DateField(help_text="Fecha de vencimiento de la calibración")
    
    is_active_equipment = models.BooleanField(default=True)
    
    history = HistoricalRecords()

    def __str__(self):
        return f"{self.name} ({self.serial_number})"
