package com.apismellifera.service;

import ai.onnxruntime.OnnxTensor;
import ai.onnxruntime.OrtEnvironment;
import ai.onnxruntime.OrtException;
import ai.onnxruntime.OrtSession;
import com.apismellifera.configuration.ModelProperties;
import com.apismellifera.exception.ModelExecutionException;
import com.apismellifera.model.MielModelInput;
import com.apismellifera.model.MielParameters;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

import javax.annotation.PostConstruct;
import javax.annotation.PreDestroy;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.HashMap;
import java.util.Map;
import java.util.logging.Level;
import java.util.logging.Logger;

@Service
public class ModelService {

    private static final Logger LOGGER = Logger.getLogger(ModelService.class.getName());
    private static final String INPUT_NODE_NAME = "float_input";


    private final ModelProperties properties;

    private OrtEnvironment environment;
    private final Map<String, OrtSession> sesiones = new HashMap<>();


    @Value("${modelo.cachear:true}")
    private boolean cachearModelo;

    public ModelService(ModelProperties properties) {
        this.properties = properties;
    }

    @PostConstruct
    public void init() {
        environment = OrtEnvironment.getEnvironment();

        if (properties.isCachear()) {
            properties.getRutas().forEach((key, path) -> {
                try {
                    cargarModelo(key, path);
                    LOGGER.info("Modelo cargado: " + key);
                } catch (Exception e) {
                    LOGGER.log(Level.SEVERE, "Error cargando modelo " + key, e);
                }
            });
        }
    }

    @PreDestroy
    public void cleanup() {
        sesiones.values().forEach(session -> {
            try {
                session.close();
            } catch (Exception ignored) {}
        });

        sesiones.clear();

        try {
            environment.close();
        } catch (Exception ignored) {}
    }

    /**
     * Ejecuta un modelo específico
     */
    public int executeModel(String modelKey, MielParameters parameters) throws ModelExecutionException {
        try {
            OrtSession session = obtenerSesion(modelKey);
            float[] inputData = parameters.toModelInputArray();
            return ejecutar(session, inputData);
        } catch (Exception e) {
            throw new ModelExecutionException(
                    "Error ejecutando modelo [" + modelKey + "]: " + e.getMessage(), e
            );
        }
    }

    /**
     * Ejecuta un modelo específico usando parámetros científicos (Excel → ONNX)
     */
    public int executeModel(String modelKey, MielModelInput input)
            throws ModelExecutionException {
        try {
            OrtSession session = obtenerSesion(modelKey);
            float[] inputData = input.toModelInputArray();
            return ejecutar(session, inputData);
        } catch (Exception e) {
            throw new ModelExecutionException(
                    "Error ejecutando modelo [" + modelKey + "]: " + e.getMessage(), e
            );
        }
    }

    private int ejecutar(OrtSession session, float[] inputData) throws OrtException {
        try (OnnxTensor tensor =
                     OnnxTensor.createTensor(environment, new float[][]{inputData})) {

            Map<String, OnnxTensor> inputs = Map.of(INPUT_NODE_NAME, tensor);

            try (OrtSession.Result result = session.run(inputs)) {
                return (int) ((long[]) result.get(0).getValue())[0];
            }
        }
    }

    private synchronized OrtSession obtenerSesion(String modelKey) throws ModelExecutionException {
        if (sesiones.containsKey(modelKey)) {
            return sesiones.get(modelKey);
        }

        String ruta = properties.getRutas().get(modelKey);
        if (ruta == null) {
            throw new ModelExecutionException("Modelo no configurado: " + modelKey);
        }

        OrtSession session = cargarModelo(modelKey, ruta);

        if (cachearModelo) {
            sesiones.put(modelKey, session);
        }

        return session;
    }

    private OrtSession cargarModelo(String key, String ruta) throws ModelExecutionException {
        try {
            // classpath
            if (ruta.startsWith("classpath:")) {
                String path = ruta.replace("classpath:", "");
                ClassPathResource resource = new ClassPathResource(path);

                try (InputStream is = resource.getInputStream()) {
                    return environment.createSession(is.readAllBytes());
                }
            }

            // filesystem
            Path filePath = Paths.get(ruta);
            if (!Files.exists(filePath)) {
                throw new ModelExecutionException("Modelo no existe: " + ruta);
            }

            return environment.createSession(filePath.toString());

        } catch (Exception e) {
            throw new ModelExecutionException(
                    "Error cargando modelo [" + key + "]: " + e.getMessage(), e
            );
        }
    }
}