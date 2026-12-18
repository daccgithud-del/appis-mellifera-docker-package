package com.apismellifera.service;

import com.apismellifera.exception.DataExtractionException;
import com.apismellifera.model.MielModelInput;
import com.apismellifera.model.MielParameters;
import com.apismellifera.util.FileValidator.FileType;
import org.apache.poi.hssf.usermodel.HSSFWorkbook;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.logging.Level;
import java.util.logging.Logger;

/**
 * Servicio para extraer datos de archivos Excel y CSV
 */
@Service
public class DataExtractorService {

    private static final Logger LOGGER = Logger.getLogger(DataExtractorService.class.getName());
    private static final int EXPECTED_PARAMETERS_COUNT = 4;
    private static final String CSV_SEMICOLON_DELIMITER = ";";
    private static final String CSV_COMMA_DELIMITER = ",";

    private static final int MODEL_DATA_ROW_INDEX = 7;

    /**
     * Extrae los parámetros de miel del archivo proporcionado
     * @param file Archivo subido (Excel o CSV)
     * @param fileType Tipo de archivo
     * @return Objeto con los parámetros extraídos
     * @throws DataExtractionException Si hay errores en la extracción
     */
    public MielParameters extractParameters(MultipartFile file, FileType fileType) throws DataExtractionException {
        try {
            if (fileType == FileType.EXCEL) {
                return extractFromExcel(file);
            } else if (fileType == FileType.CSV) {
                return extractFromCsv(file);
            } else {
                throw new DataExtractionException("Tipo de archivo no soportado");
            }
        } catch (IOException e) {
            LOGGER.log(Level.SEVERE, "Error al leer el archivo", e);
            throw new DataExtractionException("Error al leer el archivo: " + e.getMessage(), e);
        } catch (Exception e) {
            LOGGER.log(Level.SEVERE, "Error inesperado al extraer datos", e);
            throw new DataExtractionException("Error al procesar los datos: " + e.getMessage(), e);
        }
    }

    public MielModelInput extractModelInputFromExcel(MultipartFile file)
            throws DataExtractionException {

        try (Workbook workbook = createWorkbook(file)) {

            Sheet sheet = workbook.getSheetAt(0);
            Row row = sheet.getRow(MODEL_DATA_ROW_INDEX);

            if (row == null) {
                throw new DataExtractionException("No se encontró la fila 8 con datos del modelo");
            }

            float humedad = (float) getCellNumericValue(row, 3, "Humedad");        // D
            float color = (float) getCellNumericValue(row, 7, "Color");            // H
            float ph = (float) getCellNumericValue(row, 10, "pH");                 // K
            float cenizas = (float) getCellNumericValue(row, 24, "Cenizas");       // Y
            float conductividad = (float) getCellNumericValue(row, 26, "Conductividad"); // AA

            return new MielModelInput(
                    conductividad,
                    color,
                    humedad,
                    ph,
                    cenizas
            );

        } catch (IOException e) {
            LOGGER.log(Level.SEVERE, "Error leyendo Excel para modelo", e);
            throw new DataExtractionException("Error leyendo archivo Excel", e);
        }
    }


    /**
     * Extrae datos de un archivo Excel
     */
    private MielParameters extractFromExcel(MultipartFile file) throws IOException, DataExtractionException {
        Workbook workbook = null;

        try {
            // Determinar tipo de Excel y crear workbook apropiado
            String filename = file.getOriginalFilename();
            if (filename != null && filename.toLowerCase().endsWith(".xlsx")) {
                workbook = new XSSFWorkbook(file.getInputStream());
            } else {
                workbook = new HSSFWorkbook(file.getInputStream());
            }

            Sheet sheet = workbook.getSheetAt(0);

            // Ahora leemos la SEGUNDA fila (índice 1) en lugar de la primera (índice 0)
            // La primera fila (índice 0) se asume que contiene encabezados
            Row row = sheet.getRow(1);

            if (row == null) {
                throw new DataExtractionException("No se encontraron datos en el archivo Excel");
            }

            if (row.getPhysicalNumberOfCells() < EXPECTED_PARAMETERS_COUNT) {
                throw new DataExtractionException("El archivo Excel debe contener al menos " +
                        EXPECTED_PARAMETERS_COUNT + " columnas");
            }

            try {
                double hmf = getCellNumericValue(row, 0, "HMF");
                double pH = getCellNumericValue(row, 1, "pH");
                double acidez = getCellNumericValue(row, 2, "Acidez");
                double humedad = getCellNumericValue(row, 3, "Humedad");

                return new MielParameters(hmf, pH, acidez, humedad);
            } catch (IllegalStateException e) {
                throw new DataExtractionException("Formato incorrecto en celdas: " + e.getMessage());
            }
        } finally {
            if (workbook != null) {
                try {
                    workbook.close();
                } catch (IOException e) {
                    LOGGER.log(Level.WARNING, "Error al cerrar el workbook", e);
                }
            }
        }
    }

