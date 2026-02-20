from django.db import models
from apps.core.models import BaseAuditModel

class Complaint(BaseAuditModel):
    """
    Gestión de Reclamos y Cosmetovigilancia.
    """
    ticket_number = models.CharField(max_length=50, unique=True)
    customer_name = models.CharField(max_length=100, blank=True)
    product_batch = models.CharField(max_length=50, blank=True)
    
    issue_type = models.CharField(max_length=50, 
        choices=(('QUALITY', 'Calidad'), ('ADVERSE_EVENT', 'Evento Adverso'), ('OTHER', 'Otro')))
    description = models.TextField()
    
    severity = models.CharField(max_length=20, choices=(('LOW', 'Baja'), ('MEDIUM', 'Media'), ('HIGH', 'Alta')))
    status = models.CharField(max_length=20, default='OPEN',
        choices=(('OPEN', 'Abierto'), ('INVESTIGATING', 'Investigando'), ('CLOSED', 'Cerrado')))
    
    investigation_report = models.TextField(blank=True)
    
    def __str__(self):
        return self.ticket_number

class WasteLog(BaseAuditModel):
    """
    Registro de disposición de residuos.
    """
    material_name = models.CharField(max_length=100)
    quantity = models.DecimalField(max_digits=12, decimal_places=4)
    unit = models.CharField(max_length=10)
    disposal_method = models.CharField(max_length=50)
    disposal_date = models.DateField()
    certificate_ref = models.CharField(max_length=100, blank=True)

    def __str__(self):
        return f"{self.material_name} - {self.disposal_date}"
