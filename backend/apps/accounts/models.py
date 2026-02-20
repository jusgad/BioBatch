from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils.translation import gettext_lazy as _
from apps.core.models import ALCOAModel

class CustomUser(AbstractUser, ALCOAModel):
    """
    Usuario del sistema con Roles GxP estrictos.
    Hereda de ALCOAModel para tener audit fields y soft delete (is_active).
    Nota: AbstractUser ya tiene is_active, pero ALCOAModel lo refuerza/sobreescribe logica.
    Django usa is_active para login, asi que es compatible.
    """
    class Roles(models.TextChoices):
        ADMIN = 'ADMIN', _('Administrador del Sistema')
        QA_MANAGER = 'QA_MANAGER', _('Gerente de Calidad')
        PRODUCTION_MANAGER = 'PRODUCTION_MANAGER', _('Gerente de Producción')
        OPERATOR = 'OPERATOR', _('Operario')
        AUDITOR = 'AUDITOR', _('Auditor')

    role = models.CharField(
        max_length=20, 
        choices=Roles.choices, 
        default=Roles.OPERATOR,
        help_text=_("Rol funcional para Segregación de Funciones (SoD)")
    )
    
    # Campo obligatorio para firmas (aunque Django ya tiene password, esto es explicito para la regla)
    requires_reauthentication = models.BooleanField(default=True, help_text="Requiere password para firmas críticas")

    class Meta:
        verbose_name = _('user')
        verbose_name_plural = _('users')

    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"
