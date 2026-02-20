import { useState } from 'react';
import { useForm } from 'react-hook-form';

interface ElectronicSignatureModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSign: (data: any) => void;
    title?: string;
    loading?: boolean;
}

export const ElectronicSignatureModal = ({
    isOpen,
    onClose,
    onSign,
    title = "Firma Electrónica Requerida",
    loading = false
}: ElectronicSignatureModalProps) => {
    const { register, handleSubmit, formState: { errors }, reset } = useForm();
    const [signatureError, setSignatureError] = useState<string | null>(null);

    const onSubmit = (data: any) => {
        setSignatureError(null);
        // Validar que se haya ingresado contraseña y motivo
        if (!data.password || !data.reason) {
            setSignatureError("Todos los campos son obligatorios para firmar.");
            return;
        }
        onSign(data);
        reset();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70 backdrop-blur-sm">
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-md p-6 border-t-8 border-blue-600">
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                    {title}
                </h3>

                {/* Advertencia Legal FDA 21 CFR Part 11 */}
                <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6 text-sm text-yellow-800">
                    <p className="font-bold mb-1">Declaración de Consentimiento:</p>
                    <p className="italic">
                        "Entiendo que esta firma electrónica es el equivalente legalmente vinculante de mi firma manuscrita tradicional."
                    </p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Motivo de la Firma</label>
                        <select
                            {...register("reason", { required: "El motivo es obligatorio" })}
                            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                        >
                            <option value="">Seleccione un motivo...</option>
                            <option value="BATCH_RELEASE">Liberación de Lote (Calidad)</option>
                            <option value="MATERIAL_APPROVAL">Aprobación de Material</option>
                            <option value="DEVIATION_APPROVAL">Aprobación de Desviación</option>
                            <option value="SOP_REVIEW">Revisión de Procedimiento</option>
                        </select>
                        {errors.reason && <span className="text-red-500 text-xs">{errors.reason.message as string}</span>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña (Re-autenticación)</label>
                        <input
                            type="password"
                            {...register("password", { required: "La contraseña es obligatoria" })}
                            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                            placeholder="Ingrese su contraseña actual"
                        />
                        {errors.password && <span className="text-red-500 text-xs">{errors.password.message as string}</span>}
                    </div>

                    {signatureError && (
                        <div className="text-red-600 text-sm font-semibold text-center border border-red-200 bg-red-50 p-2 rounded">
                            {signatureError}
                        </div>
                    )}

                    <div className="flex gap-3 mt-6">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-2 px-4 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 font-medium"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 py-2 px-4 bg-blue-600 text-white rounded hover:bg-blue-700 font-bold shadow-md disabled:opacity-50 flex justify-center items-center gap-2"
                        >
                            {loading && <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>}
                            FIRMAR DOCUMENTO
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
