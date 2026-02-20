import { AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Unauthorized = () => {
    return (
        <div className="flex flex-col items-center justify-center h-screen bg-neutral-100 p-4">
            <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full text-center border border-red-100">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <AlertTriangle className="h-8 w-8 text-red-600" />
                </div>
                <h1 className="text-2xl font-bold text-slate-800 mb-2">Acceso Denegado</h1>
                <p className="text-slate-500 mb-6">
                    No tiene los permisos necesarios (Rol GxP) para acceder a este recurso.
                    Este intento ha sido registrado en el Audit Trail.
                </p>
                <Link
                    to="/"
                    className="inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                    Volver al Inicio
                </Link>
            </div>
        </div>
    );
};
