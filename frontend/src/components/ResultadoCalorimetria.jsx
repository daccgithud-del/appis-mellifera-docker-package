import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Tooltip } from "@heroui/react";
import {
    BsCheckCircleFill,
    BsExclamationOctagonFill,
    BsExclamationTriangle,
    BsInfoCircle,
    BsFileText,
} from "react-icons/bs";
import { FiRefreshCw } from "react-icons/fi";
import {
    claseInfo,
    VARIABLE_INFO,
    estadoRango,
    ESTADO_RANGO,
    formatearNumero,
} from "./calorimetria/infoCalorimetria";

/**
 * OPCIONES 4 y 5 · Resultado del modelo SVM (LDA).
 *
 * Qué muestra:
 *   - Una franja con la clase predicha, su color y la confianza.
 *   - Alerta roja si la muestra NO es miel (posible adulteración).
 *   - Barras de confianza de las 3 clases que se llenan con animación.
 *   - Las 9 variables: al pasar el mouse se explica qué significa cada una y
 *     una barra indica si el valor está dentro del rango de las 72 muestras
 *     reales con las que se entrenó el modelo.
 *
 * La "confianza" es el softmax de la puntuación del SVM (ver main.py): la
 * clase con más confianza siempre es la clase predicha.
 *
 * Props:
 *   respuesta -> { success, data } tal como la reenvía Spring
 *   onNuevo   -> () => void para analizar otro archivo
 */

/** Cuenta de 0 al valor final, para que el porcentaje "suba". */
function useContador(final, duracion = 900) {
    const [valor, setValor] = useState(0);
    useEffect(() => {
        let inicio = null;
        let frame;
        const paso = (t) => {
            if (inicio === null) inicio = t;
            const avance = Math.min(1, (t - inicio) / duracion);
            setValor(final * (1 - Math.pow(1 - avance, 3))); // desacelera al final
            if (avance < 1) frame = requestAnimationFrame(paso);
        };
        frame = requestAnimationFrame(paso);
        return () => cancelAnimationFrame(frame);
    }, [final, duracion]);
    return valor;
}

