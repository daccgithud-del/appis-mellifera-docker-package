package com.apismellifera.util;

import com.apismellifera.exception.FileStorageException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Objects;

@Component
public class FileUtil {

    private static final Logger LOGGER = LoggerFactory.getLogger(FileUtil.class);

    // Extensiones permitidas
    private static final List<String> ALLOWED_EXTENSIONS = List.of("pdf", "csv", "xls", "xlsx", "txt");

    /**
     * Valida que el archivo tenga una extensión permitida
     */
    public static void validateFileExtension(MultipartFile file) {
        String fileName = file.getOriginalFilename();
        if (fileName == null || !isAllowedExtension(fileName)) {
            throw new IllegalArgumentException("Archivo no permitido. Solo se permiten PDF, Excel y TXT.");
        }
    }

    /**
     * Guarda el archivo en la ruta especificada
     */
    public static String saveFile(MultipartFile file, String sampleName, String analysisName) throws IOException {
        validateFileExtension(file);

        try {
            Path directoryPath = Paths.get("storage", sampleName, analysisName);
            Files.createDirectories(directoryPath);

            Path filePath = directoryPath.resolve(file.getOriginalFilename());
            file.transferTo(filePath.toFile());

            LOGGER.info("Archivo guardado exitosamente en: {}", filePath);
            return filePath.toString();
        } catch (IOException e) {
            LOGGER.error("Error al guardar el archivo: {}", file.getOriginalFilename(), e);
            throw new FileStorageException("Error al guardar el archivo: " + file.getOriginalFilename(), e);
        }
    }

    /**
     * Valida si la extensión es permitida
     */
    private static boolean isAllowedExtension(String fileName) {
        String extension = fileName.substring(fileName.lastIndexOf(".") + 1).toLowerCase();
        return ALLOWED_EXTENSIONS.contains(extension);
    }

    /**
     * Elimina un archivo y limpia la estructura de carpetas si están vacías
     */
    public void deleteFile(String filePath) {
        try {
            Path path = Paths.get(filePath);
            Files.deleteIfExists(path);
            LOGGER.info("Archivo eliminado: {}", filePath);

            // Eliminar carpetas vacías de manera recursiva
            cleanEmptyDirectories(path.getParent());
        } catch (IOException ex) {
            LOGGER.error("Error al eliminar el archivo: {}", filePath, ex);
            throw new FileStorageException("No se pudo eliminar el archivo: " + filePath);
        }
    }

    public String updateFile(MultipartFile file, String existingFilePath, String sampleName, String analysisName) {
        try {
            // Eliminar el archivo anterior si existe
            if (existingFilePath != null) {
                deleteFile(existingFilePath);
            }
;
            // Guardar el nuevo archivo
            return saveFile(file, sampleName, analysisName);

        } catch (Exception ex) {
            LOGGER.error("Error al actualizar el archivo: {}", ex);
            throw new FileStorageException("No se pudo actualizar el archivo.");
        }
    }

    /**
     * Limpia las carpetas vacías recursivamente desde el directorio base hacia arriba
     */
    private void cleanEmptyDirectories(Path directory) {
        try {
            while (directory != null && !directory.toString().equals("storage")) {
                if (Files.isDirectory(directory) && Objects.requireNonNull(directory.toFile().list()).length == 0) {
                    Files.delete(directory);
                    LOGGER.info("Carpeta eliminada: {}", directory);
                }
                directory = directory.getParent(); // Sube un nivel
            }
        } catch (IOException ex) {
            LOGGER.error("Error al eliminar la estructura de carpetas: {}", directory, ex);
            throw new FileStorageException("No se pudo limpiar la estructura de carpetas");
        }
    }
}