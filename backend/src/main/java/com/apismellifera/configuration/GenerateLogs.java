package com.apismellifera.configuration;


import com.apismellifera.controller.AccountController;
import com.apismellifera.util.Constant;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.DependsOn;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

@Configuration
public class GenerateLogs {
    private static final Logger logger = LoggerFactory.getLogger(GenerateLogs.class);


    private final Path appLogs = Paths.get(Constant.LOGS_DIR);
    private final List<String> pathList = Constant.PATHLIST;

    @Bean
    public boolean generateFileLogs() throws IOException {


        if (!Files.exists(appLogs)) {
            Files.createDirectories(appLogs);
        }

        pathList.forEach(path -> {

            Path filePath = Paths.get(path);

            if (!Files.exists(appLogs.resolve(filePath))) {

                try {
                    Files.createFile(appLogs.resolve(filePath));
                } catch (IOException e) {
                    throw new RuntimeException(e);
                }

            }

        });

        return true;
    }


    @Bean
    @DependsOn("generateFileLogs")
    public boolean clearLogs() throws IOException {
        pathList.forEach(path -> {
            Path filePath = appLogs.resolve(path);
            try {
                // Evita limpiar en cada inicio
                if (Files.exists(filePath) && Files.size(filePath) > 10_000_000) { // Si el archivo es mayor a 10MB
                    Files.writeString(filePath, ""); // Limpia solo si es grande
                }
            } catch (IOException e) {
                logger.error(e.getMessage());
                throw new RuntimeException("Error while clearing logs: " + e.getMessage(), e);
            }
        });

        return true;
    }
}