function BarraConfianza({ clase, prob, ganadora, retraso }) {
    const info = claseInfo(clase);
    const porcentaje = useContador(prob * 100);
    return (
        <div>
            <div className="mb-1 flex justify-between text-sm">
                <span className={ganadora ? "font-semibold text-gray-800" : "text-gray-600"}>
                    {info.label}
                </span>
                <span className="font-semibold tabular-nums" style={{ color: info.color }}>
                    {Math.round(porcentaje)} %
                </span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-gray-100">
                <motion.div
                    className="h-3 rounded-full"
                    style={{ backgroundColor: info.color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${prob * 100}%` }}
                    transition={{ duration: 0.9, delay: retraso, ease: "easeOut" }}
                />
            </div>
        </div>
    );
}

function BarraRango({ rango }) {
    // Franja verde = rango visto en el entrenamiento; punto = valor de esta muestra.
    const colorPunto =
        rango.estado === "dentro" ? "#16a34a" : rango.estado === "cerca" ? "#ca8a04" : "#dc2626";
    return (
        <div className="relative mt-3 h-2 w-full rounded-full bg-gray-200">
            <div
                className="absolute h-2 rounded-full bg-green-200"
                style={{ left: `${rango.inicio * 100}%`, width: `${(rango.fin - rango.inicio) * 100}%` }}
            />
            <motion.div
                className="absolute -top-1 h-4 w-4 -translate-x-1/2 rounded-full border-2 border-white shadow"
                style={{ backgroundColor: colorPunto }}
                initial={{ left: "50%", opacity: 0 }}
                animate={{ left: `${rango.posicion * 100}%`, opacity: 1 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
            />
        </div>
    );
}

function TarjetaVariable({ clave, valor, rangoEntrenamiento, indice }) {
    const info = VARIABLE_INFO[clave] || {
        nombre: clave,
        unidad: "",
        decimales: 3,
        icono: BsInfoCircle,
        descripcion: "",
    };
    const Icono = info.icono;
    const rango = estadoRango(valor, rangoEntrenamiento);
    const unidad = info.unidad ? ` ${info.unidad}` : "";

    const ayuda = (
        <div className="max-w-[280px] p-2 text-sm">
            <p className="mb-1 font-bold">{info.nombre}</p>
            <p className="text-gray-600">{info.descripcion}</p>
            {rango && (
                <p className="mt-2 text-xs text-gray-500">
                    Rango en las 72 muestras de entrenamiento:{" "}
                    <b>
                        {formatearNumero(rango.lo, info.decimales)} a{" "}
                        {formatearNumero(rango.hi, info.decimales)}
                        {unidad}
                    </b>
                </p>
            )}
        </div>
    );

    return (
        <Tooltip content={ayuda} placement="top" showArrow delay={150}>
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + indice * 0.06 }}
                whileHover={{ y: -3 }}
                className="cursor-help rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
            >
                <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 text-gray-700">
                        <Icono className="h-5 w-5 text-amber-600" />
                        <h4 className="text-sm font-medium">{info.nombre}</h4>
                    </div>
                    <BsInfoCircle className="mt-0.5 h-4 w-4 shrink-0 text-gray-300" />
                </div>
                <p className="mt-2 text-xl font-bold text-gray-900">
                    {formatearNumero(valor, info.decimales)}
                    <span className="ml-1 text-sm font-normal text-gray-500">{info.unidad}</span>
                </p>
                {rango && (
                    <>
                        <BarraRango rango={rango} />
                        <span
                            className={`mt-3 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${ESTADO_RANGO[rango.estado].clase}`}
                        >
                            {ESTADO_RANGO[rango.estado].texto}
                        </span>
                    </>
                )}
            </motion.div>
        </Tooltip>
    );
}

export default function ResultadoCalorimetria({ respuesta, onNuevo }) {
    const data = respuesta?.data;
    if (!data) {
        return <p className="text-red-600">No hay datos disponibles</p>;
    }
    return <Resultado data={data} onNuevo={onNuevo} />;
}

function Resultado({ data, onNuevo }) {
    const info = claseInfo(data.clase_predicha);
    const esMiel = data.clase_predicha === "miel";
    const probabilidades = Object.entries(data.probabilidades || {}).sort((a, b) => b[1] - a[1]);
    const confianza = (data.probabilidades?.[data.clase_predicha] ?? 0) * 100;
    const confianzaAnimada = useContador(confianza);
    const rangos = data.rangos_entrenamiento || {};

    // El backend junta los mensajes con " | ": el de adulteración se muestra
    // como alerta propia y los demás (valores fuera de rango) como avisos.
    const mensajes = (data.advertencia || "").split(" | ").filter(Boolean);
    const avisos = mensajes.filter((m) => !m.startsWith("POSIBLE ADULTERACIÓN"));

    return (
        <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mx-auto w-full overflow-hidden rounded-2xl bg-white shadow-lg"
        >
            {/* Franja con la clase predicha */}
            <div
                className="flex flex-wrap items-center justify-between gap-4 p-6"
                style={{ backgroundColor: info.fondo, borderTop: `6px solid ${info.color}` }}
            >
                <div className="flex items-center gap-4">
                    <motion.div
                        initial={{ scale: 0, rotate: -30 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: "spring", stiffness: 260, damping: 15, delay: 0.15 }}
                    >
                        {esMiel ? (
                            <BsCheckCircleFill className="h-12 w-12" style={{ color: info.color }} />
                        ) : (
                            <BsExclamationOctagonFill className="h-12 w-12" style={{ color: info.color }} />
                        )}
                    </motion.div>
                    <div>
                        <p className="text-sm uppercase tracking-wide text-gray-500">Resultado del modelo</p>
                        <h2 className="text-3xl font-bold" style={{ color: info.color }}>
                            {info.label}
                        </h2>
                        <p className="text-sm text-gray-600">{info.mensaje}</p>
                    </div>
                </div>
                <div className="text-right">
                    <p className="text-sm text-gray-500">Confianza</p>
                    <p className="text-4xl font-bold tabular-nums" style={{ color: info.color }}>
                        {Math.round(confianzaAnimada)} %
                    </p>
                </div>
            </div>

            <div className="space-y-6 p-6">
                {/* Alerta de adulteración */}
                {!esMiel && (
                    <motion.div
                        initial={{ opacity: 0, x: -16 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                        className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800"
                    >
                        <BsExclamationTriangle className="mt-0.5 h-5 w-5 shrink-0" />
                        <div>
                            <p className="font-semibold">Posible adulteración</p>
                            <p className="text-sm">
                                El modelo clasificó la muestra como <b>{info.corto.toLowerCase()}</b>.
                                Es un resultado orientativo: confírmalo con un análisis de laboratorio.
                            </p>
                        </div>
                    </motion.div>
                )}

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Confianza por clase */}
                    <div className="rounded-xl border border-gray-200 p-4">
                        <h3 className="mb-3 font-semibold text-gray-800">Confianza por clase</h3>
                        <div className="space-y-4">
                            {probabilidades.map(([clase, prob], i) => (
                                <BarraConfianza
                                    key={clase}
                                    clase={clase}
                                    prob={prob}
                                    ganadora={clase === data.clase_predicha}
                                    retraso={0.2 + i * 0.15}
                                />
                            ))}
                        </div>
                        <div className="mt-4 flex items-center gap-2 border-t border-gray-100 pt-3 text-xs text-gray-500">
                            <BsFileText className="h-4 w-4 shrink-0" />
                            <span className="truncate" title={data.archivo}>{data.archivo}</span>
                        </div>
                    </div>

                    {/* Variables */}
                    <div className="lg:col-span-2">
                        <div className="mb-3 flex items-baseline justify-between">
                            <h3 className="font-semibold text-gray-800">Variables extraídas de la curva</h3>
                            <span className="text-xs text-gray-400">Pasa el mouse para ver qué significa cada una</span>
                        </div>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                            {Object.entries(data.variables_extraidas || {}).map(([clave, valor], i) => (
                                <TarjetaVariable
                                    key={clave}
                                    clave={clave}
                                    valor={valor}
                                    rangoEntrenamiento={rangos[clave]}
                                    indice={i}
                                />
                            ))}
                        </div>
                    </div>
                </div>

                {/* Avisos de valores inusuales */}
                {avisos.length > 0 && (
                    <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-4 text-sm text-yellow-900">
                        <p className="mb-1 flex items-center gap-2 font-semibold">
                            <BsInfoCircle /> Valores poco comunes
                        </p>
                        <p className="mb-2">
                            Estas variables quedaron fuera de lo visto en el entrenamiento; el resultado puede ser menos confiable:
                        </p>
                        <ul className="list-inside list-disc space-y-0.5">
                            {avisos.map((a) => (
                                <li key={a}>{a}</li>
                            ))}
                        </ul>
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
}
