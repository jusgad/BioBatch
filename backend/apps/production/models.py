from django.db import models
from apps.core.models import ALCOAModel
from apps.inventory.models import Material, InventoryItem
from simple_history.models import HistoricalRecords
from django.utils.translation import gettext_lazy as _

class MasterFormula(ALCOAModel):
    """
    Receta Maestra (Master Formula Record).
    Define los ingredientes y parámetros crÍticos (CPPs).
    """
    code = models.CharField(max_length=20, unique=True)
    product_name = models.CharField(max_length=150)
    version = models.PositiveIntegerField(default=1)
    description = models.TextField(blank=True)
    
    base_batch_size = models.DecimalField(max_digits=12, decimal_places=4, help_text="Tamaño de lote base (ej. 100kg)")
    unit = models.CharField(max_length=10, default='KG')
    
    is_approved = models.BooleanField(default=False)
    
    history = HistoricalRecords()

    def __str__(self):
        return f"{self.product_name} v{self.version} ({self.code})"

class FormulaIngredient(ALCOAModel):
    formula = models.ForeignKey(MasterFormula, on_delete=models.CASCADE, related_name='ingredients')
    material = models.ForeignKey(Material, on_delete=models.PROTECT)
    
    target_amount = models.DecimalField(max_digits=12, decimal_places=4)
    tolerance_percent = models.DecimalField(max_digits=5, decimal_places=2, default=1.0, help_text="Margen de error permitido (%)")
    
    step_number = models.PositiveIntegerField()
    instructions = models.TextField(blank=True)

    def __str__(self):
        return f"{self.material.name} ({self.target_amount} +/- {self.tolerance_percent}%)"

class ProductionOrder(ALCOAModel):
    """
    Orden de Producción (Batch Production Record).
    Instancia de una Fórmula para ejecutar un lote específico.
    """
    STATUS_CHOICES = (
        ('PLANNED', 'Planificada'),
        ('IN_PROGRESS', 'En Proceso'),
        ('COMPLETED', 'Completada'),
        ('RELEASED', 'Liberada'),
        ('CANCELLED', 'Cancelada'),
    )

    order_number = models.CharField(max_length=50, unique=True, help_text="Número de Lote (Batch Number)")
    formula = models.ForeignKey(MasterFormula, on_delete=models.PROTECT)
    
    target_quantity = models.DecimalField(max_digits=12, decimal_places=4)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PLANNED')
    
    start_time = models.DateTimeField(null=True, blank=True)
    end_time = models.DateTimeField(null=True, blank=True)
    
    history = HistoricalRecords()

    def __str__(self):
        return f"{self.order_number} - {self.formula.product_name}"

class BatchManufacturingRecord(ALCOAModel):
    """
    eBMR - Registro de Ejecución (Pesajes y pasos).
    Cada registro aquí es un paso validado y guardado.
    """
    production_order = models.ForeignKey(ProductionOrder, on_delete=models.PROTECT, related_name='bmr_records')
    ingredient = models.ForeignKey(FormulaIngredient, on_delete=models.PROTECT, null=True, blank=True)
    
    # Material usado (Lote real consumido)
    consumed_item = models.ForeignKey(InventoryItem, on_delete=models.PROTECT, null=True, blank=True, help_text="LPN físico pesado")
    
    target_weight = models.DecimalField(max_digits=12, decimal_places=4)
    actual_weight = models.DecimalField(max_digits=12, decimal_places=4)
    
    weighed_by = models.ForeignKey('accounts.CustomUser', on_delete=models.PROTECT, related_name='weighed_records')
    weighed_at = models.DateTimeField(auto_now_add=True)
    
    is_verified = models.BooleanField(default=False, help_text="¿Estuvo dentro de tolerancia?")
    
    history = HistoricalRecords()

    def __str__(self):
        return f"{self.production_order.order_number} - {self.ingredient.material.name}: {self.actual_weight}"
