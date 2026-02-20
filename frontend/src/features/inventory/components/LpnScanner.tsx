import { useState } from 'react';
import { useForm } from 'react-hook-form';

// Tipos para la respuesta de la API (Mock)
interface InventoryItem {
    id: number;
    lpn: string;
    material_name: string;
    status: 'QUARANTINE' | 'ACCEPTED' | 'REJECTED';
    quantity: number;
    expiry_date: string;
}

export const LpnScanner = () => {
    const { register, handleSubmit, reset } = useForm<{ lpn: string }>();
    const [scannedItem, setScannedItem] = useState<InventoryItem | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Simulación de llamada a API
    const mockSearchLpn = async (lpn: string): Promise<InventoryItem> => {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                if (lpn === 'LPN-Q-001') {
                    resolve({
                        id: 1, lpn, material_name: 'Ácido Ascórbico USB',
                        status: 'QUARANTINE', quantity: 50.0, expiry_date: '2025-12-31'
                    });
                } else if (lpn === 'LPN-A-002') {
                    resolve({
                        id: 2, lpn, material_name: 'Etanol 96%',
                        status: 'ACCEPTED', quantity: 200.0, expiry_date: '2026-05-20'
                    });
                } else if (lpn === 'LPN-R-003') {
                    resolve({
                        id: 3, lpn, material_name: 'Agua Purificada',
                        status: 'REJECTED', quantity: 1000.0, expiry_date: '2024-01-01'
                    });
                } else {
                    reject(new Error('LPN no encontrado'));
                }
            }, 500);
        });
    };

    const onSubmit = async (data: { lpn: string }) => {
        setLoading(true);
        setError(null);
        setScannedItem(null);
        try {
            const item = await mockSearchLpn(data.lpn);
            setScannedItem(item);
        } catch (err) {
            setError('LPN no válido o no encontrado');
        } finally {
            setLoading(false);
            reset(); // Limpiar input para siguiente escaneo
        }
    };

    // Configuración de alertas visuales según estado
    const getStatusColor = (status: string) => {
        switch (status) {
            case 'ACCEPTED': return 'bg-green-100 border-green-500 text-green-800';
            case 'QUARANTINE': return 'bg-yellow-100 border-yellow-500 text-yellow-800 animate-pulse'; // Alerta visual
            case 'REJECTED': return 'bg-red-100 border-red-600 text-red-900 animate-bounce'; // Alerta crítica
            default: return 'bg-gray-100 border-gray-300';
        }
    };

    return (
        <div className="max-w-4xl mx-auto p-4 md:p-8">
            <h2 className="text-3xl font-bold mb-6 text-slate-800">Escáner de Recepción (WMS)</h2>

            {/* Formulario de Escaneo */}
            <form onSubmit={handleSubmit(onSubmit)} className="mb-8 flex gap-4">
                <input
                    {...register('lpn', { required: true })}
                    type="text"
                    placeholder="Escanear LPN (ej. LPN-Q-001)"
                    className="flex-1 p-4 text-xl border-2 border-slate-300 rounded focus:border-blue-500 outline-none"
                    autoFocus
                />
                <button
                    type="submit"
                    disabled={loading}
                    className="bg-blue-600 text-white px-8 py-4 rounded text-xl font-bold hover:bg-blue-700 disabled:opacity-50"
                >
                    {loading ? 'Buscando...' : 'BUSCAR'}
                </button>
            </form>

            {error && (
                <div className="p-6 mb-6 bg-red-50 border-l-4 border-red-500 text-red-700 text-xl">
                    {error}
                </div>
            )}

            {/* Tarjeta de Información del Lote */}
            {scannedItem && (
                <div className={`p-8 rounded-xl border-4 ${getStatusColor(scannedItem.status)} shadow-lg transition-all`}>
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <h3 className="text-4xl font-bold mb-2">{scannedItem.status}</h3>
                            <p className="text-lg opacity-80">Estado de Calidad</p>
                        </div>
                        <div className="text-right">
                            <h4 className="text-2xl font-bold">{scannedItem.lpn}</h4>
                            <p className="text-lg">{scannedItem.material_name}</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-lg mb-8">
                        <div>
                            <span className="block font-bold">Cantidad:</span>
                            {scannedItem.quantity} kg
                        </div>
                        <div>
                            <span className="block font-bold">Vencimiento:</span>
                            {scannedItem.expiry_date}
                        </div>
                    </div>

                    {/* Botones de Acción - Bloqueo si no está Aceptado */}
                    <div className="flex justify-end gap-4">
                        {scannedItem.status === 'ACCEPTED' ? (
                            <button className="bg-green-600 text-white px-8 py-4 rounded-lg text-2xl font-bold shadow-lg hover:bg-green-700 w-full md:w-auto">
                                CONTINUAR PROCESO
                            </button>
                        ) : (
                            <button disabled className="bg-gray-400 text-white px-8 py-4 rounded-lg text-2xl font-bold w-full md:w-auto cursor-not-allowed">
                                BLOQUEADO POR CALIDAD
                            </button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};
