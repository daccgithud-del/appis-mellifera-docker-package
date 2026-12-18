from pydantic import BaseModel


class PrediccionResponse(BaseModel):
    archivo: str
    clase_predicha: str
    probabilidades: dict[str, float]      # confianza de cada clase (softmax de la puntuación del SVM)
    variables_extraidas: dict[str, float]
    advertencia: str | None = None
    rangos_entrenamiento: dict[str, list[float]] | None = None   
