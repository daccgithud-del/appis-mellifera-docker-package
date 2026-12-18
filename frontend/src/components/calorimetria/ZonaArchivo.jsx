import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiUploadCloud, FiFileText, FiX } from "react-icons/fi";
import { formatearTamano } from "../../utils/dsc";

const TAMANO_MAXIMO = 5 * 1024 * 1024; // 5 MB (un export normal pesa ~400 KB)

/**
 * OPCIÓN 1 · Zona para arrastrar y soltar el archivo .txt.
 *
 * Funciona de dos formas: arrastrando el archivo encima o haciendo clic para
 * abrir el explorador. Antes de aceptar el archivo valida la extensión y el
 * tamaño, así el usuario se entera del error sin esperar al servidor.
 *
 * Props:
 *   archivo      -> File seleccionado (o null)
 *   onSeleccion  -> (File) => void   cuando el archivo es válido
 *   onError      -> (mensaje) => void cuando no lo es
 *   onQuitar     -> () => void       al pulsar la X
 *   deshabilitado-> true mientras se analiza
 *   extensiones  -> extensiones aceptadas (por defecto [".txt"])
 *   texto        -> mensaje principal de la zona
 *
 * También la usa la pantalla "Análisis fisicoquímico" (Excel/CSV).
 */
export default function ZonaArchivo({
    archivo,
    onSeleccion,
    onError,
    onQuitar,
    deshabilitado,
    extensiones = [".txt"],
    texto = "Arrastra aquí el archivo .txt del DSC",
}) {
    const [arrastrando, setArrastrando] = useState(false);
    const inputRef = useRef(null);

    const revisar = (file) => {
        if (!file) return;
        const nombre = file.name.toLowerCase();
        if (!extensiones.some((ext) => nombre.endsWith(ext))) {
            onError(`"${file.name}" no es un archivo válido. Formatos aceptados: ${extensiones.join(", ")}`);
            return;
        }
        if (file.size > TAMANO_MAXIMO) {
            onError(`El archivo pesa ${formatearTamano(file.size)}; el máximo es 5 MB.`);
            return;
        }
        onSeleccion(file);
    };

    // Eventos de arrastre: preventDefault evita que el navegador abra el archivo.
    const alEntrar = (e) => {
        e.preventDefault();
        if (!deshabilitado) setArrastrando(true);
    };
    const alSalir = (e) => {
        e.preventDefault();
        setArrastrando(false);
    };
    const alSoltar = (e) => {
        e.preventDefault();
        setArrastrando(false);
        if (!deshabilitado) revisar(e.dataTransfer.files?.[0]);
    };

    return (
        <div>
            <input
                ref={inputRef}
                type="file"
                accept={extensiones.join(",")}
                className="hidden"
                onChange={(e) => {
                    revisar(e.target.files?.[0]);
                    e.target.value = ""; // permite volver a elegir el mismo archivo
                }}
            />

            <AnimatePresence mode="wait">
                {!archivo ? (
                    <motion.div
                        key="zona"
                        role="button"
                        tabIndex={0}
                        onClick={() => !deshabilitado && inputRef.current?.click()}
                        onKeyDown={(e) =>
                            (e.key === "Enter" || e.key === " ") &&
                            inputRef.current?.click()
                        }
                        onDragOver={alEntrar}
                        onDragEnter={alEntrar}
                        onDragLeave={alSalir}
                        onDrop={alSoltar}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{
                            opacity: 1,
                            y: 0,
                            scale: arrastrando ? 1.02 : 1,
                        }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.2 }}
                        className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors ${
                            arrastrando
                                ? "border-amber-500 bg-amber-50"
                                : "border-gray-300 bg-gray-50 hover:border-amber-400 hover:bg-amber-50/50"
                        }`}
                    >
                        <motion.div
                            animate={{ y: arrastrando ? -6 : 0 }}
                            transition={{ type: "spring", stiffness: 300 }}
                        >
                            <FiUploadCloud
                                className={`mb-2 h-10 w-10 ${arrastrando ? "text-amber-500" : "text-gray-400"}`}
                            />
                        </motion.div>
                        <p className="font-medium text-gray-700">
                            {arrastrando
                                ? "Suelta el archivo aquí"
                                : texto}
                        </p>
                        <p className="mt-1 text-sm text-gray-500">
                            o <span className="font-medium text-amber-600 underline">haz clic para buscarlo</span>
                        </p>
                    </motion.div>
                ) : (
                    <motion.div
                        key="archivo"
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        transition={{ duration: 0.2 }}
                        className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3"
                    >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-100">
                            <FiFileText className="h-5 w-5 text-amber-700" />
                        </div>
                        <div className="min-w-0 grow">
                            <p className="truncate font-medium text-gray-800" title={archivo.name}>
                                {archivo.name}
                            </p>
                            <p className="text-xs text-gray-500">
                                {formatearTamano(archivo.size)}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={onQuitar}
                            disabled={deshabilitado}
                            className="rounded-full p-1.5 text-gray-500 hover:bg-amber-100 hover:text-gray-800 disabled:opacity-40"
                            aria-label="Quitar archivo"
                        >
                            <FiX className="h-5 w-5" />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
