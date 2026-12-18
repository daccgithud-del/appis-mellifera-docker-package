import { motion } from "framer-motion";
import { Tooltip } from "@heroui/react";
import { BsActivity, BsCheckCircleFill, BsDroplet, BsThermometer, BsXCircleFill } from "react-icons/bs";
import { FiRefreshCw } from "react-icons/fi";
import { GoBeaker } from "react-icons/go";

/**
 * Resultado del modelo del Codex (CUMPLE / NO CUMPLE).
 *
 * Cada parámetro se muestra en un medidor con las zonas del Codex pintadas
 * (verde = ideal, amarillo = límite, rojo = fuera del estándar) y un punto
 * que se desliza hasta el valor de la muestra.
 *
 * IMPORTANTE: los límites de ZONAS son los mismos de
 * backend/.../service/MielEvaluatorService.java. Si se cambian allá, hay
 * que cambiarlos aquí.
 */
const PARAMETROS = {
    ph: {
        nombre: "pH",
        unidad: "",
        icono: GoBeaker,
        escala: [2.5, 7],
        // [desde, hasta, estado]
        zonas: [[2.5, 3.0, "mal"], [3.0, 3.2, "limite"], [3.2, 4.5, "ok"], [4.5, 6.0, "limite"], [6.0, 7, "mal"]],
        ayuda: "Qué tan ácida es la miel. La mayoría tiene un pH entre 3,2 y 4,5, lo que ayuda a su conservación.",
    },
    acidez: {
        nombre: "Acidez",
        unidad: "meq/kg",
        icono: BsActivity,
        escala: [0, 70],
        zonas: [[0, 40, "ok"], [40, 50, "limite"], [50, 70, "mal"]],
        ayuda: "Cantidad de ácidos naturales. Una acidez alta puede indicar fermentación.",
    },
    humedad: {
        nombre: "Humedad",
        unidad: "%",
        icono: BsDroplet,
        escala: [12, 25],
        zonas: [[12, 15, "limite"], [15, 18, "ok"], [18, 21, "limite"], [21, 25, "mal"]],
        ayuda: "Porcentaje de agua. Por encima del 21 % la miel puede fermentar.",
    },
    hmf: {
        nombre: "HMF",
        unidad: "mg/kg",
        icono: BsThermometer,
        escala: [0, 100],
        zonas: [[0, 40, "ok"], [40, 80, "limite"], [80, 100, "mal"]],
        ayuda: "Hidroximetilfurfural: aumenta cuando la miel se calienta o envejece. Un valor alto indica pérdida de calidad.",
    },
};

const COLOR = {
    ok: { barra: "#bbf7d0", punto: "#16a34a", chip: "bg-green-100 text-green-800", texto: "Ideal" },
    limite: { barra: "#fef08a", punto: "#ca8a04", chip: "bg-yellow-100 text-yellow-800", texto: "En el límite" },
    mal: { barra: "#fecaca", punto: "#dc2626", chip: "bg-red-100 text-red-800", texto: "Fuera del estándar" },
};

/** Estado del valor según las mismas reglas que MielEvaluatorService.java. */
function estadoDe(clave, v) {
    switch (clave) {
        case "ph":
            if (v < 3.0 || v > 6.0) return "mal";
            if (v < 3.2 || v > 4.5) return "limite";
            return "ok";
        case "acidez":
            if (v > 50) return "mal";
            return v >= 40 ? "limite" : "ok";
        case "humedad":
            if (v > 21) return "mal";
            if (v >= 18 || v < 15) return "limite";
            return "ok";
        case "hmf":
            if (v > 80) return "mal";
            return v > 40 ? "limite" : "ok";
        default:
            return "limite";
    }
}

