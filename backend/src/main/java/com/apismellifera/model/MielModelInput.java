package com.apismellifera.model;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class MielModelInput {

    private float conductividad;
    private float color;
    private float humedad;
    private float ph;
    private float cenizas;

    /**
     * ⚠️ Orden EXACTO esperado por el modelo ONNX
     */
    public float[] toModelInputArray() {
        return new float[]{
                conductividad,
                color,
                humedad,
                ph,
                cenizas
        };
    }
}