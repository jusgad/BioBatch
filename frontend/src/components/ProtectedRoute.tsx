import { Navigate, Outlet, useLocation } from 'react-router-dom';

// Propiedades que recibe el componente
interface ProtectedRouteProps {
    allowedRoles: string[];
}

// Interfaz para el objeto de usuario (Mock o real)
interface User {
    username: string;
    role: 'ADMIN' | 'QA_MANAGER' | 'PRODUCTION_MANAGER' | 'OPERATOR' | 'AUDITOR';
}

// Hook simulado de autenticación. 
// Notas: En producción esto vendría de un Contexto o Store real (Zustand/Redux).
const useAuth = () => {
    // TODO: Reemplazar con lógica real de autenticación
    const user = {
        username: 'admin_user',
        role: 'ADMIN' // CAMBIAR ESTO PARA PROBAR DISTINTOS ROLES
    } as User | null;

    return { user };
};

export const ProtectedRoute = ({ allowedRoles }: ProtectedRouteProps) => {
    const { user } = useAuth();
    const location = useLocation();

    // 1. Si no hay usuario logueado, redirigir a Login
    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // 2. Si el usuario no tiene el rol permitido, redirigir a Unauthorized
    if (!allowedRoles.includes(user.role)) {
        return <Navigate to="/unauthorized" replace />;
    }

    // 3. Si todo ok, renderizar el contenido (Outlet o hijos)
    return <Outlet />;
};
