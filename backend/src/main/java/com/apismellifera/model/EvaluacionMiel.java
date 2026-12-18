package com.apismellifera.model;

/**
 * Modelo para el resultado de evaluación de la miel
 */
public class EvaluacionMiel {
    private final String evaluacionDetallada;
    private final boolean cumpleEstandar;

    public EvaluacionMiel(String evaluacionDetallada, boolean cumpleEstandar) {
        this.evaluacionDetallada = evaluacionDetallada;
        this.cumpleEstandar = cumpleEstandar;
    }

    public String getEvaluacionDetallada() {
        return evaluacionDetallada;
    }

    public boolean isCumpleEstandar() {
        return cumpleEstandar;
    }
}