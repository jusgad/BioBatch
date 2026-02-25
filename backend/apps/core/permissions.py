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
    Permite acceso solo al rol Químico / Calidad (ej. para liberar lotes).
    """
    def has_permission(self, request, view):
        return bool(
            request.user and 
            request.user.is_authenticated and 
            request.user.role == 'QUIMICO'
        )

class IsBodega(permissions.BasePermission):
    """
    Permite acceso solo al personal de Bodega / Almacén.
    """
    def has_permission(self, request, view):
        return bool(
            request.user and 
            request.user.is_authenticated and 
            request.user.role == 'BODEGA'
        )
