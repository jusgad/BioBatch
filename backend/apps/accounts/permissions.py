from rest_framework import permissions

class IsSystemAdmin(permissions.BasePermission):
    """
    Sólo permite acceso a usuarios con rol ADMIN.
    """
    def has_permission(self, request, view):
        return (
            request.user and 
            request.user.is_authenticated and 
            request.user.role == 'ADMIN'
        )

class IsQualityManager(permissions.BasePermission):
    """
    Sólo permite acceso a usuarios con rol QUIMICO o ADMIN.
    """
    def has_permission(self, request, view):
        return (
            request.user and 
            request.user.is_authenticated and 
            request.user.role in ['QUIMICO', 'ADMIN']
        )

class IsBodega(permissions.BasePermission):
    """
    Sólo permite acceso a usuarios con rol BODEGA, QUIMICO o ADMIN.
    """
    def has_permission(self, request, view):
        return (
            request.user and 
            request.user.is_authenticated and 
            request.user.role in ['BODEGA', 'QUIMICO', 'ADMIN']
        )

class BodegaCannotEditQuimicoData(permissions.BasePermission):
    """
    Garantiza que un usuario con rol BODEGA reciba un 403 Forbidden 
    si intenta modificar (PUT/PATCH/DELETE) un registro creado, 
    firmado o perteneciente al dominio del QUIMICO.
    """
    def has_object_permission(self, request, view, obj):
        if request.user and request.user.role == 'BODEGA':
            if request.method in ['PUT', 'PATCH', 'DELETE']:
                # Aquí definimos la regla de dominio de Químico
                owner = None
                if hasattr(obj, 'created_by'):
                    owner = obj.created_by
                elif hasattr(obj, 'released_by'): # Para objetos de calidad
                    owner = obj.released_by
                elif hasattr(obj, 'owner'):
                    owner = obj.owner

                if owner and hasattr(owner, 'role') and owner.role == 'QUIMICO':
                    return False # 403 Forbidden
        return True
