package com.apismellifera.controller;

import com.apismellifera.entity.Sample;
import com.apismellifera.entity.SubAnalyses;
import com.apismellifera.entity.UploadDocument;
import com.apismellifera.exception.DataExtractionException;
import com.apismellifera.exception.FileNotSupportedException;
import com.apismellifera.exception.ModelExecutionException;
import com.apismellifera.exception.ResourceNotFoundException;
import com.apismellifera.model.ApiResponse;
import com.apismellifera.model.EvaluacionMiel;
import com.apismellifera.model.MielModelInput;
import com.apismellifera.model.MielParameters;
import com.apismellifera.dto.MielResponseDTO;
import com.apismellifera.service.*;
import com.apismellifera.util.ByteArrayMultipartFile;
import com.apismellifera.util.FileValidator;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.logging.Level;
import java.util.logging.Logger;

/**
 * Controlador REST para evaluación de miel
 */
@RestController
@RequestMapping("/api/miel")
public class MielController {

    private static final Logger LOGGER = Logger.getLogger(MielController.class.getName());

    private final FileValidator fileValidator;
    private final DataExtractorService dataExtractorService;
    private final ModelService modelService;
    private final MielEvaluatorService mielEvaluatorService;
    private final SampleService sampleService;
    private final FileService fileService;

    @Autowired
    public MielController(FileValidator fileValidator,
                          DataExtractorService dataExtractorService,
                          ModelService modelService,
                          MielEvaluatorService mielEvaluatorService, SampleService sampleService, FileService fileService) {
        this.fileValidator = fileValidator;
        this.dataExtractorService = dataExtractorService;
        this.modelService = modelService;
        this.mielEvaluatorService = mielEvaluatorService;
        this.sampleService = sampleService;
        this.fileService = fileService;
    }

    /**
     * Endpoint para evaluar la calidad de la miel a partir de un archivo Excel o CSV
     * @param file Archivo con los parámetros de la miel
     * @return Respuesta con la evaluación
     */
    @PostMapping(value = "/evaluar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ApiResponse<MielResponseDTO>> evaluarMiel(@RequestParam("archivo") MultipartFile file) {
        LOGGER.info("Recibiendo solicitud para evaluar miel");

        try {
            // Validar archivo
            if (file == null || file.isEmpty()) {
                return ResponseEntity
                        .status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error("No se proporcionó ningún archivo"));
            }

            // Verificar tipo de archivo
            if (!fileValidator.isValidFile(file)) {
                throw new FileNotSupportedException("El archivo debe ser un Excel (.xlsx o .xls) o CSV (.csv)");
            }

            FileValidator.FileType fileType = fileValidator.getFileType(file);
            LOGGER.info("Tipo de archivo detectado: " + fileType);

            // Extraer parámetros
            MielParameters parameters = dataExtractorService.extractParameters(file, fileType);
            LOGGER.info("Parámetros extraídos: " + parameters);

            // Ejecutar modelo
            int resultadoModelo = modelService.executeModel("codex",parameters);
            LOGGER.info("Resultado del modelo: " + resultadoModelo);

            // Evaluar parámetros
            EvaluacionMiel evaluacion = mielEvaluatorService.evaluarMiel(parameters);

            // Construir respuesta
            String resultadoModeloTexto = (resultadoModelo == 1) ?
                    "El modelo predice que la miel CUMPLE con los estándares de calidad." :
                    "El modelo predice que la miel NO CUMPLE con los estándares de calidad.";

            MielResponseDTO response = MielResponseDTO.fromParameters(
                    parameters,
                    resultadoModelo,
                    resultadoModeloTexto,
                    evaluacion.getEvaluacionDetallada(),
                    fileType.toString()
            );

            return ResponseEntity.ok(ApiResponse.success(response));

        } catch (FileNotSupportedException e) {
            LOGGER.log(Level.WARNING, "Archivo no soportado", e);
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        } catch (DataExtractionException e) {
            LOGGER.log(Level.WARNING, "Error al extraer datos", e);
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Error al procesar el archivo: " + e.getMessage()));
        } catch (ModelExecutionException e) {
            LOGGER.log(Level.SEVERE, "Error al ejecutar el modelo", e);
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al ejecutar el modelo: " + e.getMessage()));
        } catch (Exception e) {
            LOGGER.log(Level.SEVERE, "Error inesperado", e);
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error inesperado: " + e.getMessage()));
        }
    }

    @PostMapping(
            value = "/evaluar/muestra/{sampleId}",
            produces = MediaType.APPLICATION_JSON_VALUE
    )
    public ResponseEntity<ApiResponse<MielResponseDTO>> evaluarMielPorMuestra(
            @PathVariable String sampleId
    ) {
        LOGGER.info("Evaluando miel desde muestra: "+ sampleId);

        try {
            // 1. Buscar muestra
            Sample sample = sampleService.getSampleById(sampleId);

            // 2. Buscar subanálisis "Análisis fisicoquímico"
            SubAnalyses subAnalysis = sampleService.findFisicoquimicoSubAnalysis(sample);


            UploadDocument document = subAnalysis.getDocument();
            String fileRoute = document.getRoute();

            // 3. Descargar archivo Excel
            byte[] fileBytes = fileService.downloadFile(fileRoute);

            MultipartFile file = new ByteArrayMultipartFile(
                    fileBytes,
                    document.getName(),
                    document.getType()
            );

            // 4. Validar archivo
            if (!fileValidator.isValidFile(file)) {
                throw new FileNotSupportedException(
                        "El archivo del análisis fisicoquímico debe ser Excel o CSV"
                );
            }

            FileValidator.FileType fileType = fileValidator.getFileType(file);

            // 5. Extraer datos científicos
            MielModelInput parameters =
                    dataExtractorService.extractModelInputFromExcel(file);

            // 6. Ejecutar modelo
            int resultadoModelo =
                    modelService.executeModel("miel", parameters);

            String resultadoModeloTexto = resultadoModelo == 1
                    ? "El modelo predice que la miel es: Floral 🌸"
                    : "El modelo predice que la miel es: Mielada 🌿";

            MielResponseDTO response = MielResponseDTO.fromModelInput(
                    parameters,
                    resultadoModelo,
                    resultadoModeloTexto,
                    "Subanálisis: Análisis fisicoquimico",
                    fileType.toString()
            );

            return ResponseEntity.ok(ApiResponse.success(response));

        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Muestra no encontrada"));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(e.getMessage()));

        } catch (FileNotSupportedException | DataExtractionException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(e.getMessage()));

        } catch (ModelExecutionException e) {
            LOGGER.log(Level.SEVERE, "Error ejecutando modelo", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error al ejecutar el modelo"));

        } catch (Exception e) {
            LOGGER.log(Level.SEVERE, "Error inesperado", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error inesperado"));
        }
    }
}