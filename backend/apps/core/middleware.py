import threading

_thread_local = threading.local()

class AuditContextMiddleware:
    """Captura user, IP y user_agent en cada request para uso en Signals."""
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        _thread_local.user = request.user if request.user.is_authenticated else None
        _thread_local.ip = self._get_client_ip(request)
        _thread_local.user_agent = request.META.get('HTTP_USER_AGENT', '')[:500]
        return self.get_response(request)

    @staticmethod
    def _get_client_ip(request):
        x_forwarded = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded:
            ip = x_forwarded.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip

    return {
        'user': getattr(_thread_local, 'user', None),
        'ip': getattr(_thread_local, 'ip', '0.0.0.0'),
        'user_agent': getattr(_thread_local, 'user_agent', ''),
    }

class AuditLogMiddleware:
    """
    Middleware que intercepta solicitudes de modificación de datos (POST, PUT, PATCH, DELETE)
    y registra un Audit Log si la operación fue exitosa (2xx).
    """
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        # 1. Procesar la solicitud
        response = self.get_response(request)

        # 2. Verificar si se requiere auditoría
        if request.method in ['POST', 'PUT', 'PATCH', 'DELETE']:
            # Solo auditar si la respuesta fue exitosa
            if 200 <= response.status_code < 300:
                self._log_action(request, response)

        return response

    def _log_action(self, request, response):
        from apps.core.models import AuditLog
        import json

        user = request.user if request.user.is_authenticated else None
        ip = AuditContextMiddleware._get_client_ip(request)
        
        # Determinar acción
        action_map = {
            'POST': 'CREATE',
            'PUT': 'UPDATE',
            'PATCH': 'UPDATE',
            'DELETE': 'DELETE'
        }
        action = action_map.get(request.method, 'ACCESS')

        # Intentar obtener datos del body (si es JSON)
        new_value = ""
        try:
            if request.body:
                 new_value = request.body.decode('utf-8')
        except:
            pass

        # Crear log (Simplificado, idealmente se extrae ID del objeto de la respuesta o URL)
        # Nota: Para un audit trail detallado campo por campo, se prefieren Signals.
        # Este middleware sirve como "Log de Actividad HTTP".
        
        try:
            AuditLog.objects.create(
                action=action,
                table_name=request.path, # Usamos el path como referencia
                record_id=None, # Difícil de obtener genéricamente sin inspeccionar response data
                user=user,
                username=user.username if user else "Anonymous",
                ip_address=ip,
                user_agent=request.META.get('HTTP_USER_AGENT', '')[:500],
                new_value=new_value[:2000] # Truncar si es muy largo
            )
        except Exception as e:
            # Fallback silencioso para no romper la respuesta, pero loguear error en consola
            print(f"Error creating audit log: {e}")
