package com.apismellifera.dto;

import com.apismellifera.model.MielModelInput;
import com.apismellifera.model.MielParameters;
import com.fasterxml.jackson.annotation.JsonInclude;

/**
 * DTO para la respuesta del servicio de evaluación de miel
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public class MielResponseDTO {

    private MielParameters parametros;
    private MielModelInput parametrosModelo;

    private final int resultadoModelo;
    private final String resultadoModeloTexto;
    private final String evaluacionDetallada;
    private final String tipoArchivoProcesado;

    private MielResponseDTO(MielParameters parametros,
                            MielModelInput parametrosModelo,
                            int resultadoModelo,
                            String resultadoModeloTexto,
                            String evaluacionDetallada,
                            String tipoArchivoProcesado) {

        this.parametros = parametros;
        this.parametrosModelo = parametrosModelo;
        this.resultadoModelo = resultadoModelo;
        this.resultadoModeloTexto = resultadoModeloTexto;
        this.evaluacionDetallada = evaluacionDetallada;
        this.tipoArchivoProcesado = tipoArchivoProcesado;
    }

    /* =========================
       FACTORY METHODS
       ========================= */

    public static MielResponseDTO fromParameters(
            MielParameters parametros,
            int resultadoModelo,
            String resultadoModeloTexto,
            String evaluacionDetallada,
            String tipoArchivoProcesado) {

        return new MielResponseDTO(
                parametros,
                null,
                resultadoModelo,
                resultadoModeloTexto,
                evaluacionDetallada,
                tipoArchivoProcesado
        );
    }

    public static MielResponseDTO fromModelInput(
            MielModelInput parametrosModelo,
            int resultadoModelo,
            String resultadoModeloTexto,
            String evaluacionDetallada,
            String tipoArchivoProcesado) {

        return new MielResponseDTO(
                null,
                parametrosModelo,
                resultadoModelo,
                resultadoModeloTexto,
                evaluacionDetallada,
                tipoArchivoProcesado
        );
    }

    /* =========================
       GETTERS
       ========================= */

    public MielParameters getParametros() {
        return parametros;
    }

    public MielModelInput getParametrosModelo() {
        return parametrosModelo;
    }

    public int getResultadoModelo() {
        return resultadoModelo;
    }

    public String getResultadoModeloTexto() {
        return resultadoModeloTexto;
    }

    public String getEvaluacionDetallada() {
        return evaluacionDetallada;
    }

    public String getTipoArchivoProcesado() {
        return tipoArchivoProcesado;
    }
}