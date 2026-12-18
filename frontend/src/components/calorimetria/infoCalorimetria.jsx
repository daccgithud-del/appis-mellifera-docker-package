import {
    BsGraphDown,
    BsArrowsExpand,
    BsArrowsAngleExpand,
    BsSkipStart,
    BsSnow,
    BsThermometerSnow,
    BsThermometerHalf,
    BsThermometerHigh,
    BsShuffle,
} from "react-icons/bs";

/**
 * Información que la interfaz necesita de cada clase y de cada variable.
 * Las descripciones siguen exactamente lo que calcula el extractor
 * (calorimetria-service/app/feature_extraction.py), para que lo que lee el
 * usuario coincida con lo que realmente usa el modelo.
 */

export const CLASE_INFO = {
    miel: {
        label: "Miel auténtica",
        corto: "Miel",
        color: "#d97706",
        fondo: "#fffbeb",
        mensaje: "La curva térmica corresponde a miel sin adulterar.",
    },
    jarabe: {
        label: "Jarabe",
        corto: "Jarabe",
        color: "#2563eb",
        fondo: "#eff6ff",
        mensaje: "La curva térmica se parece a la de un jarabe de azúcar, no a la de una miel.",
    },
    mezcla: {
        label: "Mezcla (miel + jarabe)",
        corto: "Mezcla",
        color: "#7c3aed",
        fondo: "#f5f3ff",
        mensaje: "La curva térmica muestra rasgos de miel y de jarabe al mismo tiempo.",
    },
};

export const claseInfo = (clase) =>
    CLASE_INFO[clase] || {
        label: clase,
        corto: clase,
        color: "#6b7280",
        fondo: "#f9fafb",
        mensaje: "",
    };

/** Las 9 variables, en el mismo orden que usa el modelo. */
export const VARIABLE_INFO = {
    T_pico: {
        nombre: "Temperatura del pico",
        unidad: "°C",
        decimales: 1,
        icono: BsGraphDown,
        descripcion:
            "Temperatura del punto más bajo de la curva entre 100 y 170 °C: el pico endotérmico principal, donde los azúcares absorben más calor.",
    },
    profundidad_pico: {
        nombre: "Profundidad del pico",
        unidad: "mW/mg",
        decimales: 3,
        icono: BsArrowsExpand,
        descripcion:
            "Valor de la señal en el pico, después de corregir la línea base. Más negativo significa un pico más intenso.",
    },
    ancho_pico: {
        nombre: "Ancho del pico",
        unidad: "°C",
        decimales: 1,
        icono: BsArrowsAngleExpand,
        descripcion:
            "Ancho del pico a media altura: cuántos grados dura la absorción de calor principal.",
    },
    T_onset: {
        nombre: "Temperatura de inicio (onset)",
        unidad: "°C",
        decimales: 1,
        icono: BsSkipStart,
        descripcion:
            "Temperatura a la que empieza el pico, calculada con el método de la tangente sobre la línea base de 85 a 95 °C.",
    },
    pendiente_Tg: {
        nombre: "Pendiente zona vítrea",
        unidad: "mW/(mg·°C)",
        decimales: 5,
        icono: BsSnow,
        descripcion:
            "Pendiente de la curva entre -35 y 43 °C, la zona de la transición vítrea de la miel.",
    },
    area_fria: {
        nombre: "Área zona fría",
        unidad: "mW·°C/mg",
        decimales: 3,
        icono: BsThermometerSnow,
        descripcion:
            "Área entre la curva y la recta que une sus extremos, de -35 a 0 °C.",
    },
    area_media: {
        nombre: "Área zona media",
        unidad: "mW·°C/mg",
        decimales: 3,
        icono: BsThermometerHalf,
        descripcion:
            "Área entre la curva y la recta que une sus extremos, de 0 a 100 °C.",
    },
    area_caliente: {
        nombre: "Área zona caliente",
        unidad: "mW·°C/mg",
        decimales: 3,
        icono: BsThermometerHigh,
        descripcion:
            "Área entre la curva y la recta que une sus extremos, de 100 a 200 °C. Incluye el pico principal.",
    },
    asimetria: {
        nombre: "Asimetría",
        unidad: "",
        decimales: 3,
        icono: BsShuffle,
        descripcion:
            "Coeficiente de asimetría de toda la curva corregida: indica hacia qué lado se cargan los valores de la señal.",
    },
};

/**
 * Compara un valor con el rango de las 72 muestras reales del entrenamiento.
 * El backend avisa cuando el valor sale más de un 10 % del ancho del rango.
 */
export function estadoRango(valor, rango) {
    if (!rango) return null;
    const [lo, hi] = rango;
    const margen = 0.1 * (hi - lo);
    let estado = "dentro";
    if (valor < lo || valor > hi) estado = "cerca";
    if (valor < lo - margen || valor > hi + margen) estado = "fuera";
    // Posición (0 a 1) del valor dentro de una barra que incluye el margen.
    const posicion = Math.min(
        1,
        Math.max(0, (valor - (lo - margen)) / (hi - lo + 2 * margen)),
    );
    const inicio = margen / (hi - lo + 2 * margen);
    return { estado, posicion, inicio, fin: 1 - inicio, lo, hi };
}

export const ESTADO_RANGO = {
    dentro: { texto: "Dentro del rango", clase: "bg-green-100 text-green-800" },
    cerca: { texto: "En el borde", clase: "bg-yellow-100 text-yellow-800" },
    fuera: { texto: "Fuera del rango", clase: "bg-red-100 text-red-800" },
};

/** Formatea un número con coma decimal, como se escribe en Colombia. */
export function formatearNumero(valor, decimales = 2) {
    if (typeof valor !== "number" || Number.isNaN(valor)) return String(valor);
    const abs = Math.abs(valor);
    const texto =
        abs !== 0 && (abs < 1e-3 || abs >= 1e5)
            ? valor.toExponential(2)
            : valor.toFixed(decimales);
    return texto.replace(".", ",");
}
