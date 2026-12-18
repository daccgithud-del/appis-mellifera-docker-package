package com.apismellifera.service;

import com.apismellifera.entity.Sample;
import com.apismellifera.exception.InvalidValueException;
import com.apismellifera.repository.SampleRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.text.DecimalFormat;
import java.util.List;
import java.util.Map;
import java.util.HashMap;

@Service
public class NamingService {

    private static final Logger LOGGER = LoggerFactory.getLogger(NamingService.class);

    private static final String SAMPLE_PREFIX = "Muestra-";
    private static final DecimalFormat FORMATTER = new DecimalFormat("000");

    @Autowired
    private SampleRepository sampleRepository;

    private static final Map<String, String> ANALYSIS_ABBREVIATIONS = new HashMap<>() {{
        put("Análisis fisicoquímicos", "FQ-");
        put("Actividad biológica", "AB-");
        put("Análisis cromatográficos", "AC-");
        put("Análisis de Espectroscopia", "ES-");
        put("Huella de origen", "HO-");
    }};

    public String generateSampleName(int sampleNumber) {
        return SAMPLE_PREFIX + FORMATTER.format(sampleNumber);
    }

    public String getAnalysisPrefix(String analysisType,int sampleNumber) {
        // Validar que el tipo de análisis exista en el mapa
        if (!ANALYSIS_ABBREVIATIONS.containsKey(analysisType)) {
            throw new InvalidValueException("Tipo de análisis no válido: " + analysisType);
        }

        return ANALYSIS_ABBREVIATIONS.getOrDefault(analysisType, analysisType) + FORMATTER.format(sampleNumber);
    }


    public String getSubAnalysisPrefix(String subAnalysisName, int sampleNumber) {
        String sampleNumberFormat = FORMATTER.format(sampleNumber);
        return switch (subAnalysisName) {
            case "Análisis fisicoquímico" -> "FQA-" + sampleNumberFormat;
            case "Análisis térmico" -> "FQB-" + sampleNumberFormat;
            case "Actividad antioxidante medida en Trolox" -> "ABA-" + sampleNumberFormat + "T";
            case "Actividad antioxidante DPPH" -> "ABA-" + sampleNumberFormat + "D";
            case "Actividad antioxidante medida por ORAC" -> "ABA-" + sampleNumberFormat + "R";
            case "Actividad antimicrobiana E. Coli" -> "ABB-" + sampleNumberFormat + "E";
            case "Actividad antimicrobiana C. albicans" -> "ABB-" + sampleNumberFormat + "C";
            case "Actividad antimicrobiana S. aureus" -> "ABB-" + sampleNumberFormat + "S";
            case "GC-MECD" -> "CRA-" + sampleNumberFormat;
            case "HPLC Azúcares" -> "CRB-" + sampleNumberFormat + "A";
            case "HPLC Plaguicidas" -> "CRB-" + sampleNumberFormat + "P";
            case "RAMAN" -> "ESA-" + sampleNumberFormat;
            case "IR-ATR" -> "ESB-" + sampleNumberFormat;
            case "RAMAN PORTÁTIL" -> "ESC-" + sampleNumberFormat;
            case "Huella de origen" -> "HOA-" + sampleNumber;
            default -> throw new InvalidValueException("Subanálisis no válido: " + subAnalysisName);
        };
    }

    public Integer generateNextSampleNumber() {
        List<Sample> samples = sampleRepository.findAll();

        List<Integer> existingNumbers = samples.stream()
                .map(sample -> Integer.parseInt(sample.getName().replace("Muestra-", "")))
                .sorted()
                .toList();

        for (int i = 1; i <= existingNumbers.size(); i++) {
            if (!existingNumbers.contains(i)) {
                return i;
            }
        }

        return existingNumbers.size() + 1;
    }

}
