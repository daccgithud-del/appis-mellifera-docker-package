import { motion } from "framer-motion";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Button } from "@heroui/react";
import { GoBeaker } from "react-icons/go";
import { BsClipboardData, BsThermometerHalf } from "react-icons/bs";
import { FiArrowRight, FiLock } from "react-icons/fi";
import { selectRole } from "../Redux/auth/authSlice";
import {
    ROLE_LABELS_ES,
    ROLES_ANALISIS_CALORIMETRIA,
    ROLES_ANALISIS_FISICOQUIMICO,
} from "../constans/roles";

/**
 * Vista "Análisis de muestras": punto de entrada a los dos análisis de la miel.
 *
 * La plataforma tiene dos modelos que analizan cosas distintas, y el usuario
 * elige según el archivo que tenga:
 *   - Análisis fisicoquímico: Excel o CSV con pH, acidez, humedad y HMF; lo
 *     evalúa el modelo del Codex Alimentarius que corre en el backend.
 *   - Análisis de calorimetría: archivo .txt del equipo DSC; lo clasifica el
 *     modelo SVM (LDA) del servicio calorimetria-service.
 *
 * Cada tarjeta respeta los mismos roles que su ruta (constans/roles.js): si el
 * usuario no tiene permiso, la tarjeta aparece bloqueada en lugar de ocultarse,
 * para que sepa que ese análisis existe.
 */
const ANALISIS = [
    {
        titulo: "Análisis fisicoquímico",
        icono: GoBeaker,
        ruta: "/admin/analyzesample",
        roles: ROLES_ANALISIS_FISICOQUIMICO,
        descripcion:
            "Evalúa el pH, la acidez, la humedad y el HMF de la miel y dice si cumple el estándar del Codex Alimentarius.",
        archivo: "Excel (.xlsx o .xls) o CSV con los resultados de laboratorio.",
        resultado: "Si la miel cumple o no, con un medidor para cada parámetro.",
    },
    {
        titulo: "Análisis de calorimetría",
        icono: BsThermometerHalf,
        ruta: "/admin/calorimetria",
        roles: ROLES_ANALISIS_CALORIMETRIA,
        descripcion:
            "Clasifica la curva DSC de la muestra como miel, jarabe o mezcla con el modelo SVM (LDA).",
        archivo: "Archivo .txt exportado por el equipo NETZSCH DSC 214 Polyma.",
        resultado: "La clase de la muestra, la confianza de cada clase y las nueve variables de la curva.",
    },
];

export default function SeleccionAnalisis() {
    const role = useSelector(selectRole);
    const navigate = useNavigate();

    return (
        <div className="mx-auto max-w-6xl space-y-4">
            {/* Encabezado, con el mismo estilo de las vistas de análisis */}
            <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-3 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-500 px-6 py-5 text-white shadow"
            >
                <BsClipboardData className="h-9 w-9 shrink-0" />
                <div>
                    <h1 className="text-2xl font-bold">Análisis de muestras</h1>
                    <p className="text-sm text-amber-50">
                        Elige el análisis según el archivo que tengas de la miel.
                    </p>
                </div>
            </motion.div>

            {/* Una tarjeta por análisis */}
            <div className="grid gap-4 md:grid-cols-2">
                {ANALISIS.map((analisis, i) => {
                    const permitido = analisis.roles.includes(role);
                    const Icono = analisis.icono;
                    return (
                        <motion.div
                            key={analisis.ruta}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 * i }}
                            className={`flex flex-col rounded-2xl bg-white p-6 shadow-md ${permitido ? "" : "opacity-60"}`}
                        >
                            <div className="mb-3 flex items-center gap-3">
                                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                                    <Icono className="h-7 w-7" />
                                </span>
                                <h2 className="text-xl font-bold text-gray-800">{analisis.titulo}</h2>
                            </div>
                            <p className="mb-4 text-sm text-gray-600">{analisis.descripcion}</p>
                            <dl className="mb-5 space-y-3 text-sm">
                                <div>
                                    <dt className="font-semibold text-gray-700">Archivo que necesitas</dt>
                                    <dd className="text-gray-600">{analisis.archivo}</dd>
                                </div>
                                <div>
                                    <dt className="font-semibold text-gray-700">Qué obtienes</dt>
                                    <dd className="text-gray-600">{analisis.resultado}</dd>
                                </div>
                            </dl>
                            <div className="mt-auto">
                                {permitido ? (
                                    <Button
                                        className="w-full rounded-lg bg-amber-400 py-2 font-bold text-gray-900"
                                        endContent={<FiArrowRight />}
                                        onPress={() => navigate(analisis.ruta)}
                                    >
                                        Usar este análisis
                                    </Button>
                                ) : (
                                    <p className="flex items-center justify-center gap-2 rounded-lg bg-gray-100 py-2 text-sm text-gray-500">
                                        <FiLock />
                                        Solo para el rol{" "}
                                        {analisis.roles.map((r) => ROLE_LABELS_ES[r]).join(" y ")}
                                    </p>
                                )}
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
}
