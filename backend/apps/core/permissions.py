from rest_framework import permissions

class IsSystemAdmin(permissions.BasePermission):
    """
    Permite acceso solo a usuarios con rol ADMIN.
    """
    def has_permission(self, request, view):
        return bool(
            request.user and 
            request.user.is_authenticated and 
            request.user.role == 'ADMIN'
        )

class IsQualityManager(permissions.BasePermission):
    """
    Permite acceso solo al QA Manager (ej. para liberar lotes).
    """
    def has_permission(self, request, view):
        return bool(
            request.user and 
            request.user.is_authenticated and 
            request.user.role == 'QA_MANAGER'
        )

class IsProductionManager(permissions.BasePermission):
    """
    Permite acceso solo al Gerente de Producción.
    """
    def has_permission(self, request, view):
        return bool(
            request.user and 
            request.user.is_authenticated and 
            request.user.role == 'PRODUCTION_MANAGER'
        )