function Medidor({ clave, valor, comentario, indice }) {
    const p = PARAMETROS[clave];
    const Icono = p.icono;
    const estado = estadoDe(clave, valor);
    const [min, max] = p.escala;
    const pos = (x) => ((Math.min(max, Math.max(min, x)) - min) / (max - min)) * 100;

    return (
        <Tooltip content={<p className="max-w-[260px] p-2 text-sm">{p.ayuda}</p>} showArrow delay={150}>
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + indice * 0.1 }}
                className="cursor-help rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
            >
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 font-medium text-gray-700">
                        <Icono className="h-5 w-5 text-amber-600" /> {p.nombre}
                    </div>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${COLOR[estado].chip}`}>
                        {COLOR[estado].texto}
                    </span>
                </div>
                <p className="mt-2 text-2xl font-bold text-gray-900">
                    {String(Number(valor.toFixed(2))).replace(".", ",")}
                    <span className="ml-1 text-sm font-normal text-gray-500">{p.unidad}</span>
                </p>

                {/* Barra con las zonas del Codex y el punto del valor */}
                <div className="relative mt-3 h-3 w-full overflow-visible rounded-full">
                    {p.zonas.map(([desde, hasta, e]) => (
                        <div
                            key={desde}
                            className="absolute h-3 first:rounded-l-full last:rounded-r-full"
                            style={{ left: `${pos(desde)}%`, width: `${pos(hasta) - pos(desde)}%`, backgroundColor: COLOR[e].barra }}
                        />
                    ))}
                    <motion.div
                        className="absolute -top-1 h-5 w-5 -translate-x-1/2 rounded-full border-2 border-white shadow"
                        style={{ backgroundColor: COLOR[estado].punto }}
                        initial={{ left: "0%" }}
                        animate={{ left: `${pos(valor)}%` }}
                        transition={{ duration: 0.9, delay: 0.3 + indice * 0.1, ease: "easeOut" }}
                    />
                </div>
                <div className="mt-1 flex justify-between text-xs text-gray-400">
                    <span>{min}</span>
                    <span>{max}</span>
                </div>
                {comentario && <p className="mt-2 text-sm text-gray-600">{comentario}</p>}
            </motion.div>
        </Tooltip>
    );
}

const ResultadoAnalisisMiel = ({ respuesta, onNuevo }) => {
    const data = respuesta?.data;
    if (!data?.parametros) {
        return <p className="text-center text-red-600">No hay datos disponibles</p>;
    }

    const cumple = data.resultadoModelo === 1;

    // Comentario de Spring para cada parámetro: "📌 **pH**: 3.9 → texto ✅"
    const lineas = (data.evaluacionDetallada || "").split("\n");
    const comentario = (nombre) => {
        const linea = lineas.find((l) => l.includes(`**${nombre}**`));
        return linea?.split("→")[1]?.replace(/[✅⚠️❌✨]/gu, "").trim() || "";
    };
    const conclusion = (lineas.find((l) => l.includes("Conclusión")) || "")
        .replace(/.*\*\*Conclusión\*\*:\s*/u, "");

    return (
        <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            className="overflow-hidden rounded-2xl bg-white shadow-lg"
        >
            {/* Franja CUMPLE / NO CUMPLE */}
            <div
                className={`flex items-center gap-4 p-6 ${cumple ? "bg-green-50" : "bg-red-50"}`}
                style={{ borderTop: `6px solid ${cumple ? "#16a34a" : "#dc2626"}` }}
            >
                <motion.div
                    initial={{ scale: 0, rotate: -30 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 260, damping: 15 }}
                >
                    {cumple ? (
                        <BsCheckCircleFill className="h-12 w-12 text-green-600" />
                    ) : (
                        <BsXCircleFill className="h-12 w-12 text-red-600" />
                    )}
                </motion.div>
                <div>
                    <p className="text-sm uppercase tracking-wide text-gray-500">Resultado del modelo</p>
                    <h2 className={`text-3xl font-bold ${cumple ? "text-green-700" : "text-red-700"}`}>
                        {cumple ? "CUMPLE" : "NO CUMPLE"}
                    </h2>
                    <p className="text-sm text-gray-600">{data.resultadoModeloTexto}</p>
                </div>
            </div>

            <div className="space-y-5 p-6">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {Object.entries(data.parametros)
                        .filter(([clave]) => PARAMETROS[clave])
                        .map(([clave, valor], i) => (
                            <Medidor
                                key={clave}
                                clave={clave}
                                valor={valor}
                                comentario={comentario(PARAMETROS[clave].nombre)}
                                indice={i}
                            />
                        ))}
                </div>

                {conclusion && (
                    <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
                        <h3 className="mb-1 font-bold text-blue-900">Conclusión</h3>
                        <p className="text-gray-700">{conclusion}</p>
                    </div>
                )}

                {onNuevo && (
                    <div className="flex justify-center">
                        <button
                            type="button"
                            onClick={onNuevo}
                            className="flex items-center gap-2 rounded-lg border border-amber-400 px-5 py-2 font-medium text-amber-700 transition hover:bg-amber-50"
                        >
                            <FiRefreshCw /> Analizar otro archivo
                        </button>
                    </div>
                )}
            </div>
        </motion.div>
    );
};

export default ResultadoAnalisisMiel;
