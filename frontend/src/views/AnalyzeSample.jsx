import { useState } from "react";
import { useDispatch } from "react-redux";
import { motion } from "framer-motion";
import { Button, addToast } from "@heroui/react";
import { GoBeaker } from "react-icons/go";
import ResultadoAnalisisMiel from "../components/ResultadoAnalisisMiel";
import ZonaArchivo from "../components/calorimetria/ZonaArchivo";
import { evaluateSampleAsync } from "../Redux/sample/sampleAsyncActions";

/**
 * Vista "Análisis fisicoquímico": evalúa pH, acidez, humedad y HMF de un Excel o
 * CSV con el modelo del Codex Alimentarius (corre en Spring con ONNX).
 *
 * Reutiliza ZonaArchivo (la misma de Calorimetría) para arrastrar y soltar.
 */
export default function AnalizeSample() {
    const [archivo, setArchivo] = useState(null);
    const [analizando, setAnalizando] = useState(false);
    const [resultado, setResultado] = useState(null);
    const [error, setError] = useState("");
    const dispatch = useDispatch();

    const reiniciar = () => {
        setArchivo(null);
        setResultado(null);
        setError("");
    };

    const analizar = async (e) => {
        e.preventDefault();
        if (!archivo) {
            setError("Primero selecciona el archivo Excel o CSV.");
            return;
        }
        setAnalizando(true);
        setError("");
        setResultado(null);

        const formData = new FormData();
        formData.append("archivo", archivo);
        const accion = await dispatch(evaluateSampleAsync(formData));

        // createAsyncThunk no lanza errores: hay que revisar si fue "rejected".
        if (evaluateSampleAsync.rejected.match(accion)) {
            const mensaje = accion.payload || "Error al analizar el archivo.";
            setError(mensaje);
            addToast({ title: "No se pudo analizar", description: mensaje, color: "danger" });
        } else {
            setResultado(accion.payload);
            const cumple = accion.payload?.data?.resultadoModelo === 1;
            addToast({
                title: "Análisis completado",
                description: cumple ? "La miel CUMPLE" : "La miel NO CUMPLE",
                color: cumple ? "success" : "danger",
            });
        }
        setAnalizando(false);
    };

    return (
        <div className="mx-auto max-w-5xl space-y-4">
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mx-auto max-w-md rounded-2xl bg-white p-6 shadow-md"
            >
                <div className="mb-4 flex items-center justify-center gap-2">
                    <GoBeaker className="h-7 w-7 text-amber-500" />
                    <h2 className="text-center text-2xl font-bold">Análisis fisicoquímico</h2>
                </div>
                <p className="mb-4 text-center text-sm text-gray-500">
                    Sube el Excel o CSV con pH, acidez, humedad y HMF.
                </p>

                <form onSubmit={analizar}>
                    <ZonaArchivo
                        archivo={archivo}
                        onSeleccion={(f) => {
                            reiniciar();
                            setArchivo(f);
                        }}
                        onError={(m) => {
                            reiniciar();
                            setError(m);
                        }}
                        onQuitar={reiniciar}
                        deshabilitado={analizando}
                        extensiones={[".xlsx", ".xls", ".csv"]}
                        texto="Arrastra aquí el Excel o CSV"
                    />
                    <Button
                        type="submit"
                        isDisabled={!archivo || analizando}
                        isLoading={analizando}
                        className="mt-4 w-full rounded-lg bg-amber-400 py-2 font-bold text-gray-900"
                    >
                        {analizando ? "Analizando..." : "Analizar muestra"}
                    </Button>
                </form>

                {error && (
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1, x: [0, -6, 6, -4, 4, 0] }}
                        transition={{ duration: 0.4 }}
                        className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700"
                    >
                        {error}
                    </motion.p>
                )}
            </motion.div>

            {resultado && <ResultadoAnalisisMiel respuesta={resultado} onNuevo={reiniciar} />}
        </div>
    );
}
