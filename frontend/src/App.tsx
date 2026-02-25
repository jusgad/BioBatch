import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute';
import { useIdleTimeout } from './hooks/useIdleTimeout';

// Componentes Placeholder para los Módulos (En producción importarían los reales)
const Layout = () => <div className="p-4"><h1 className="text-xl font-bold mb-4">BioBatch v1.0</h1><Outlet /></div>;
const Home = () => <div>Bienvenido al Sistema GxP</div>;
const Login = () => <div>Pantalla de Login</div>;
const Unauthorized = () => <div className="text-red-600 font-bold">403 - Acceso Denegado</div>;

// Dashboards por Módulo
const AdminDashboard = () => <div>Panel de Administración (Usuarios)</div>;
const WmsDashboard = () => <div>WMS - Gestión de Inventarios</div>;
const MesDashboard = () => <div>MES - Ejecución de Manufactura (Pesaje/Producción)</div>;
const LimsDashboard = () => <div>LIMS - Control de Calidad y Muestras</div>;
const EqmsDashboard = () => <div>eQMS - Gestión Documental y Normativa</div>;

function App() {
    // Implementar auto-logout a los 5 minutos (300000ms) de inactividad
    useIdleTimeout(300000);

    return (
        <Routes>
            {/* Rutas Públicas */}
            <Route path="/login" element={<Login />} />
            <Route path="/unauthorized" element={<Unauthorized />} />

            {/* Rutas Protegidas Generales (Requieren autenticación) */}
            <Route element={<Layout />}>

                {/* Módulo ADMIN: Solo para Administradores */}
                {/* Regla: ÚNICAMENTE el rol ADMIN tiene permisos para gestión de usuarios */}
                <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
                    <Route path="/admin/users" element={<AdminDashboard />} />
                </Route>

                {/* Módulo WMS (Inventario): Operadores, Gerentes, Auditores */}
                <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'QA_MANAGER', 'PRODUCTION_MANAGER', 'OPERATOR', 'AUDITOR']} />}>
                    <Route path="/wms" element={<WmsDashboard />} />
                </Route>

                {/* Módulo MES (Producción): Operadores y Gerente de Producción */}
                <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'PRODUCTION_MANAGER', 'OPERATOR']} />}>
                    <Route path="/mes" element={<MesDashboard />} />
                </Route>

                {/* Módulo LIMS (Calidad): QA Manager y Técnicos (Simulado aqui QA/Admin) */}
                {/* Nota: Liberación de lotes requiere QA_MANAGER */}
                <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'QA_MANAGER', 'AUDITOR']} />}>
                    <Route path="/lims" element={<LimsDashboard />} />
                </Route>

                {/* Módulo eQMS (Documental): Acceso general para lectura, pero gestión restringida */}
                <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'QA_MANAGER', 'PRODUCTION_MANAGER', 'OPERATOR', 'AUDITOR']} />}>
                    <Route path="/eqms" element={<EqmsDashboard />} />
                </Route>

                {/* Ruta por Defecto */}
                <Route path="/" element={<Home />} />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
        </Routes>
    );
}

export default App;
