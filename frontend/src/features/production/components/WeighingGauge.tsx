import { useState, useEffect } from "react"
import { Scale, CheckCircle2, AlertTriangle, RefreshCcw } from "lucide-react"
import { cn } from "@/lib/utils"
// En un caso real, importaríamos componentes de UI reutilizables (Button, Card, etc.)
// Aquí usaremos HTML/Tailwind directo para simularlos.

interface WeighingGaugeProps {
    targetWeight: number // Peso objetivo (ej: 50.0 kg)
    tolerancePercent: number // Tolerancia (ej: 0.05 para 5%)
    unit?: string
    onConfirm: (finalWeight: number) => void
    onCancel?: () => void
}

export const WeighingGauge = ({
    targetWeight,
    tolerancePercent,
    unit = "kg",
    onConfirm,
    onCancel,
}: WeighingGaugeProps) => {
    // Simulación de lectura de balanza (esto vendría de un WebSocket o API)
    const [currentWeight, setCurrentWeight] = useState<number>(0)
    const [isStable, setIsStable] = useState(false)

    // Cálculo de rangos
    const minWeight = targetWeight * (1 - tolerancePercent)
    const maxWeight = targetWeight * (1 + tolerancePercent)

    // Determinar estado
    let status: "LOW" | "OK" | "HIGH" = "OK"
    if (currentWeight < minWeight) status = "LOW"
    else if (currentWeight > maxWeight) status = "HIGH"
    else status = "OK"

    // Simulación de cambio de peso (PARA DEMO)
    useEffect(() => {
        const interval = setInterval(() => {
            // Fluctuar ligeramente alrededor de un valor 'simulado'
            // En producción, esto no existiría, leeríamos el valor real
        }, 100)
        return () => clearInterval(interval)
    }, [])

    // Control deslizante para SIMULAR el peso (Solo para propósitos de Demo/Desarrollo UI)
    const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setCurrentWeight(parseFloat(e.target.value))
        setIsStable(true) // Asumimos estable al soltar el slider
    }

    return (
        <div className="max-w-3xl mx-auto p-4">
            {/* Header de la operación */}
            <div className="bg-slate-900 text-white p-4 rounded-t-lg flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <Scale className="h-8 w-8 text-blue-400" />
                    <div>
                        <h2 className="text-lg font-bold">ASISTENTE DE PESAJE</h2>
                        <p className="text-slate-400 text-sm">Escala ID: SC-001 | Tolerancia: {(tolerancePercent * 100).toFixed(1)}%</p>
                    </div>
                </div>
                <div className="text-right">
                    <div className="text-xs text-slate-400">OBJETIVO</div>
                    <div className="text-2xl font-mono font-bold text-blue-400">
                        {targetWeight.toFixed(3)} <span className="text-sm">{unit}</span>
                    </div>
                </div>
            </div>

            {/* Área Principal de Visualización */}
            <div
                className={cn(
                    "relative p-10 flex flex-col items-center justify-center transition-colors duration-300 border-x-4 border-b-4",
                    status === "LOW" && "bg-yellow-50 border-yellow-500",
                    status === "OK" && "bg-green-50 border-green-600",
                    status === "HIGH" && "bg-red-50 border-red-600"
                )}
                style={{ minHeight: "300px" }}
            >
                {/* Indicador de Estado */}
                <div className="absolute top-4 right-4">
                    {status === "LOW" && (
                        <div className="flex items-center gap-2 text-yellow-700 bg-yellow-200 px-3 py-1 rounded-full font-bold animate-pulse">
                            <AlertTriangle className="h-5 w-5" /> BAJO PESO
                        </div>
                    )}
                    {status === "OK" && (
                        <div className="flex items-center gap-2 text-green-800 bg-green-200 px-3 py-1 rounded-full font-bold">
                            <CheckCircle2 className="h-5 w-5" /> EN RANGO
                        </div>
                    )}
                    {status === "HIGH" && (
                        <div className="flex items-center gap-2 text-red-700 bg-red-200 px-3 py-1 rounded-full font-bold animate-pulse">
                            <AlertTriangle className="h-5 w-5" /> SOBREPESO
                        </div>
                    )}
                </div>

                {/* Display Gigante del Valor */}
                <div className="text-center">
                    <div
                        className={cn(
                            "text-9xl font-mono font-black tracking-tighter tabular-nums select-none drop-shadow-sm",
                            status === "LOW" && "text-yellow-600",
                            status === "OK" && "text-green-700",
                            status === "HIGH" && "text-red-600"
                        )}
                    >
                        {currentWeight.toFixed(3)}
                    </div>
                    <div className="text-4xl text-slate-400 font-bold mt-2">{unit}</div>
                </div>

                {/* Barra de Progreso Visual */}
                <div className="w-full mt-8 h-4 bg-slate-200 rounded-full overflow-hidden relative">
                    {/* Marcadores de tolerancia */}
                    <div className="absolute top-0 bottom-0 bg-green-200"
                        style={{
                            left: `${((minWeight / (maxWeight * 1.2)) * 100)}%`,
                            right: `${100 - ((maxWeight / (maxWeight * 1.2)) * 100)}%`
                        }}
                    />
                    {/* Indicador actual */}
                    <div
                        className={cn("h-full transition-all duration-200",
                            status === "LOW" ? "bg-yellow-500" :
                                status === "OK" ? "bg-green-600" : "bg-red-600"
                        )}
                        style={{ width: `${Math.min((currentWeight / (maxWeight * 1.2)) * 100, 100)}%` }}
                    />
                </div>
                <div className="w-full flex justify-between text-xs text-slate-500 mt-1 font-mono">
                    <span>0</span>
                    <span className="text-green-700 font-bold">{minWeight.toFixed(3)}</span>
                    <span className="text-green-700 font-bold">{maxWeight.toFixed(3)}</span>
                    <span>{(maxWeight * 1.2).toFixed(3)}</span>
                </div>
            </div>

            {/* Controles de Simulación (Solo Dev) */}
            <div className="bg-slate-100 p-4 border-x border-b border-slate-200">
                <label className="text-xs font-bold text-slate-500 block mb-2">SIMULADOR DE BALANZA (Dev Only)</label>
                <input
                    type="range"
                    min="0"
                    max={maxWeight * 1.2}
                    step="0.01"
                    value={currentWeight}
                    onChange={handleSliderChange}
                    className="w-full h-8 cursor-pointer accent-blue-600"
                />
            </div>

            {/* Botonera de Acción Industrial */}
            <div className="grid grid-cols-2 gap-4 mt-6">
                <button
                    onClick={onCancel}
                    className="h-16 rounded-lg border-2 border-slate-300 bg-white text-slate-600 font-bold text-xl hover:bg-slate-50 transition-colors uppercase flex items-center justify-center gap-2"
                >
                    <RefreshCcw className="h-6 w-6" /> Cancelar
                </button>

                <button
                    onClick={() => onConfirm(currentWeight)}
                    disabled={status !== "OK"}
                    className={cn(
                        "h-16 rounded-lg font-bold text-xl uppercase flex items-center justify-center gap-2 shadow-lg transition-all",
                        status === "OK"
                            ? "bg-green-600 text-white hover:bg-green-700 hover:shadow-xl active:scale-95 border-2 border-green-700"
                            : "bg-slate-300 text-slate-500 cursor-not-allowed border-2 border-slate-300"
                    )}
                >
                    <CheckCircle2 className="h-8 w-8" />
                    {status === "OK" ? "CONFIRMAR PESO" : "FUERA DE RANGO"}
                </button>
            </div>
        </div>
    )
}
