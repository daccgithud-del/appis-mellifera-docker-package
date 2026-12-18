import { useMemo, useState } from "react";
import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ReferenceLine,
    ReferenceArea,
} from "recharts";
import { BsGraphDown } from "react-icons/bs";
import { corregirLineaBase, reducirPuntos } from "../../utils/dsc";

/**
 * OPCIÓN 2 · Gráfica de la curva DSC del archivo subido.
 *
 * - Antes de analizar: muestra la curva leída en el navegador (vista previa).
 * - Después de analizar: marca T_onset y T_pico con los valores que devolvió
 *   el backend, para ver EN la curva de dónde salen esas variables.
 * - Se puede alternar entre la señal original y la curva con la línea base
 *   corregida (la que usa el extractor para medir picos y áreas).
 * - Las bandas de fondo son las tres zonas de las áreas (fría, media, caliente).
 *
 * Props:
 *   puntos    -> [{ T, dsc }] del segmento 4 (utils/dsc.js -> leerCurva)
 *   variables -> variables_extraidas del backend (opcional)
 *   color     -> color de la línea (cambia con la clase predicha)
 */
const ZONAS = [
    { desde: -35, hasta: 0, nombre: "Fría", color: "#dbeafe" },
    { desde: 0, hasta: 100, nombre: "Media", color: "#f3f4f6" },
    { desde: 100, hasta: 200, nombre: "Caliente", color: "#fee2e2" },
];

const fmt = (v, d = 2) => Number(v).toFixed(d).replace(".", ",");

export default function CurvaDSC({ puntos, variables, color = "#d97706" }) {
    const [vista, setVista] = useState("corregida");

    const datos = useMemo(() => {
        if (!puntos?.length) return [];
        const base = vista === "corregida" ? corregirLineaBase(puntos) : puntos;
        return reducirPuntos(base);
    }, [puntos, vista]);

    if (!datos.length) {
        return (
            <div className="flex h-full min-h-[320px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 text-center text-gray-400">
                <BsGraphDown className="mb-2 h-10 w-10" />
                <p className="font-medium">Aquí verás la curva DSC</p>
                <p className="text-sm">Selecciona un archivo para ver su vista previa</p>
            </div>
        );
    }

    return (
        <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h3 className="font-semibold text-gray-800">Curva DSC · calentamiento</h3>
                    <p className="text-xs text-gray-500">
                        Flujo de calor (mW/mg) frente a temperatura (°C)
                    </p>
                </div>
                {/* Selector de vista */}
                <div className="flex rounded-lg bg-gray-100 p-1 text-sm">
                    {[
                        ["corregida", "Línea base corregida"],
                        ["original", "Señal original"],
                    ].map(([clave, texto]) => (
                        <button
                            key={clave}
                            type="button"
                            onClick={() => setVista(clave)}
                            className={`rounded-md px-3 py-1 transition ${
                                vista === clave
                                    ? "bg-white font-medium text-gray-800 shadow"
                                    : "text-gray-500 hover:text-gray-700"
                            }`}
                        >
                            {texto}
                        </button>
                    ))}
                </div>
            </div>

            <div className="h-[320px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={datos} margin={{ top: 12, right: 16, bottom: 20, left: 4 }}>
                        {ZONAS.map((z) => (
                            <ReferenceArea
                                key={z.nombre}
                                x1={z.desde}
                                x2={z.hasta}
                                fill={z.color}
                                fillOpacity={0.5}
                                ifOverflow="hidden"
                                label={{
                                    value: `Zona ${z.nombre.toLowerCase()}`,
                                    position: "insideBottom",
                                    fill: "#9ca3af",
                                    fontSize: 11,
                                }}
                            />
                        ))}
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                        <XAxis
                            dataKey="T"
                            type="number"
                            domain={[-35, 200]}
                            ticks={[-25, 0, 25, 50, 75, 100, 125, 150, 175, 200]}
                            tick={{ fontSize: 12 }}
                            label={{ value: "Temperatura (°C)", position: "insideBottom", offset: -12, fontSize: 12 }}
                        />
                        <YAxis
                            tick={{ fontSize: 12 }}
                            width={52}
                            tickFormatter={(v) => fmt(v, 1)}
                        />
                        <Tooltip
                            formatter={(v) => [`${fmt(v, 3)} mW/mg`, "DSC"]}
                            labelFormatter={(t) => `${fmt(t, 1)} °C`}
                        />
                        {variables?.T_onset != null && (
                            <ReferenceLine
                                x={variables.T_onset}
                                stroke="#059669"
                                strokeDasharray="5 4"
                                label={{ value: `Onset ${fmt(variables.T_onset, 1)} °C`, position: "insideTopRight", fill: "#059669", fontSize: 11 }}
                            />
                        )}
                        {variables?.T_pico != null && (
                            <ReferenceLine
                                x={variables.T_pico}
                                stroke="#dc2626"
                                strokeDasharray="5 4"
                                label={{ value: `Pico ${fmt(variables.T_pico, 1)} °C`, position: "insideTopLeft", fill: "#dc2626", fontSize: 11 }}
                            />
                        )}
                        <Line
                            type="monotone"
                            dataKey="dsc"
                            stroke={color}
                            strokeWidth={2}
                            dot={false}
                            isAnimationActive
                            animationDuration={900}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
            {vista === "corregida" && (
                <p className="mt-1 text-xs text-gray-400">
                    Vista aproximada: se resta la recta ajustada entre -35 y 90 °C, como hace el extractor antes de medir.
                </p>
            )}
        </div>
    );
}
