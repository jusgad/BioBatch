from django.utils import timezone
from django.core.exceptions import ValidationError
from apps.inventory.models import StockLevel
from apps.facilities.models import Equipment

class ProductionValidator:
    """
    Clase utilitaria para validaciones críticas de GxP en producción.
    """

    @staticmethod
    def validate_equipment_for_use(equipment: Equipment):
        """
        Verifica si el equipo está apto para su uso.
        Lanza ValidationError si no cumple.
        """
        if equipment.status != 'OPERATIONAL':
            raise ValidationError(f"El equipo {equipment.code} no está operativo. Estado: {equipment.get_status_display()}")
        
        if equipment.calibration_expiry and equipment.calibration_expiry < timezone.now().date():
             # En un sistema real, esto podría ser un bloqueo duro o una advertencia logueada.
             # Para GxP estricto, es un bloqueo.
             raise ValidationError(f"El equipo {equipment.code} tiene la calibración vencida ({equipment.calibration_expiry}).")

    @staticmethod
    def validate_material_stock(stock_id, required_quantity):
        """
        Verifica si el lote de material está disponible y aprobado.
        """
        try:
            stock = StockLevel.objects.get(id=stock_id)
        except StockLevel.DoesNotExist:
            raise ValidationError("El lote de material seleccionado no existe en inventario.")

        if stock.status != 'APPROVED':
            raise ValidationError(f"El material {stock.material.code} (Lote: {stock.batch_lot_supplier}) no está APROBADO. Estado actual: {stock.get_status_display()}")

        if stock.quantity_available < required_quantity:
            raise ValidationError(f"Stock insuficiente. Disponible: {stock.quantity_available}, Requerido: {required_quantity}")

        return stock

    @staticmethod
    def check_weighing_tolerance(target, actual, tolerance_percent):
        """
        Verifica si el peso está dentro de la tolerancia.
        Retorna (is_ok, deviation_percent)
        """
        if target == 0:
            return False, 0
        
        deviation = abs(actual - target)
        deviation_percent = (deviation / target) * 100
        
        is_ok = deviation_percent <= tolerance_percent
        return is_ok, deviation_percent
