/**
 * Utilidades para leer en el NAVEGADOR un archivo .txt exportado por el
 * NETZSCH DSC 214 Polyma (el mismo formato que procesa el servicio de
 * calorimetría).
 *
 * Aquí NO se calcula ninguna variable del modelo: eso lo hace solo el
 * extractor del backend (calorimetria-service/app/feature_extraction.py).
 * Este archivo solo sirve para MOSTRAR la curva y los datos del encabezado
 * antes de enviar el archivo.
 */

/** Segmento del programa térmico que usa el modelo: calentamiento -35 -> 200 °C. */
export const SEGMENTO_CALENTAMIENTO = 4;

/** Tramo sin picos que el extractor usa para estimar la deriva del equipo. */
const ZONA_LINEA_BASE = [-35, 90];

/** Claves del encabezado que se muestran, con su etiqueta en español. */
export const METADATA_LABELS = {
    IDENTITY: "Identificación",
    SAMPLE: "Muestra",
    "SAMPLE MASS /mg": "Masa de la muestra (mg)",
    INSTRUMENT: "Instrumento",
    "DATE/TIME": "Fecha / Hora",
};

/**
 * Lee el bloque de encabezado (líneas "#CLAVE: valor") y devuelve solo las
 * claves de METADATA_LABELS. Se detiene en la fila "##" (inicio de la tabla).
 */
export function leerEncabezado(texto) {
    const metadata = {};
    for (const linea of texto.split(/\r?\n/)) {
        if (linea.startsWith("##")) break;
        if (!linea.startsWith("#")) continue;
        const [claveCruda, ...resto] = linea.slice(1).split(":");
        const clave = claveCruda.trim();
        const valor = resto.join(":").trim();
        if (METADATA_LABELS[clave] && valor) metadata[clave] = valor;
    }
    return metadata;
}

/**
 * Extrae los puntos (T, dsc) del segmento de calentamiento.
 * Cada fila de datos tiene: Temp, Tiempo, DSC, Sensibilidad, Segmento.
 * Devuelve un arreglo ordenado por temperatura: [{ T, dsc }, ...]
 */
export function leerCurva(texto) {
    const puntos = [];
    for (const lineaCruda of texto.split(/\r?\n/)) {
        const linea = lineaCruda.trim();
        if (!linea || linea.startsWith("#")) continue;
        const valores = linea.replace(/,/g, ".").split(/\s+/);
        if (valores.length < 5) continue;
        const numeros = valores.slice(0, 5).map(Number);
        if (numeros.some(Number.isNaN)) continue;
        const [T, , dsc, , segmento] = numeros;
        if (segmento === SEGMENTO_CALENTAMIENTO) puntos.push({ T, dsc });
    }
    return puntos.sort((a, b) => a.T - b.T);
}

/**
 * Comprueba que la curva sirva para el modelo (mismas reglas que el backend):
 * debe existir el segmento 4 y cubrir de -35 a 200 °C.
 * Devuelve null si está bien, o un mensaje de error.
 */
export function validarCurva(puntos) {
    if (puntos.length === 0) {
        return "El archivo no tiene el segmento 4 (calentamiento de -35 a 200 °C).";
    }
    const tMin = puntos[0].T;
    const tMax = puntos[puntos.length - 1].T;
    if (tMin > -30 || tMax < 190) {
        return `El calentamiento no cubre de -35 a 200 °C (va de ${tMin.toFixed(1)} a ${tMax.toFixed(1)} °C).`;
    }
    return null;
}

/**
 * Resta la recta ajustada entre -35 y 90 °C (deriva del equipo), igual que
 * el paso 4 del extractor. Es una vista aproximada: el backend además
 * interpola a una malla de 0,1 °C y suaviza antes de corregir.
 */
export function corregirLineaBase(puntos) {
    const zona = puntos.filter(
        (p) => p.T >= ZONA_LINEA_BASE[0] && p.T <= ZONA_LINEA_BASE[1],
    );
    if (zona.length < 2) return puntos;
    // Mínimos cuadrados: y = m*T + b
    const n = zona.length;
    const sx = zona.reduce((s, p) => s + p.T, 0);
    const sy = zona.reduce((s, p) => s + p.dsc, 0);
    const sxx = zona.reduce((s, p) => s + p.T * p.T, 0);
    const sxy = zona.reduce((s, p) => s + p.T * p.dsc, 0);
    const m = (n * sxy - sx * sy) / (n * sxx - sx * sx);
    const b = (sy - m * sx) / n;
    return puntos.map((p) => ({ T: p.T, dsc: p.dsc - (m * p.T + b) }));
}

/** Reduce el número de puntos para que la gráfica sea fluida. */
export function reducirPuntos(puntos, maximo = 800) {
    if (puntos.length <= maximo) return puntos;
    const paso = Math.ceil(puntos.length / maximo);
    return puntos.filter((_, i) => i % paso === 0);
}

/** "400519" -> "391,1 KB" */
export function formatearTamano(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1).replace(".", ",")} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")} MB`;
}
