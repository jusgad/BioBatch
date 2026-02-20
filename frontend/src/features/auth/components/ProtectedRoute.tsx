import { Navigate, Outlet } from 'react-router-dom';
import { UserRole } from '../types';

interface ProtectedRouteProps {
    isAllowed: boolean;
    redirectPath?: string;
    children?: React.ReactNode;
}

export const ProtectedRoute = ({
    isAllowed,
    redirectPath = '/unauthorized',
    children,
}: ProtectedRouteProps) => {
    if (!isAllowed) {
        return <Navigate to={redirectPath} replace />;
    }

    return children ? <>{children}</> : <Outlet />;
};
