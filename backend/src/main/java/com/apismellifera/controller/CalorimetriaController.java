package com.apismellifera.controller;

import com.apismellifera.model.ApiResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.*;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

/**
 * Controlador PUENTE hacia el microservicio FastAPI de Calorimetría DSC.
 *
 * Este controller NO contiene lógica de negocio ni del modelo - eso vive
 * completamente en el servicio Python (ver calorimetria-service/). Aquí
 * solo se aprovecha que Spring ya validó el JWT (via JwtFilter, igual que
 * cualquier otro endpoint autenticado) y se reenvía la petición.
 */
@RestController
@RequestMapping("/api/calorimetria")
public class CalorimetriaController {

    private static final Logger LOGGER = LoggerFactory.getLogger(CalorimetriaController.class);

    // URL interna del microservicio dentro de la red de docker-compose
    // (nombre del servicio, no localhost - ver docker-compose.yml).
    @Value("${calorimetria.service.url:http://calorimetria-service:8000}")
    private String calorimetriaServiceUrl;

    private final RestTemplate restTemplate = new RestTemplate();

    @PostMapping(value = "/evaluar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ApiResponse<Object>> evaluarCalorimetria(@RequestParam("archivo") MultipartFile file) {
        LOGGER.info("Recibiendo solicitud para evaluar calorimetría DSC: {}", file.getOriginalFilename());

        if (file.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("No se proporcionó ningún archivo"));
        }

        try {
            // Reconstruir el archivo como multipart para reenviarlo tal cual.
            ByteArrayResource fileResource = new ByteArrayResource(file.getBytes()) {
                @Override
                public String getFilename() {
                    return file.getOriginalFilename();
                }
            };

            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            body.add("file", fileResource); // "file" = mismo nombre que espera FastAPI (ver main.py)

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.MULTIPART_FORM_DATA);

            HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);

            ResponseEntity<Map> fastApiResponse = restTemplate.postForEntity(
                    calorimetriaServiceUrl + "/predict",
                    requestEntity,
                    Map.class
            );

            LOGGER.info("Respuesta del microservicio de calorimetría: {}", fastApiResponse.getStatusCode());
            return ResponseEntity.ok(ApiResponse.success(fastApiResponse.getBody()));

        } catch (IOException e) {
            LOGGER.error("Error leyendo el archivo recibido", e);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("No se pudo leer el archivo enviado"));

        } catch (HttpStatusCodeException e) {
            // El microservicio respondió con un error (400, 422, 500, etc.) -
            // se lo pasamos al frontend con su mensaje real en vez de
            // esconderlo, para no repetir el error de status codes genéricos
            // que ya vimos en /session/save-user.
            LOGGER.warn("El microservicio de calorimetría devolvió un error: {}", e.getStatusCode());
            return ResponseEntity.status(e.getStatusCode())
                    .body(ApiResponse.error("Error del servicio de calorimetría: " + e.getResponseBodyAsString()));

        } catch (ResourceAccessException e) {
            // El servicio FastAPI no respondió (caído, no levantado, red).
            LOGGER.error("No se pudo contactar al microservicio de calorimetría", e);
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(ApiResponse.error("El servicio de calorimetría no está disponible en este momento"));

        } catch (Exception e) {
            LOGGER.error("Error inesperado evaluando calorimetría", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error inesperado: " + e.getMessage()));
        }
    }
}