    /**
     * Extrae datos de un archivo CSV
     */
    private MielParameters extractFromCsv(MultipartFile file) throws IOException, DataExtractionException {
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(file.getInputStream()))) {
            // Leer y descartar la primera línea (encabezados)
            String headers = reader.readLine();

            if (headers == null || headers.trim().isEmpty()) {
                throw new DataExtractionException("El archivo CSV está vacío");
            }

            // Leer la segunda línea que contiene los datos reales
            String line = reader.readLine();

            if (line == null || line.trim().isEmpty()) {
                throw new DataExtractionException("El archivo CSV no contiene datos después de los encabezados");
            }

            // Detectar separador automáticamente - usamos el mismo que tienen los encabezados
            String delimiter = headers.contains(CSV_SEMICOLON_DELIMITER) ? CSV_SEMICOLON_DELIMITER : CSV_COMMA_DELIMITER;

            String[] values = line.split(delimiter);
            if (values.length < EXPECTED_PARAMETERS_COUNT) {
                throw new DataExtractionException("El archivo CSV debe contener al menos " +
                        EXPECTED_PARAMETERS_COUNT + " columnas");
            }

            try {
                double hmf = parseNumericValue(values[0], "HMF");
                double pH = parseNumericValue(values[1], "pH");
                double acidez = parseNumericValue(values[2], "Acidez");
                double humedad = parseNumericValue(values[3], "Humedad");

                return new MielParameters(hmf, pH, acidez, humedad);
            } catch (NumberFormatException e) {
                throw new DataExtractionException("Error al convertir valores a números: " + e.getMessage());
            }
        }
    }

    /**
     * Obtiene el valor numérico de una celda con validación
     */
    private double getCellNumericValue(Row row, int index, String field)
            throws DataExtractionException {

        Cell cell = row.getCell(index, Row.MissingCellPolicy.RETURN_BLANK_AS_NULL);

        if (cell == null) {
            throw new DataExtractionException("Celda vacía para " + field);
        }

        try {
            DataFormatter formatter = new DataFormatter();
            FormulaEvaluator evaluator =
                    row.getSheet().getWorkbook().getCreationHelper().createFormulaEvaluator();

            // Obtener el valor TAL COMO Excel lo ve
            String formattedValue = formatter.formatCellValue(cell, evaluator);

            if (formattedValue == null || formattedValue.isBlank()) {
                throw new DataExtractionException("Valor vacío para " + field);
            }

            // Normalización regional
            String normalized = formattedValue
                    .replace("%", "")
                    .replace(",", ".")
                    .replace("µS/cm", "")
                    .replace("S/cm", "")
                    .trim();

            return Double.parseDouble(normalized);

        } catch (NumberFormatException e) {
            throw new DataExtractionException(
                    "Valor inválido para " + field + ": " + cell.toString()
            );
        }
    }

    /**
     * Parsea un valor numérico de un string con manejo de diferentes formatos de decimales
     */
    private double parseNumericValue(String value, String paramName) throws DataExtractionException {
        if (value == null || value.trim().isEmpty()) {
            throw new DataExtractionException("Valor vacío para el parámetro: " + paramName);
        }

        try {
            // Normalizar formato: reemplazar coma por punto como separador decimal
            return Double.parseDouble(value.trim().replace(',', '.'));
        } catch (NumberFormatException e) {
            throw new DataExtractionException("El valor '" + value + "' para " + paramName +
                    " no es un número válido");
        }
    }

    private Workbook createWorkbook(MultipartFile file) throws IOException {
        return WorkbookFactory.create(file.getInputStream());
    }

}