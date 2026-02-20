import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';

// Tipos simulados
interface IngredientStep {
    id: number;
    material_name: string;
    target_weight: number;
    tolerance_percent: number; // ej. 1.0 para 1%
    unit: string;
}

interface WeighingStepProps {
    step?: IngredientStep; // Opcional para demo, en prod vendría del padre
    onConfirm?: (weight: number) => void;
    onCancel?: () => void;
}

export const WeighingStep = ({ step, onConfirm, onCancel }: WeighingStepProps) => {
    // Datos Mock por defecto si no vienen props
    const activeStep = step || {
        id: 101,
        material_name: "Ácido Ascórbico (Vit C)",
        target_weight: 50.000,
        tolerance_percent: 1.0, // +/- 0.5kg
        unit: 'kg'
    };

    const [currentWeight, setCurrentWeight] = useState(0.000);
    const [status, setStatus] = useState<'IDLE' | 'OK' | 'ERROR'>('IDLE');

    // Cálculos de tolerancia
    const toleranceVal = activeStep.target_weight * (activeStep.tolerance_percent / 100);
    const minAllowed = activeStep.target_weight - toleranceVal;
    const maxAllowed = activeStep.target_weight + toleranceVal;

    // Simulación de Balanza (WebSocket / Input Manual)
    // En un caso real, esto se suscribe a un evento de balanza
    const handleWeightChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = parseFloat(e.target.value) || 0;
        setCurrentWeight(val);
    };

    // Validar en tiempo real
    useEffect(() => {
        if (currentWeight > 0) {
            if (currentWeight >= minAllowed && currentWeight <= maxAllowed) {
                setStatus('OK');
            } else {
                setStatus('ERROR');
            }
        } else {
            setStatus('IDLE');
        }
    }, [currentWeight, minAllowed, maxAllowed]);

    const getStatusColor = () => {
        switch (status) {
            case 'OK': return 'bg-green-500';
            case 'ERROR': return 'bg-red-500';
            default: return 'bg-slate-200';
        }
    };

    const getStatusText = () => {
        switch (status) {
            case 'OK': return 'PESO CORRECTO';
            case 'ERROR': return 'FUERA DE TOLERANCIA';
            default: return 'ESPERANDO PESO...';
        }
    };

    return (
        <div className="max-w-3xl mx-auto bg-white p-8 rounded-xl shadow-xl border border-slate-200">
            {/* Cabecera del Paso */}
            <div className="mb-8 text-center">
                <h2 className="text-2xl font-bold text-slate-700">Paso de Pesaje</h2>
                <h3 className="text-4xl font-bold text-blue-900 mt-2">{activeStep.material_name}</h3>
            </div>

            {/* Panel Principal */}
            <div className={`p-8 rounded-2xl transition-all duration-300 ${status === 'OK' ? 'bg-green-50' : status === 'ERROR' ? 'bg-red-50' : 'bg-slate-50'}`}>

                {/* Visualizador de Tolerancia */}
                <div className="flex justify-between text-lg text-slate-500 mb-2 font-mono">
                    <span>Min: {minAllowed.toFixed(3)} {activeStep.unit}</span>
                    <span>Max: {maxAllowed.toFixed(3)} {activeStep.unit}</span>
                </div>

                {/* Barra de Progreso Visual */}
                <div className="h-6 w-full bg-slate-300 rounded-full overflow-hidden mb-8 relative">
                    {/* Marcadores de tolerancia */}
                    <div className="absolute top-0 bottom-0 bg-green-200 opacity-50"
                        style={{
                            left: `${((minAllowed / (activeStep.target_weight * 1.5)) * 100)}%`,
                            width: `${((toleranceVal * 2 / (activeStep.target_weight * 1.5)) * 100)}%`
                        }}
                    />
                    {/* Indicador Actual */}
                    <div
                        className={`h-full transition-all duration-300 ${getStatusColor()}`}
                        style={{ width: `${Math.min((currentWeight / (activeStep.target_weight * 1.5)) * 100, 100)}%` }}
                    />
                </div>

                {/* Display Numérico Gigante */}
                <div className="text-center mb-8">
                    <div className="text-8xl font-black text-slate-800 tabular-nums tracking-tighter">
                        {currentWeight.toFixed(3)}
                        <span className="text-4xl text-slate-500 ml-2">{activeStep.unit}</span>
                    </div>
                    <p className={`text-2xl font-bold mt-4 ${status === 'OK' ? 'text-green-600' : status === 'ERROR' ? 'text-red-600' : 'text-slate-400'}`}>
                        {getStatusText()}
                    </p>
                </div>

                {/* Simulación de Input (Solo para Demo, en prod es ReadOnly conectado a Balanza) */}
                <div className="mb-8">
                    <label className="block text-sm text-slate-500 mb-1 text-center">Simulador de Balanza (Input Manual)</label>
                    <input
                        type="number"
                        step="0.001"
                        value={currentWeight}
                        onChange={handleWeightChange}
                        className="w-full text-center p-4 border rounded text-xl"
                    />
                </div>

                {/* Botones de Acción */}
                <div className="flex gap-4">
                    <button
                        onClick={onCancel}
                        className="flex-1 py-4 bg-slate-200 text-slate-700 font-bold rounded-lg hover:bg-slate-300 text-xl"
                    >
                        CANCELAR
                    </button>
                    <button
                        onClick={() => onConfirm && onConfirm(currentWeight)}
                        disabled={status !== 'OK'}
                        className={`flex-1 py-4 font-bold rounded-lg text-white text-xl shadow-lg transition-all
                            ${status === 'OK' ? 'bg-blue-600 hover:bg-blue-700 transform scale-105' : 'bg-gray-400 cursor-not-allowed opacity-50'}
                        `}
                    >
                        REGISTRAR PESAJE
                    </button>
                </div>
            </div>

            <div className="mt-6 text-center text-slate-400 text-sm">
                Target: {activeStep.target_weight} {activeStep.unit} ± {activeStep.tolerance_percent}%
            </div>
        </div>
    );
};
