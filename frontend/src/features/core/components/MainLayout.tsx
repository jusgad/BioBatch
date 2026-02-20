import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { cn } from '@/lib/utils';
import {
    Menu,
    Package,
    Factory,
    FlaskConical,
    FileText,
    LogOut,
    User,
    Settings
} from 'lucide-react';

export const MainLayout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    import { User, UserRole } from '@/features/auth/types';

    // Mock User Data - En producción vendría de un Context/Store
    // TODO: Reemplazar con AuthContext
    const user: User = {
        id: 1,
        username: "op_prod",
        name: "Operario Producción",
        role: "OPERATOR", // Cambiar a 'ADMIN' o 'QA_MANAGER' para probar
    };

    const allNavItems = [
        {
            to: "/inventory",
            label: "Inventario (WMS)",
            icon: Package,
            allowedRoles: ['ADMIN', 'QA_MANAGER', 'PRODUCTION_MANAGER', 'OPERATOR'] as UserRole[]
        },
        {
            to: "/production",
            label: "Producción (MES)",
            icon: Factory,
            allowedRoles: ['ADMIN', 'PRODUCTION_MANAGER', 'OPERATOR'] as UserRole[]
        },
        {
            to: "/quality",
            label: "Calidad (LIMS)",
            icon: FlaskConical,
            allowedRoles: ['ADMIN', 'QA_MANAGER', 'AUDITOR'] as UserRole[]
        },
        {
            to: "/documents",
            label: "Documentos (DMS)",
            icon: FileText,
            allowedRoles: ['ADMIN', 'QA_MANAGER', 'PRODUCTION_MANAGER', 'OPERATOR', 'AUDITOR'] as UserRole[]
        },
        {
            to: "/users",
            label: "Usuarios (Admin)",
            icon: Settings,
            allowedRoles: ['ADMIN'] as UserRole[]
        }
    ];

    const navItems = allNavItems.filter(item => item.allowedRoles.includes(user.role));

    return (
        <div className="flex h-screen bg-neutral-100 overflow-hidden">
            {/* Sidebar */}
            <aside
                className={cn(
                    "bg-slate-900 text-white flex flex-col transition-all duration-300 shadow-2xl z-20",
                    isSidebarOpen ? "w-72" : "w-20"
                )}
            >
                <div className="h-16 flex items-center px-4 bg-slate-950 border-b border-slate-800">
                    <div className="flex items-center gap-3">
                        <div className="bg-blue-600 p-2 rounded-lg">
                            <FlaskConical className="h-6 w-6 text-white" />
                        </div>
                        {isSidebarOpen && (
                            <span className="font-bold text-xl tracking-tight text-white">
                                BioBatch <span className="text-xs text-blue-400 font-normal">v1.0</span>
                            </span>
                        )}
                    </div>
                </div>

                <nav className="flex-1 py-6 px-3 space-y-2">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            className={({ isActive }) => cn(
                                "flex items-center gap-3 px-3 py-3 rounded-md transition-colors duration-200 group",
                                isActive
                                    ? "bg-blue-700 text-white shadow-md"
                                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                            )}
                        >
                            <item.icon className={cn("h-6 w-6 shrink-0", !isSidebarOpen && "mx-auto")} />
                            {isSidebarOpen && <span className="font-medium text-sm">{item.label}</span>}

                            {/* Tooltip para modo colapsado */}
                            {!isSidebarOpen && (
                                <div className="absolute left-20 bg-slate-800 text-white px-2 py-1 rounded text-xs opacity-0 group-hover:opacity-100 transition-opacity z-50 whitespace-nowrap pointer-events-none">
                                    {item.label}
                                </div>
                            )}
                        </NavLink>
                    ))}
                </nav>

                <div className="p-4 border-t border-slate-800 bg-slate-950">
                    <button className="flex items-center gap-3 text-slate-400 hover:text-white w-full transition-colors">
                        <LogOut className={cn("h-5 w-5", !isSidebarOpen && "mx-auto")} />
                        {isSidebarOpen && <span>Cerrar Sesión</span>}
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col h-full overflow-hidden relative">
                {/* Header */}
                <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shadow-sm z-10">
                    <button
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        className="p-2 hover:bg-slate-100 rounded-md text-slate-600 transition-colors"
                    >
                        <Menu className="h-6 w-6" />
                    </button>

                    <div className="flex items-center gap-6">
                        <div className="flex flex-col items-end hidden md:flex">
                            <span className="text-sm font-semibold text-slate-800">{user.name}</span>
                            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                                {user.role}
                            </span>
                        </div>
                        <div className="h-10 w-10 bg-slate-200 rounded-full flex items-center justify-center border-2 border-slate-300">
                            <User className="h-6 w-6 text-slate-500" />
                        </div>
                    </div>
                </header>

                {/* Content Viewport */}
                <main className="flex-1 overflow-auto bg-slate-50 p-6 relative">
                    <div className="max-w-7xl mx-auto h-full">
                        <div className="bg-white rounded-lg border border-slate-200 shadow-sm min-h-full p-6">
                            <Outlet />
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};
