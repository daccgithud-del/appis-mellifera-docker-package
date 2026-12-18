"""
Servicio de calorimetría DSC de APIS Melifera.

Flujo de /predict:
  1. Leer el .txt (Latin-1, como lo exporta el NETZSCH).
  2. Calcular las 9 variables con el extractor unificado (feature_extraction.py), el MISMO
     que se usó para entrenar el modelo.
  3. Validar la muestra: rechazar las físicamente imposibles y avisar de las inusuales.
  4. Predecir con el SVM (LDA) y calcular la confianza de cada clase.
"""
import numpy as np
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.model_loader import MODEL, VARIABLES, CLASSES, RANGOS, PAQUETE
from app.feature_extraction import extract_features, FeatureExtractionError, VERSION as VERSION_EXTRACTOR
from app.schemas import PrediccionResponse

app = FastAPI(title="Servicio de Calorimetría DSC - Appis Mellifera")

# Quien llama a este servicio es Spring (servidor a servidor), no el navegador.
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])


@app.get("/health")
def health():
    """Usado por el healthcheck de docker-compose."""
    return {"status": "ok", "modelo": PAQUETE.get("nombre"), "extractor": VERSION_EXTRACTOR,
            "variables_esperadas": VARIABLES,
            "desempeno_esperado": PAQUETE.get("desempeno_esperado")}


def validar(v: dict):
    """Errores = muestra físicamente imposible (se rechaza). Avisos = muestra inusual (se clasifica)."""
    errores, avisos = [], []
    if v["profundidad_pico"] >= 0:
        errores.append("el pico de fusión debe ser negativo (profundidad_pico < 0)")
    if v["ancho_pico"] <= 0:
        errores.append("el ancho del pico debe ser positivo")
    if v["T_onset"] > v["T_pico"]:
        errores.append("el inicio del pico (T_onset) no puede ser posterior a su máximo (T_pico)")
    if not 100 <= v["T_pico"] <= 170:
        errores.append("T_pico está fuera del rango físico esperado (100 a 170 °C)")
    for nombre, (lo, hi) in RANGOS.items():
        margen = 0.1 * (hi - lo)
        if not lo - margen <= v[nombre] <= hi + margen:
            avisos.append(f"{nombre} = {v[nombre]:.4g} está fuera del rango visto en el entrenamiento "
                          f"({lo:.4g} a {hi:.4g})")
    return errores, avisos


def confianza(entrada):
    """
    El SVM no tiene probabilidades calibradas (se desactivaron porque con pocos jarabes y mezclas
    contradecían la clase del propio modelo). La confianza se calcula con softmax sobre la
    puntuación de decisión del SVM, así que la clase con mayor confianza siempre es la predicha.
    """
    z = MODEL.decision_function(entrada)[0]
    e = np.exp(z - z.max())
    return e / e.sum()


@app.post("/predict", response_model=PrediccionResponse)
async def predict(file: UploadFile = File(...)):
    contenido = await file.read()
    try:
        texto = contenido.decode("ISO-8859-1")
    except UnicodeDecodeError:
        raise HTTPException(status_code=400, detail="No se pudo leer el archivo como texto. ¿Es un export válido de DSC?")

    try:
        variables = extract_features(texto)
    except FeatureExtractionError as e:
        raise HTTPException(status_code=400, detail=str(e))

    errores, avisos = validar(variables)
    if errores:
        raise HTTPException(status_code=400, detail="Muestra rechazada: " + "; ".join(errores) + ".")

    entrada = np.array([[variables[v] for v in VARIABLES]], dtype=float)   # mismo orden del entrenamiento
    clase = str(MODEL.predict(entrada)[0])
    conf = {c: round(float(p), 4) for c, p in zip(CLASSES, confianza(entrada))}

    mensajes = []
    if clase != "miel":
        mensajes.append(f"POSIBLE ADULTERACIÓN ({clase}): confirmar en laboratorio.")
    mensajes += avisos

    return PrediccionResponse(
        archivo=file.filename,
        clase_predicha=clase,
        probabilidades=conf,              # confianza por clase (suma 1)
        variables_extraidas=variables,
        advertencia=" | ".join(mensajes) if mensajes else None,
        rangos_entrenamiento=RANGOS or None,   # el frontend lo usa para la barra de rango de cada variable
    )
