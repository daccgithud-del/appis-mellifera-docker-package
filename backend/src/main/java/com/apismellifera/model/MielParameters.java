package com.apismellifera.model;

/**
 * Modelo de datos para los parámetros de calidad de la miel
 */
public class MielParameters {
    private final double hmf;
    private final double pH;
    private final double acidez;
    private final double humedad;

    public MielParameters(double hmf, double pH, double acidez, double humedad) {
        this.hmf = hmf;
        this.pH = pH;
        this.acidez = acidez;
        this.humedad = humedad;
    }

    /**
     * Convierte los parámetros a un array de floats para el modelo
     */
    public float[] toModelInputArray() {
        return new float[]{
                (float) hmf,
                (float) pH,
                (float) acidez,
                (float) humedad
        };
    }

    // Getters
    public double getHmf() {
        return hmf;
    }

    public double getPH() {
        return pH;
    }

    public double getAcidez() {
        return acidez;
    }

    public double getHumedad() {
        return humedad;
    }

    @Override
    public String toString() {
        return "MielParameters{" +
                "hmf=" + hmf +
                ", pH=" + pH +
                ", acidez=" + acidez +
                ", humedad=" + humedad +
                '}';
    }
}