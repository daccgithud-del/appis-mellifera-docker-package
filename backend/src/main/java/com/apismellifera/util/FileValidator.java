package com.apismellifera.util;

import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

/**
 * Componente para validar tipos de archivos
 */
@Component
public class FileValidator {

    private static final Set<String> VALID_EXCEL_EXTENSIONS = new HashSet<>(Arrays.asList("xlsx", "xls"));
    private static final Set<String> VALID_CSV_EXTENSIONS = new HashSet<>(Arrays.asList("csv"));
    private static final Set<String> VALID_EXCEL_MIME_TYPES = new HashSet<>(Arrays.asList(
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "application/vnd.ms-excel"
    ));
    private static final Set<String> VALID_CSV_MIME_TYPES = new HashSet<>(Arrays.asList(
            "text/csv",
            "application/csv",
            "text/plain"
    ));

    /**
     * Verifica si el archivo es un Excel o CSV válido
     * @param file Archivo a validar
     * @return true si es válido, false en caso contrario
     */
    public boolean isValidFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            return false;
        }

        return isExcelFile(file) || isCsvFile(file);
    }

    /**
     * Determina el tipo de archivo
     * @param file Archivo a analizar
     * @return FileType (EXCEL, CSV o UNKNOWN)
     */
    public FileType getFileType(MultipartFile file) {
        if (isExcelFile(file)) {
            return FileType.EXCEL;
        } else if (isCsvFile(file)) {
            return FileType.CSV;
        } else {
            return FileType.UNKNOWN;
        }
    }

    /**
     * Verifica si el archivo es un Excel válido
     */
    private boolean isExcelFile(MultipartFile file) {
        String extension = getFileExtension(file);
        String contentType = file.getContentType();

        return VALID_EXCEL_EXTENSIONS.contains(extension) ||
                (contentType != null && VALID_EXCEL_MIME_TYPES.contains(contentType));
    }

    /**
     * Verifica si el archivo es un CSV válido
     */
    private boolean isCsvFile(MultipartFile file) {
        String extension = getFileExtension(file);
        String contentType = file.getContentType();

        return VALID_CSV_EXTENSIONS.contains(extension) ||
                (contentType != null && VALID_CSV_MIME_TYPES.contains(contentType));
    }

    /**
     * Extrae la extensión del archivo
     */
    private String getFileExtension(MultipartFile file) {
        String filename = file.getOriginalFilename();
        if (filename == null || filename.isEmpty() || !filename.contains(".")) {
            return "";
        }
        return filename.substring(filename.lastIndexOf(".") + 1).toLowerCase();
    }

    /**
     * Tipos de archivo soportados
     */
    public enum FileType {
        EXCEL,
        CSV,
        UNKNOWN
    }
}