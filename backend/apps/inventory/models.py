from django.db import models
from apps.core.models import ALCOAModel
from simple_history.models import HistoricalRecords
from django.utils.translation import gettext_lazy as _

class Supplier(ALCOAModel):
    code = models.CharField(max_length=20, unique=True)
    name = models.CharField(max_length=100)
    tax_id = models.CharField(max_length=20, blank=True)
    status = models.CharField(max_length=20, default='ACTIVE', choices=(('ACTIVE', 'Activo'), ('BLOCKED', 'Bloqueado')))
    
    history = HistoricalRecords()

    def __str__(self):
        return f"{self.code} - {self.name}"

class Material(ALCOAModel):
    CATEGORIES = (
        ('RAW_MATERIAL', 'Materia Prima'),
        ('PACKAGING', 'Material de Empaque'),
        ('BULK', 'Granel'),
        ('FINISHED_PRODUCT', 'Producto Terminado'),
    )
    UNITS = (('KG', 'Kilogramo'), ('L', 'Litro'), ('PCS', 'Piezas'), ('G', 'Gramo'))
    
    code = models.CharField(max_length=20, unique=True)
    name = models.CharField(max_length=150)
    category = models.CharField(max_length=20, choices=CATEGORIES)
    unit_of_measure = models.CharField(max_length=10, choices=UNITS)
    is_active_material = models.BooleanField(default=True) # Rename to avoid conflict with ALCOAModel.is_active if needed, but ALCOAModel has is_active. Let's use is_active from ALCOAModel.
    
    history = HistoricalRecords()

    def __str__(self):
        return f"{self.code} - {self.name}"

class InventoryItem(ALCOAModel):
    """
    Representa una unidad física de inventario (LPN - License Plate Number).
    Puede ser un palet, un tambor, una caja, etc.
    """
    STATUS_CHOICES = (
        ('QUARANTINE', 'Cuarentena'),
        ('ACCEPTED', 'Aprobado'),
        ('REJECTED', 'Rechazado'),
    )

    lpn = models.CharField(max_length=50, unique=True, help_text="Identificador único (Código de Barras/QR)")
    material = models.ForeignKey(Material, on_delete=models.PROTECT, related_name='inventory_items')
    quantity = models.DecimalField(max_digits=12, decimal_places=4)
    
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='QUARANTINE')
    location_code = models.CharField(max_length=20, blank=True, help_text="Ubicación en almacén")
    
    expiry_date = models.DateField(null=True, blank=True)
    batch_supplier = models.CharField(max_length=50, blank=True, help_text="Lote del proveedor")

    history = HistoricalRecords()

    def __str__(self):
        return f"{self.lpn} ({self.material.code})"
