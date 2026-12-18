import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiInfo, FiChevronDown } from "react-icons/fi";
import { BsThermometerHalf } from "react-icons/bs";
import { Button, addToast } from "@heroui/react";
import ResultadoCalorimetria from "../components/ResultadoCalorimetria";
import ZonaArchivo from "../components/calorimetria/ZonaArchivo";
import CurvaDSC from "../components/calorimetria/CurvaDSC";
import PasosAnalisis from "../components/calorimetria/PasosAnalisis";
import { claseInfo } from "../components/calorimetria/infoCalorimetria";
import { evaluateCalorimetria } from "../api/calorimetriaApi";
import {
    METADATA_LABELS,
    leerEncabezado,
    leerCurva,
    validarCurva,
} from "../utils/dsc";

/**
 * Vista del análisis por Calorimetría Diferencial de Barrido (DSC).
 *
 * Flujo para el usuario:
 *   1. Arrastra o elige el .txt  -> se lee EN EL NAVEGADOR: encabezado + curva
 *      (vista previa inmediata y validación antes de gastar una petición).
 *   2. Pulsa "Analizar"          -> se envía a Spring -> FastAPI, que extrae
 *      las 9 variables y clasifica con el SVM (LDA).
 *   3. Se muestran los pasos mientras espera y luego el resultado animado,
 *      con T_onset y T_pico marcados sobre la curva.
 *
 * Componentes que usa (carpeta components/calorimetria):
 *   ZonaArchivo (opción 1) · CurvaDSC (opción 2) · PasosAnalisis (opción 3)
 *   y ResultadoCalorimetria (opciones 4 y 5).
 */

// Tiempo mínimo que se ven los pasos, para que la animación no "parpadee"
// cuando el servidor responde muy rápido.
const DURACION_MINIMA_MS = 1600;

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

