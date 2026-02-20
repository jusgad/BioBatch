from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import ReceptionLine, StockLevel

@receiver(post_save, sender=ReceptionLine)
def update_stock_from_reception(sender, instance, created, **kwargs):
    """
    Cuando se crea o actualiza una ReceptionLine, se actualiza el StockLevel correspondiente (por LPN).
    """
    if not instance.lpn:
        return

    # Buscar o crear StockLevel
    stock, created_stock = StockLevel.objects.get_or_create(
        lpn=instance.lpn,
        defaults={
            'material': instance.material,
            'batch_lot_supplier': instance.batch_lot_supplier,
            'location': instance.location,
            'quantity_available': instance.quantity_received,
            'expiry_date': instance.expiry_date,
            'status': instance.status
        }
    )

    if not created_stock:
        # Si ya existe, actualizamos valores críticos
        stock.location = instance.location
        stock.quantity_available = instance.quantity_received # Asumimos que ReceptionLine es la fuente de verdad inicial
        stock.status = instance.status
        stock.save()
