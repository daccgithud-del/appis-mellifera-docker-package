import { motion } from "framer-motion";
import { FiCheck, FiX } from "react-icons/fi";

/**
 * OPCIÓN 3 · Pasos visibles del análisis.
 *
 * Muestra en qué parte del proceso va el archivo:
 *   1. Leer la curva        -> se hace en el navegador (paso real e inmediato)
 *   2. Extraer 9 variables  -> lo hace el servicio de calorimetría
 *   3. Clasificar con SVM   -> lo hace el servicio de calorimetría
 *
 * Los pasos 2 y 3 ocurren dentro de UNA sola petición al servidor, así que
 * el avance entre ellos es visual (por tiempo); el paso 3 solo se marca como
 * terminado cuando de verdad llega la respuesta.
 *
 * Props:
 *   paso   -> 0 (nada) · 1, 2, 3 (en curso) · 4 (terminado)
 *   error  -> true si falló; el paso en curso se pinta en rojo
 */
const PASOS = [
    { titulo: "Leer la curva", detalle: "Segmento de calentamiento -35 → 200 °C" },
    { titulo: "Extraer las 9 variables", detalle: "Pico, onset, áreas, pendiente y asimetría" },
    { titulo: "Clasificar con SVM (LDA)", detalle: "Miel, jarabe o mezcla" },
];

export default function PasosAnalisis({ paso, error }) {
    if (paso === 0) return null;

    return (
        <motion.ol
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="mt-4 space-y-3"
        >
            {PASOS.map((p, i) => {
                const numero = i + 1;
                const hecho = paso > numero;
                const enCurso = paso === numero;
                const fallo = enCurso && error;

                return (
                    <li key={p.titulo} className="flex items-start gap-3">
                        <div className="relative flex h-7 w-7 shrink-0 items-center justify-center">
                            {enCurso && !fallo && (
                                <motion.span
                                    className="absolute inset-0 rounded-full bg-amber-300"
                                    animate={{ scale: [1, 1.5], opacity: [0.6, 0] }}
                                    transition={{ duration: 1, repeat: Infinity }}
                                />
                            )}
                            <motion.div
                                layout
                                className={`relative flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold ${
                                    fallo
                                        ? "bg-red-500 text-white"
                                        : hecho
                                          ? "bg-green-500 text-white"
                                          : enCurso
                                            ? "bg-amber-400 text-white"
                                            : "bg-gray-200 text-gray-500"
                                }`}
                            >
                                {fallo ? <FiX /> : hecho ? <FiCheck /> : numero}
                            </motion.div>
                        </div>
                        <div>
                            <p
                                className={`font-medium ${
                                    hecho || enCurso ? "text-gray-800" : "text-gray-400"
                                }`}
                            >
                                {p.titulo}
                                {enCurso && !fallo && (
                                    <span className="ml-1 text-amber-600">…</span>
                                )}
                            </p>
                            <p className="text-xs text-gray-500">{p.detalle}</p>
                        </div>
                    </li>
                );
            })}
        </motion.ol>
    );
}