export default function AnalyzeCalorimetria() {
    const [archivo, setArchivo] = useState(null);
    const [metadata, setMetadata] = useState(null);
    const [curva, setCurva] = useState([]);
    const [paso, setPaso] = useState(0); // 0 nada · 1-3 en curso · 4 listo
    const [analizando, setAnalizando] = useState(false);
    const [resultado, setResultado] = useState(null);
    const [error, setError] = useState("");

    const resultadoRef = useRef(null);
    const temporizadores = useRef([]);

    // Limpia los temporizadores si el usuario sale de la página a mitad de un análisis.
    useEffect(() => () => temporizadores.current.forEach(clearTimeout), []);

    // Al llegar el resultado, desplaza la página hasta él.
    useEffect(() => {
        if (resultado && resultadoRef.current) {
            resultadoRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    }, [resultado]);

    const reiniciar = () => {
        setArchivo(null);
        setMetadata(null);
        setCurva([]);
        setPaso(0);
        setResultado(null);
        setError("");
    };

    // Paso local: leer el archivo en el navegador (Latin-1, como lo exporta el NETZSCH).
    const alSeleccionar = (file) => {
        reiniciar();
        setArchivo(file);
        const lector = new FileReader();
        lector.onload = (e) => {
            const texto = e.target.result;
            setMetadata(leerEncabezado(texto));
            const puntos = leerCurva(texto);
            const problema = validarCurva(puntos);
            if (problema) {
                setError(problema);
                setCurva([]);
            } else {
                setCurva(puntos);
            }
        };
        lector.onerror = () => setError("No se pudo leer el archivo en el navegador.");
        lector.readAsText(file, "ISO-8859-1");
    };

    const analizar = async (e) => {
        e.preventDefault();
        if (!archivo) {
            setError("Primero selecciona el archivo .txt del DSC.");
            return;
        }
        if (!curva.length) return; // ya hay un error de validación visible

        setAnalizando(true);
        setError("");
        setResultado(null);

        // Paso 1 ya ocurrió al leer el archivo; se muestra un instante y avanza.
        setPaso(1);
        temporizadores.current = [
            setTimeout(() => setPaso(2), 400),
            setTimeout(() => setPaso(3), 1000),
        ];
        const inicio = Date.now();

        try {
            const respuesta = await evaluateCalorimetria(archivo);
            await esperar(Math.max(0, DURACION_MINIMA_MS - (Date.now() - inicio)));
            temporizadores.current.forEach(clearTimeout);
            setPaso(4);
            setResultado(respuesta);
            const info = claseInfo(respuesta?.data?.clase_predicha);
            addToast({
                title: "Análisis completado",
                description: `Resultado: ${info.label}`,
                color: respuesta?.data?.clase_predicha === "miel" ? "success" : "warning",
            });
        } catch (err) {
            temporizadores.current.forEach(clearTimeout);
            setError(err.message || "Error al procesar el archivo. Inténtalo de nuevo.");
            addToast({ title: "No se pudo analizar", description: err.message, color: "danger" });
        } finally {
            setAnalizando(false);
        }
    };

    const colorCurva = resultado ? claseInfo(resultado.data?.clase_predicha).color : "#d97706";

    return (
        <div className="mx-auto max-w-7xl space-y-4">
            {/* Encabezado de la página */}
            <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-3 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-500 px-6 py-5 text-white shadow"
            >
                <BsThermometerHalf className="h-9 w-9 shrink-0" />
                <div>
                    <h1 className="text-2xl font-bold">Calorimetría DSC · Calidad de la miel</h1>
                    <p className="text-sm text-amber-50">
                        Sube la curva del equipo y el modelo SVM (LDA) dirá si es miel, jarabe o una mezcla.
                    </p>
                </div>
            </motion.div>

            <div className="grid gap-4 lg:grid-cols-5">
                {/* Columna izquierda: archivo y pasos */}
                <div className="rounded-2xl bg-white p-6 shadow-md lg:col-span-2">
                    <form onSubmit={analizar}>
                        <ZonaArchivo
                            archivo={archivo}
                            onSeleccion={alSeleccionar}
                            onError={(m) => {
                                reiniciar();
                                setError(m);
                            }}
                            onQuitar={reiniciar}
                            deshabilitado={analizando}
                        />

                        {/* Datos del encabezado del archivo */}
                        <AnimatePresence>
                            {metadata && Object.keys(metadata).length > 0 && (
                                <motion.dl
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="mt-4 grid grid-cols-[auto,1fr] gap-x-3 gap-y-1 overflow-hidden rounded-xl bg-gray-50 p-3 text-sm"
                                >
                                    {Object.entries(metadata).map(([clave, valor]) => (
                                        <div key={clave} className="contents">
                                            <dt className="text-gray-500">{METADATA_LABELS[clave]}</dt>
                                            <dd className="truncate font-medium text-gray-800" title={valor}>
                                                {valor}
                                            </dd>
                                        </div>
                                    ))}
                                </motion.dl>
                            )}
                        </AnimatePresence>

                        <Button
                            type="submit"
                            isDisabled={!curva.length || analizando}
                            isLoading={analizando}
                            className="mt-4 w-full rounded-lg bg-amber-400 py-2 font-bold text-gray-900"
                        >
                            {analizando ? "Analizando..." : "Analizar muestra"}
                        </Button>
                    </form>

                    <AnimatePresence>
                        {error && (
                            <motion.p
                                initial={{ opacity: 0, y: -4 }}
                                animate={{ opacity: 1, y: 0, x: [0, -6, 6, -4, 4, 0] }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.4 }}
                                className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700"
                            >
                                {error}
                            </motion.p>
                        )}
                    </AnimatePresence>

                    <PasosAnalisis paso={paso} error={Boolean(error) && paso > 0 && paso < 4} />

                    {/* Ayuda plegable sobre el formato */}
                    <details className="group mt-5 rounded-xl border border-blue-100 bg-blue-50 p-3 text-sm text-gray-700">
                        <summary className="flex cursor-pointer list-none items-center justify-between font-medium text-blue-800">
                            <span className="flex items-center gap-1">
                                <FiInfo /> ¿Qué archivo debo subir?
                            </span>
                            <FiChevronDown className="transition group-open:rotate-180" />
                        </summary>
                        <p className="mb-2 mt-2">
                            El export ASCII (.txt) del NETZSCH DSC 214 Polyma con el programa completo:
                            el modelo usa el segmento 4, calentamiento de -35 a 200 °C a 20 K/min.
                        </p>
                        <pre className="overflow-x-auto rounded bg-white p-2 text-xs text-gray-600">
{`#IDENTITY:      Muestra 001
#INSTRUMENT:    NETZSCH DSC 214 Polyma
#SEG. 4:        -35°C/20,0(K/min)/200°C
##Temp./°C  Time/min  DSC/(mW/mg)  Sensit.  Segment
 -35.0      ...       -0.1234      ...      4`}
                        </pre>
                    </details>
                </div>

                {/* Columna derecha: curva */}
                <div className="rounded-2xl bg-white p-6 shadow-md lg:col-span-3">
                    <CurvaDSC
                        puntos={curva}
                        variables={resultado?.data?.variables_extraidas}
                        color={colorCurva}
                    />
                </div>
            </div>

            <div ref={resultadoRef} className="scroll-mt-4">
                {resultado && <ResultadoCalorimetria respuesta={resultado} onNuevo={reiniciar} />}
            </div>
        </div>
    );
}
