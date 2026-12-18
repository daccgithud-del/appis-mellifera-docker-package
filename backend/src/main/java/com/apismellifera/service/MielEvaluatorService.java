package com.apismellifera.service;

import com.apismellifera.model.MielParameters;
import com.apismellifera.model.EvaluacionMiel;
import org.springframework.stereotype.Service;

/**
 * Servicio para evaluar la calidad de la miel según sus parámetros
 */
@Service
public class MielEvaluatorService {

    /**
     * Evalúa los parámetros de la miel y genera un informe detallado
     * @param parameters Parámetros de la miel
     * @return Informe de evaluación detallado
     */
    public EvaluacionMiel evaluarMiel(MielParameters parameters) {
        double pH = parameters.getPH();
        double acidez = parameters.getAcidez();
        double humedad = parameters.getHumedad();
        double hmf = parameters.getHmf();

        StringBuilder resultado = new StringBuilder();

        // Evaluación del pH
        resultado.append("📌 **pH**: ").append(pH).append(" → ");
        if (pH < 3.0) resultado.append("pH demasiado bajo, posible fermentación o adulteración. ❌\n");
        else if (pH < 3.2) resultado.append("Ácido, pero podría indicar una miel inmadura. ⚠️\n");
        else if (pH <= 4.5) resultado.append("pH ideal según estándares, garantiza estabilidad y calidad. ✅\n");
        else if (pH <= 6.0) resultado.append("Puede indicar contaminación o alteración de la miel. ⚠️\n");
        else resultado.append("Miel alterada, posible adición de sustancias alcalinas. ❌\n");

        // Evaluación de la Acidez
        resultado.append("📌 **Acidez**: ").append(acidez).append(" meq/kg → ");
        if (acidez > 50) resultado.append("Acidez elevada, posible fermentación o deterioro. ❌\n");
        else if (acidez >= 40) resultado.append("Acidez en el límite, verificar otros parámetros. ⚠️\n");
        else resultado.append("Acidez dentro del estándar, indica frescura y calidad. ✅\n");

        // Evaluación de la Humedad
        resultado.append("📌 **Humedad**: ").append(humedad).append("% → ");
        if (humedad > 21) resultado.append("Exceso de humedad, alto riesgo de fermentación. ❌\n");
        else if (humedad >= 18) resultado.append("Dentro del límite, pero con mayor riesgo de fermentación si no se almacena correctamente. ⚠️\n");
        else if (humedad >= 15) resultado.append("Humedad ideal, garantiza buena conservación. ✅\n");
        else resultado.append("Miel demasiado seca, puede cristalizar rápidamente. ⚠️\n");

        // Evaluación del HMF
        resultado.append("📌 **HMF**: ").append(hmf).append(" mg/kg → ");
        if (hmf > 80) resultado.append("Sobrecalentamiento extremo o miel envejecida, no apta para el consumo. ❌\n");
        else if (hmf > 40) resultado.append("Aceptable solo en regiones tropicales, indica posible envejecimiento. ⚠️\n");
        else if (hmf > 10) resultado.append("Dentro del estándar, miel fresca y bien conservada. ✅\n");
        else resultado.append("Miel de alta calidad, mínimamente procesada. ✅✨\n");

        // Evaluación final
        boolean cumpleEstandar = (pH >= 3.2 && pH <= 4.5 && acidez < 40 && humedad <= 20 && hmf <= 40);

        if (cumpleEstandar) {
            resultado.append("\n✅ **Conclusión**: La miel cumple con los estándares del Codex Alimentarius y es apta para el consumo.");
        } else {
            resultado.append("\n⚠️ **Conclusión**: Algunos valores están fuera del estándar, se recomienda verificar la calidad.");
        }

        return new EvaluacionMiel(resultado.toString(), cumpleEstandar);
    }
}