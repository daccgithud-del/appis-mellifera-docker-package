package com.apismellifera.service;

import com.apismellifera.entity.UploadDocument;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Objects;

@Service
public class DocumentMetadataService {
    /**
     * Extrae el tipo y la extensión de un archivo.
     */
    public DocumentMetadata extractMetadata(MultipartFile file) {
        try {
            String originalFileName = Objects.requireNonNull(file.getOriginalFilename());
            String extension = getExtension(originalFileName);
            String type = Files.probeContentType(Path.of(originalFileName));

            return new DocumentMetadata(type, extension);
        } catch (Exception e) {
            throw new IllegalArgumentException("No se pudo extraer el tipo y extensión del archivo.", e);
        }
    }

    /**
     * Obtiene la extensión del archivo
     */
    private String getExtension(String fileName) {
        int lastDotIndex = fileName.lastIndexOf(".");
        if (lastDotIndex == -1) {
            throw new IllegalArgumentException("El archivo no tiene extensión.");
        }
        return fileName.substring(lastDotIndex + 1).toLowerCase();
    }

    /**
     * Clase auxiliar para retornar los datos
     */
    public static class DocumentMetadata {
        private final String type;
        private final String extension;

        public DocumentMetadata(String type, String extension) {
            this.type = type;
            this.extension = extension;
        }

        public String getType() {
            return type;
        }

        public String getExtension() {
            return extension;
        }
    }
}