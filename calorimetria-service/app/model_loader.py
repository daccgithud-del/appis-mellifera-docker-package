"""
Carga del modelo SVM (LDA) entrenado con el extractor unificado (modelo_final_DSC.joblib).

Se carga UNA sola vez al iniciar el servicio. El archivo es un "paquete" (diccionario)
creado por TG/Integracion/entrenar_modelo_plataforma.py con:
  modelo      -> Pipeline: StandardScaler -> LDA (2 ejes) -> StandardScaler -> SVM
  variables   -> las 9 variables en el orden exacto del entrenamiento
  clases, hiperparametros, desempeno_esperado, rangos_reales, extractor, version_sklearn
"""
import warnings
from pathlib import Path

import joblib
import sklearn

_MODEL_PATH = Path(__file__).resolve().parent.parent / "modelo_final_DSC.joblib"

PAQUETE = joblib.load(_MODEL_PATH)
MODEL = PAQUETE["modelo"]
VARIABLES = PAQUETE["variables"]          # se usa el orden guardado, nunca una lista escrita a mano
CLASSES = [str(c) for c in MODEL.classes_]
RANGOS = PAQUETE.get("rangos_reales", {})

if PAQUETE.get("version_sklearn") != sklearn.__version__:
    warnings.warn(f"El modelo se guardó con scikit-learn {PAQUETE.get('version_sklearn')} "
                  f"y el servicio usa {sklearn.__version__}; los resultados podrían cambiar.")
