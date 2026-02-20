import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Lock, PenTool, X } from "lucide-react"
import { cn } from "@/lib/utils"

const signatureSchema = z.object({
    username: z.string().min(1, "Usuario requerido"), // En app real, esto podría ser read-only del contexto
    password: z.string().min(1, "Contraseña requerida para firmar"),
    reason: z.enum(["AUTHORSHIP", "REVIEW", "APPROVAL"], {
        errorMap: () => ({ message: "Seleccione un motivo válido" }),
    }),
    comment: z.string().optional(),
})

type SignatureFormData = z.infer<typeof signatureSchema>

interface DigitalSignatureModalProps {
    isOpen: boolean
    onClose: () => void
    onSign: (data: SignatureFormData) => void
    currentUser?: string
}

export const DigitalSignatureModal = ({
    isOpen,
    onClose,
    onSign,
    currentUser = "operario_01",
}: DigitalSignatureModalProps) => {
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        reset,
    } = useForm<SignatureFormData>({
        resolver: zodResolver(signatureSchema),
        defaultValues: {
            username: currentUser,
            reason: undefined,
        },
    })

    if (!isOpen) return null

    const onSubmit = (data: SignatureFormData) => {
        // Aquí iría la llamada asíncrona a la API de firma
        // Simulamos un delay
        console.log("Firmando...", data)
        onSign(data)
        reset()
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200">

                {/* Header Seguro */}
                <div className="bg-slate-900 px-6 py-4 flex items-center gap-3 border-b border-blue-600">
                    <div className="bg-blue-600 p-2 rounded-full">
                        <Lock className="h-5 w-5 text-white" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-white leading-tight">Firma Electrónica</h3>
                        <p className="text-blue-200 text-xs uppercase tracking-wider font-semibold">21 CFR Part 11 Compliance</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
                    {/* USERNAME (Read-Only generalmente) */}
                    <div className="space-y-1">
                        <label className="text-sm font-semibold text-slate-700">Firmado por</label>
                        <input
                            {...register("username")}
                            readOnly
                            className="w-full px-3 py-2 bg-slate-100 border border-slate-300 rounded-md text-slate-600 font-mono focus:outline-none cursor-not-allowed"
                        />
                    </div>

                    {/* PASSWORD */}
                    <div className="space-y-1">
                        <label className="text-sm font-semibold text-slate-700">Contraseña <span className="text-red-500">*</span></label>
                        <input
                            type="password"
                            {...register("password")}
                            className={cn(
                                "w-full px-3 py-2 bg-white border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all",
                                errors.password ? "border-red-500 focus:ring-red-200" : "border-slate-300"
                            )}
                            placeholder="Ingrese su contraseña para re-autenticar"
                        />
                        {errors.password && <p className="text-xs text-red-500 font-medium">{errors.password.message}</p>}
                    </div>

                    {/* REASON */}
                    <div className="space-y-1">
                        <label className="text-sm font-semibold text-slate-700">Motivo de la Firma <span className="text-red-500">*</span></label>
                        <select
                            {...register("reason")}
                            className={cn(
                                "w-full px-3 py-2 bg-white border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500",
                                errors.reason ? "border-red-500" : "border-slate-300"
                            )}
                        >
                            <option value="">Seleccione un motivo...</option>
                            <option value="AUTHORSHIP">Soy el autor de estos datos</option>
                            <option value="REVIEW">He revisado estos datos</option>
                            <option value="APPROVAL">Apruebo estos datos</option>
                        </select>
                        {errors.reason && <p className="text-xs text-red-500 font-medium">{errors.reason.message}</p>}
                    </div>

                    {/* COMMENT (Optional) */}
                    <div className="space-y-1">
                        <label className="text-sm font-semibold text-slate-700">Comentario Adicional</label>
                        <textarea
                            {...register("comment")}
                            rows={2}
                            className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Opcional..."
                        />
                    </div>

                    <div className="pt-4 flex gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-3 px-4 border border-slate-300 rounded-lg text-slate-700 font-semibold hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
                        >
                            <X className="h-5 w-5" /> Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="flex-1 py-3 px-4 bg-blue-600 border border-blue-700 rounded-lg text-white font-bold hover:bg-blue-700 focus:ring-4 focus:ring-blue-200 transition-all flex items-center justify-center gap-2 shadow-md"
                        >
                            <PenTool className="h-5 w-5" /> {isSubmitting ? "Firmando..." : "Firmar"}
                        </button>
                    </div>
                </form>

                <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 text-center">
                    <p className="text-[10px] text-slate-400">
                        Al firmar electrónicamente, usted acepta que esta firma es legalmente vinculante equivalente a su firma manuscrita según estatutos locales e internacionales.
                    </p>
                </div>
            </div>
        </div>
    )
}
