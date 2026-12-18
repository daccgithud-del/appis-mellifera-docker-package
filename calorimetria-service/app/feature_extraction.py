# ==============================================================================
# extractor_dsc.py  ·  EXTRACTOR UNIFICADO DE VARIABLES (versión 1)
# Proyecto: ML para clasificar la calidad de la miel de Apis mellifera con DSC
# Autores : Diego Andrés Castillo Contreras y Mauricio José Villamizar Villamizar
#
# QUÉ HACE
#   Convierte el texto de un archivo .txt exportado por el NETZSCH DSC 214 Polyma en las
#   9 variables térmicas que usa el modelo. Es la ÚNICA definición de las variables del
#   proyecto: la usan igual el entrenamiento (entrenar_modelo_plataforma.py) y la
#   plataforma APIS Melifera (calorimetria-service/app/feature_extraction.py).
#   Si se cambia algo aquí, hay que volver a entrenar el modelo.
#
# POR QUÉ EXISTE
#   El dataset entregado (features_modelo1_final.csv) no venía con el procedimiento que lo
#   generó, y la ingeniería inversa mostró que no se puede reproducir con las curvas .txt
#   disponibles. Por eso se definió este extractor propio, documentado y reproducible.
#
# PASOS
#   1. Leer solo el segmento 4 (calentamiento de -35 a 200 °C a 20 K/min).
#   2. Llevar la curva a una malla uniforme de 0,1 °C (np.arange(-35, 200, 0.1)).
#   3. Suavizar con Savitzky-Golay (ventana 21, orden 3) para quitar ruido.
#   4. Corregir la línea base: restar la recta ajustada entre -35 y 90 °C, que representa la
#      deriva del equipo (el procedimiento estándar en DSC antes de medir picos y áreas).
#   5. Calcular las 9 variables sobre la curva corregida.
# ==============================================================================
import math
import numpy as np
import pandas as pd
from scipy.signal import savgol_filter
from scipy.stats import skew

VERSION = "extractor_dsc v1"
SEGMENTO_CALENTAMIENTO = 4          # segmento -35 °C -> 200 °C
PASO_MALLA = 0.1                    # °C entre puntos de la malla uniforme
VENTANA_SUAVIZADO = 21              # puntos de la ventana Savitzky-Golay (impar)
ZONA_LINEA_BASE = (-35, 90)         # tramo sin picos usado para estimar la deriva del equipo
ZONA_PICO = (100, 170)              # donde se busca el pico endotérmico principal
ZONA_PENDIENTE = (-35, 43)          # zona fría (transición vítrea)
ZONA_BASE_ONSET = (85, 95)          # tramo plano antes del pico para el onset
LIMITES_AREAS = (0, 100)            # fría [-35, 0) · media [0, 100) · caliente [100, 200]
VARIABLES = ["T_pico", "profundidad_pico", "ancho_pico", "T_onset", "pendiente_Tg",
             "area_fria", "area_media", "area_caliente", "asimetria"]


class FeatureExtractionError(Exception):
    """El archivo no se pudo leer o la curva no permite calcular las variables."""


def leer_calentamiento(texto: str) -> pd.DataFrame:
    """Filas numéricas del segmento de calentamiento (columnas: T, tiempo, dsc, sens, segmento)."""
    filas = []
    for linea in texto.splitlines():
        linea = linea.strip()
        if not linea or linea.startswith("#"):
            continue
        valores = linea.replace(",", ".").split()
        if len(valores) < 5:
            continue
        try:
            filas.append([float(v) for v in valores[:5]])
        except ValueError:
            continue
    if not filas:
        raise FeatureExtractionError("No se pudieron leer puntos numéricos de la curva DSC.")
    datos = pd.DataFrame(filas, columns=["T", "tiempo", "dsc", "sensibilidad", "segmento"])
    cal = datos[datos["segmento"] == SEGMENTO_CALENTAMIENTO]
    if cal.empty:
        raise FeatureExtractionError(
            f"El archivo no tiene el segmento {SEGMENTO_CALENTAMIENTO} (calentamiento -35 -> 200 °C).")
    if cal["T"].min() > -30 or cal["T"].max() < 190:
        raise FeatureExtractionError(
            f"El calentamiento no cubre de -35 a 200 °C (va de {cal['T'].min():.1f} a {cal['T'].max():.1f} °C).")
    return cal.sort_values("T").reset_index(drop=True)


