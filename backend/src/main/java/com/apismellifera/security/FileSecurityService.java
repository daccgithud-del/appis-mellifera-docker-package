package com.apismellifera.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.nio.file.Path;
import java.nio.file.Paths;

@Component
public class FileSecurityService {

    @Value("${upload.base.directory}")
    private String storagePath;

    public Path validateAndResolvePath(String filePath) {
        Path rootPath = Paths.get(storagePath).toAbsolutePath().normalize();
        Path resolvedPath = rootPath.resolve(Paths.get(filePath).normalize()).normalize();

        if (!resolvedPath.startsWith(rootPath)) {
            throw new SecurityException("Acceso no autorizado a la ruta especificada.");
        }

        return resolvedPath;
    }
}