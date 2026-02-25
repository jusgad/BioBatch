import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * Hook para cerrar sesión automáticamente tras un periodo de inactividad.
 * Cumple con FDA 21 CFR Part 11 (Auto-Logout).
 * 
 * @param timeoutMs Tiempo en milisegundos para considerar inactividad (default: 5 mins = 300000ms)
 * @param onIdle Callback opcional para ejecutar lógica de limpieza de estado (limpiar tokens, stores).
 */
export const useIdleTimeout = (timeoutMs: number = 300000, onIdle?: () => void) => {
    const timeoutRef = useRef<number | null>(null);
    const navigate = useNavigate();

    const resetTimeout = () => {
        if (timeoutRef.current) {
            window.clearTimeout(timeoutRef.current);
        }
        timeoutRef.current = window.setTimeout(() => {
            // Acción al expirar el tiempo
            if (onIdle) {
                onIdle();
            } else {
                // Comportamiento por defecto si no se pasa callback
                // En producción aquí se usaría el AuthContext o Redux para limpiar 
                // localStorage.removeItem('token');
                console.warn('Sesión expirada por inactividad. GxP CFR Part 11');
                navigate('/login');
            }
        }, timeoutMs);
    };

    useEffect(() => {
        // Eventos a escuchar
        const events = [
            'mousemove',
            'keydown',
            'wheel',
            'DOMMouseScroll',
            'mouseWheel',
            'mousedown',
            'touchstart',
            'touchmove',
            'MSPointerDown',
            'MSPointerMove',
            'visibilitychange'
        ];

        // Se usa thrhottling o delegación pasiva si preocupa rendimiento en la planta, 
        // pero para resetear el timer basta con este enfoque
        const handleEvent = () => resetTimeout();

        // Mapear listeners
        events.forEach((event) => {
            window.addEventListener(event, handleEvent, { passive: true });
        });

        // Iniciar timer
        resetTimeout();

        return () => {
            if (timeoutRef.current) {
                window.clearTimeout(timeoutRef.current);
            }
            events.forEach((event) => {
                window.removeEventListener(event, handleEvent);
            });
        };
    }, [navigate, onIdle, timeoutMs]);

    return resetTimeout;
};
