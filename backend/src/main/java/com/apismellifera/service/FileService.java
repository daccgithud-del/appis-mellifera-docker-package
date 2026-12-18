package com.apismellifera.service;

import com.apismellifera.exception.FileStorageException;
import com.apismellifera.security.FileSecurityService;
import com.apismellifera.util.ByteArrayMultipartFile;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;


import java.io.ByteArrayOutputStream;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

@Service
public class FileService {

    private static final Logger LOGGER = LoggerFactory.getLogger(FileService.class);
    private static final List<String> ALLOWED_EXTENSIONS = List.of("pdf", "csv", "xls", "xlsx", "txt");

    @Autowired
    private FileSecurityService fileSecurityService;

    /**
     * Valida que el archivo tenga una extensión permitida
     */
    private void validateFileExtension(MultipartFile file) {
        String fileName = file.getOriginalFilename();
        if (fileName == null || !isAllowedExtension(fileName)) {
            throw new IllegalArgumentException("Archivo no permitido. Solo se permiten: " + ALLOWED_EXTENSIONS);
        }
    }

    /**
     * Verifica si la extensión es permitida
     */
    private boolean isAllowedExtension(String fileName) {
        String extension = fileName.substring(fileName.lastIndexOf(".") + 1).toLowerCase();
        return ALLOWED_EXTENSIONS.contains(extension);
    }

    public String uploadFile(String subDirectory, MultipartFile file, String name) {
        try {
            validateFileExtension(file);

            Path targetDirectory = fileSecurityService.validateAndResolvePath(subDirectory);
            Files.createDirectories(targetDirectory);

            // Usar el nombre proporcionado y mantener la extensión original
            String originalExtension = Objects.requireNonNull(file.getOriginalFilename())
                    .substring(file.getOriginalFilename().lastIndexOf('.'));
            String finalFileName = name + originalExtension;

            Path targetFile = targetDirectory.resolve(finalFileName);
            file.transferTo(targetFile.toFile());

            LOGGER.info("Archivo subido exitosamente: {}", targetFile);
            return subDirectory.replace("\\", "/") + "/" + finalFileName;
        } catch (IOException e) {
            LOGGER.error("Error al subir el archivo: {}", file.getOriginalFilename(), e);
            throw new FileStorageException("Error al subir el archivo: " + file.getOriginalFilename(), e);
        }
    }

    public byte[] downloadFile(String filePath) {
        try {
            Path securePath = fileSecurityService.validateAndResolvePath(filePath);
            byte[] fileData = Files.readAllBytes(securePath);

            LOGGER.info("Archivo descargado: {}", filePath);
            return fileData;
        } catch (IOException e) {
            LOGGER.error("Error al descargar el archivo: {}", filePath, e);
            throw new FileStorageException("Error al descargar el archivo: " + filePath, e);
        }
    }

    public byte[] downloadFolderAsZip(String folderPath) {
        try {
            Path folder = fileSecurityService.validateAndResolvePath(folderPath);
            if (!Files.isDirectory(folder)) {
                throw new FileStorageException("La ruta no es una carpeta válida: " + folderPath);
            }

            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            try (ZipOutputStream zos = new ZipOutputStream(baos);
                 Stream<Path> fileStream = Files.walk(folder)) {

                fileStream.filter(Files::isRegularFile).forEach(file -> {
                    try (InputStream fis = new FileInputStream(file.toFile())) {
                        String zipEntryName = folder.relativize(file).toString().replace("\\", "/"); // mantiene estructura relativa
                        zos.putNextEntry(new ZipEntry(zipEntryName));

                        byte[] buffer = new byte[1024];
                        int length;
                        while ((length = fis.read(buffer)) >= 0) {
                            zos.write(buffer, 0, length);
                        }

                        zos.closeEntry();
                    } catch (IOException e) {
                        LOGGER.error("Error al agregar el archivo al ZIP: {}", file, e);
                    }
                });

            }

            LOGGER.info("Carpeta comprimida exitosamente: {}", folderPath);
            return baos.toByteArray();

        } catch (IOException e) {
            LOGGER.error("Error al comprimir carpeta: {}", folderPath, e);
            throw new FileStorageException("Error al comprimir carpeta: " + folderPath, e);
        }
    }

