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
    Sólo permite acceso a usuarios con rol QA_MANAGER o ADMIN.
    """
    def has_permission(self, request, view):
        return (
            request.user and 
            request.user.is_authenticated and 
            request.user.role in ['QA_MANAGER', 'ADMIN']
        )

class IsProductionManager(permissions.BasePermission):
    """
    Sólo permite acceso a usuarios con rol PRODUCTION_MANAGER o ADMIN.
    """
    def has_permission(self, request, view):
        return (
            request.user and 
            request.user.is_authenticated and 
            request.user.role in ['PRODUCTION_MANAGER', 'ADMIN']
        )

class IsOperator(permissions.BasePermission):
    """
    Permite acceso a OPERATOR, PRODUCTION_MANAGER y ADMIN.
    """
    def has_permission(self, request, view):
        return (
            request.user and 
            request.user.is_authenticated and 
            request.user.role in ['OPERATOR', 'PRODUCTION_MANAGER', 'ADMIN']
        )