def curva_corregida(cal: pd.DataFrame):
    """Malla de 0,1 °C, suavizado y corrección de línea base. Devuelve (T, y)."""
    T0, y0 = cal["T"].values, cal["dsc"].values
    T = np.arange(-35.0, 200.0 + 1e-9, PASO_MALLA)
    T = T[(T >= T0.min()) & (T <= T0.max())]
    y = savgol_filter(np.interp(T, T0, y0), VENTANA_SUAVIZADO, 3)
    zb = (T >= ZONA_LINEA_BASE[0]) & (T <= ZONA_LINEA_BASE[1])
    pendiente, intercepto = np.polyfit(T[zb], y[zb], 1)
    return T, y - (pendiente * T + intercepto)


def calcular_variables(T: np.ndarray, y: np.ndarray) -> dict:
    """Las 9 variables a partir de la curva corregida."""
    # Pico endotérmico principal
    zp = (T >= ZONA_PICO[0]) & (T <= ZONA_PICO[1])
    i = np.where(zp)[0][np.argmin(y[zp])]
    T_pico, profundidad = T[i], y[i]
    # Ancho a media altura
    ref = y.mean()
    media_altura = ref + (profundidad - ref) / 2
    debajo = (y < media_altura) & (T > 90) & (T < 180)
    ancho = T[debajo].max() - T[debajo].min() if debajo.any() else np.nan
    # Onset por el método de la tangente
    dy = np.gradient(y, T)
    linea_base = y[(T >= ZONA_BASE_ONSET[0]) & (T <= ZONA_BASE_ONSET[1])].mean()
    antes = (T > ZONA_BASE_ONSET[1]) & (T < T_pico)
    if antes.sum() > 2:
        j = np.where(antes)[0][np.argmin(dy[antes])]
        T_onset = T[j] + (linea_base - y[j]) / dy[j] if dy[j] != 0 else np.nan
    else:
        T_onset = np.nan
    # Pendiente de la zona fría
    zf = (T >= ZONA_PENDIENTE[0]) & (T <= ZONA_PENDIENTE[1])
    pendiente_Tg = np.polyfit(T[zf], y[zf], 1)[0]
    # Áreas por tramos, cada una respecto a la recta que une sus extremos
    def area(desde, hasta):
        m = (T >= desde) & (T < hasta)
        t, yy = T[m], y[m]
        base = yy[0] + (yy[-1] - yy[0]) * (t - t[0]) / (t[-1] - t[0])
        return np.trapezoid(yy - base, t)
    return {
        "T_pico": round(float(T_pico), 2),
        "profundidad_pico": float(profundidad),
        "ancho_pico": round(float(ancho), 2),
        "T_onset": round(float(T_onset), 2),
        "pendiente_Tg": float(pendiente_Tg),
        "area_fria": float(area(-np.inf, LIMITES_AREAS[0])),
        "area_media": float(area(LIMITES_AREAS[0], LIMITES_AREAS[1])),
        "area_caliente": float(area(LIMITES_AREAS[1], np.inf)),
        "asimetria": float(skew(y)),
    }


def extract_features(texto: str) -> dict:
    """Punto de entrada: texto del .txt (ya decodificado en Latin-1) -> 9 variables."""
    T, y = curva_corregida(leer_calentamiento(texto))
    variables = calcular_variables(T, y)
    faltan = [k for k, v in variables.items() if math.isnan(v)]
    if faltan:
        raise FeatureExtractionError(
            f"No se pudieron calcular: {', '.join(faltan)}. Revisa que la curva esté completa.")
    return variables


def extraer_de_archivo(ruta: str) -> dict:
    """Atajo para el entrenamiento: lee el archivo en Latin-1 y extrae las variables."""
    with open(ruta, "rb") as f:
        return extract_features(f.read().decode("ISO-8859-1"))