    public boolean deleteFile(String filePath) {
        try {
            Path securePath = fileSecurityService.validateAndResolvePath(filePath);
            boolean deleted = Files.deleteIfExists(securePath);
            if (deleted) {
                LOGGER.info("Archivo eliminado: {}", filePath);
                cleanEmptyDirectories(securePath.getParent());
            } else {
                LOGGER.warn("El archivo no existe: {}", filePath);
            }
            return deleted;
        } catch (IOException e) {
            LOGGER.error("Error al eliminar el archivo: {}", filePath, e);
            throw new FileStorageException("Error al eliminar el archivo: " + filePath, e);
        }
    }

    public void deleteFolder(String folderPath) {
        try {
            Path securePath = fileSecurityService.validateAndResolvePath(folderPath);
            if (!Files.exists(securePath) || !Files.isDirectory(securePath)) {
                LOGGER.warn("El directorio no existe o no es válido: {}", folderPath);
                return;
            }

            try (Stream<Path> files = Files.walk(securePath)) {
                files.sorted((p1, p2) -> p2.compareTo(p1)) // Eliminar archivos antes de la carpeta
                        .forEach(path -> {
                            try {
                                Files.deleteIfExists(path);
                                LOGGER.info("Eliminado: {}", path);
                            } catch (IOException e) {
                                LOGGER.error("Error al eliminar: {}", path, e);
                            }
                        });
            }

            LOGGER.info("Carpeta eliminada exitosamente: {}", folderPath);
        } catch (IOException e) {
            LOGGER.error("Error al eliminar la carpeta: {}", folderPath, e);
            throw new FileStorageException("Error al eliminar la carpeta: " + folderPath, e);
        }
    }

    public List<String> listFiles(String subDirectory) {
        try {
            Path directoryPath = fileSecurityService.validateAndResolvePath(subDirectory);
            try (Stream<Path> paths = Files.walk(directoryPath, 1)) {
                List<String> files = paths.filter(Files::isRegularFile)
                        .map(Path::toString)
                        .collect(Collectors.toList());

                LOGGER.info("Archivos listados en el directorio: {}", subDirectory);
                return files;
            }
        } catch (IOException e) {
            LOGGER.error("Error al listar archivos en el directorio: {}", subDirectory, e);
            throw new FileStorageException("Error al listar archivos: " + subDirectory, e);
        }
    }

    /**
     * Limpia carpetas vacías de forma recursiva
     */
    private void cleanEmptyDirectories(Path directory) {
        try {
            Path rootPath = Paths.get(fileSecurityService.validateAndResolvePath("").toString()).normalize();
            while (directory != null && !directory.equals(rootPath)) {
                if (Files.isDirectory(directory) && Objects.requireNonNull(directory.toFile().list()).length == 0) {
                    Files.delete(directory);
                    LOGGER.info("Directorio eliminado: {}", directory);
                }
                directory = directory.getParent();
            }
        } catch (IOException e) {
            LOGGER.error("Error al limpiar carpetas vacías: {}", directory, e);
            throw new FileStorageException("Error al limpiar carpetas vacías");
        }
    }

    /**
     * Renombra el archivo asociado a un subanálisis cuando cambia su nombre
     * @param currentPath Ruta actual del archivo
     * @param newSubAnalysisName Nuevo nombre del subanálisis
     * @return Nueva ruta del archivo
     */
    public String renameSubAnalysisFile(String currentPath, String newSubAnalysisName) {
        try {
            Path currentFilePath = fileSecurityService.validateAndResolvePath(currentPath);

            // Validar existencia del archivo original
            if (!Files.exists(currentFilePath) || !Files.isRegularFile(currentFilePath)) {
                throw new FileStorageException("El archivo original no existe: " + currentPath);
            }

            // Obtener directorio y extensión original
            Path parentDirectory = currentFilePath.getParent();
            String originalExtension = currentFilePath.toString().substring(currentFilePath.toString().lastIndexOf('.'));

            // Crear nueva ruta
            Path newFilePath = parentDirectory.resolve(newSubAnalysisName + originalExtension);

            // Renombrar archivo
            Files.move(currentFilePath, newFilePath);

            LOGGER.info("Archivo renombrado de {} a {}", currentPath, newFilePath);
            return newFilePath.toString().replace("\\", "/");
        } catch (IOException e) {
            LOGGER.error("Error al renombrar el archivo: {}", currentPath, e);
            throw new FileStorageException("Error al renombrar el archivo: " + currentPath, e);
        }
    }
}
