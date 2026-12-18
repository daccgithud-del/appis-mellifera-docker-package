package com.apismellifera.controller;

import com.apismellifera.dto.AnalysesAdditionDTO;
import com.apismellifera.dto.ResponseMessage;
import com.apismellifera.dto.SampleCreateRequestDTO;
import com.apismellifera.dto.SampleRequestDTO;
import com.apismellifera.entity.Sample;
import com.apismellifera.exception.FileStorageException;
import com.apismellifera.exception.ResourceNotFoundException;
import com.apismellifera.service.DocumentMetadataService;
import com.apismellifera.service.FileService;
import com.apismellifera.service.SampleService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Paths;
import java.util.List;

@RestController
@RequestMapping("/samples")
public class SampleController {

    private static final Logger LOGGER = LoggerFactory.getLogger(SampleController.class);

    private final SampleService sampleService;

    @Autowired
    private DocumentMetadataService documentMetadataService;

    @Autowired
    private FileService fileService;

    public SampleController(SampleService sampleService) {
        this.sampleService = sampleService;
    }

    /**
     * Endpoint para crear una muestra
     *
     * @param sampleDTO Datos de la muestra
     * @return ResponseMessage con éxito o error
     */
    @PostMapping("/create")
    public ResponseEntity<ResponseMessage> createSample(
            @Valid @ModelAttribute SampleCreateRequestDTO sampleDTO) {
        ResponseMessage response = sampleService.createSample(sampleDTO);
        return ResponseEntity.ok(response);
    }

    /**
     * Endpoint para agregar un nuevo análisis a una muestra existente
     *
     * @param sampleId    ID de la muestra
     * @param analysisDTO DTO con la información del análisis a agregar
     * @return ResponseEntity con el resultado de la operación
     */
    @PostMapping("/{sampleId}/analysis")
    public ResponseEntity<ResponseMessage> addAnalysisToSample(
            @PathVariable String sampleId,
            @ModelAttribute AnalysesAdditionDTO analysisDTO) {
        ResponseMessage response = sampleService.addAnalysisToSample(sampleId, analysisDTO);
        return ResponseEntity.ok(response);
    }

    @GetMapping("")
    public ResponseEntity<List<Sample>> getAllSamples() {
        return ResponseEntity.ok(sampleService.getAllSamples());
    }

    @GetMapping("/by-beekeeper")
    public ResponseEntity<List<Sample>> getSamplesByEmailBeekeeper() {
        return ResponseEntity.ok(sampleService.getSamplesByEmailBeekeeper());
    }


    /**
     * Endpoint para obtener una muestra por ID
     *
     * @param sampleId ID de la muestra
     * @return Muestra encontrada o mensaje de error
     */
    @GetMapping("/{sampleId}")
    public ResponseEntity<?> getSampleById(@PathVariable String sampleId) {
        try {
            return ResponseEntity.ok(sampleService.getSampleById(sampleId));
        } catch (Exception e) {
            LOGGER.error("Error al obtener la muestra: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ResponseMessage.builder().message("Error al obtener la muestra").success(false).build());
        }
    }

    /**
     * Endpoint para eliminar una muestra por ID
     *
     * @param sampleId ID de la muestra
     * @return Mensaje de éxito o error
     */
    @DeleteMapping("/{sampleId}")
    public ResponseEntity<ResponseMessage> deleteSample(@PathVariable String sampleId) {
        ResponseMessage response = sampleService.deleteSample(sampleId);
        return ResponseEntity.ok(response);
    }

    @PutMapping("")
    public ResponseEntity<ResponseMessage> updateSample(@ModelAttribute SampleRequestDTO sampleDTO) {
        return ResponseEntity.ok(sampleService.updateSample(sampleDTO));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<ResponseMessage> toggleSampleStatus(@PathVariable String id) {
        ResponseMessage response = sampleService.toggleSampleStatus(id);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/download")
    public ResponseEntity<Resource> downloadFile(@RequestParam("filePath") String filePath) {
        try {
            // FileService se encarga de validar la ruta segura
            byte[] fileData = fileService.downloadFile(filePath);

            // Extraer solo el nombre del archivo
            String fileName = Paths.get(filePath).getFileName().toString();

            // Preparar el recurso
            ByteArrayResource resource = new ByteArrayResource(fileData);

            return ResponseEntity.ok()
                    .contentType(MediaType.APPLICATION_OCTET_STREAM)
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + fileName + "\"")
                    .body(resource);
        } catch (FileStorageException e) {
            LOGGER.error("Error al descargar el archivo: {}", filePath, e);
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(null);
        }
    }

    @GetMapping("/download-sample/{sampleName}")
    public ResponseEntity<byte[]> downloadSampleFolder(@PathVariable String sampleName) {
        String folderPath = sampleName;
        byte[] zipData = fileService.downloadFolderAsZip(folderPath);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
        headers.setContentDisposition(ContentDisposition.attachment().filename(folderPath + ".zip").build());

        return new ResponseEntity<>(zipData, headers, HttpStatus.OK);
    }

    /**
     * Endpoint para eliminar un subanalisis específico por su ID
     *
     * @param sampleId      ID de la muestra
     * @param subAnalysisId ID del subanalisis a eliminar
     * @return Mensaje de éxito o error
     */
    @DeleteMapping("/{sampleId}/subanalysis/{subAnalysisId}")
    public ResponseEntity<ResponseMessage> deleteSubAnalysis(
            @PathVariable String sampleId,
            @PathVariable String subAnalysisId) {
        try {
            LOGGER.info("Recibiendo solicitud para eliminar subanalisis con ID: {} de la muestra: {}",
                    subAnalysisId, sampleId);

            ResponseMessage response = sampleService.deleteSubAnalysis(sampleId, subAnalysisId);
            return ResponseEntity.ok(response);
        } catch (ResourceNotFoundException e) {
            LOGGER.error("Recurso no encontrado: {}", e.getMessage());
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(ResponseMessage.builder()
                            .success(false)
                            .message(e.getMessage())
                            .build());
        } catch (Exception e) {
            LOGGER.error("Error al eliminar el subanalisis: {}", e.getMessage(), e);
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ResponseMessage.builder()
                            .success(false)
                            .message("Error al eliminar el subanalisis: " + e.getMessage())
                            .build());
        }
    }

    /**
     * Endpoint para eliminar el consentimiento informado de una muestra
     *
     * @param sampleId ID de la muestra
     * @return Mensaje de éxito o error
     */
    @DeleteMapping("/{sampleId}/informed-consent")
    public ResponseEntity<ResponseMessage> deleteInformedConsent(@PathVariable String sampleId) {
        try {
            LOGGER.info("Recibiendo solicitud para eliminar consentimiento informado de la muestra: {}", sampleId);

            ResponseMessage response = sampleService.deleteInformedConsent(sampleId);
            return ResponseEntity.ok(response);
        } catch (ResourceNotFoundException e) {
            LOGGER.error("Recurso no encontrado: {}", e.getMessage());
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(ResponseMessage.builder()
                            .success(false)
                            .message(e.getMessage())
                            .build());
        } catch (Exception e) {
            LOGGER.error("Error al eliminar el consentimiento informado: {}", e.getMessage(), e);
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ResponseMessage.builder()
                            .success(false)
                            .message("Error al eliminar el consentimiento informado: " + e.getMessage())
                            .build());
        }
    }


    /**
     * Endpoint para eliminar el consentimiento informado de una muestra
     *
     * @param sampleId ID de la muestra
     * @return Mensaje de éxito o error
     */
    @PostMapping("/{sampleId}/email/send")
    public ResponseEntity<ResponseMessage> sendInformationEmail(@PathVariable String sampleId) {
        try {
            LOGGER.info("Enviando Email");
            ResponseMessage response = sampleService.sendEmailToAssociatedSample(sampleId);
            return ResponseEntity.ok(response);
        } catch (Exception e) {

            LOGGER.error("Error al enviar Email: {}", e.getMessage(), e);
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ResponseMessage.builder()
                            .success(false)
                            .message("Error al enviar el Email: " + e.getMessage())
                            .build());
        }
    }

    /**
     * Endpoint para enviar un email solicitando la correlación a una muestra
     *
     * @param sampleId ID de la muestra
     * @return Mensaje de éxito o error
     */
    @PostMapping("/{sampleId}/request-correlation")
    public ResponseEntity<ResponseMessage> requestCorrelationEmail(@PathVariable String sampleId) {
            LOGGER.info("Solicitud para enviar correo de correlación para la muestra {}", sampleId);

            ResponseMessage response = sampleService.sendCorrelationRequestEmail(sampleId);

            return ResponseEntity.ok(response);
    }


    /**
     * Endpoint para adjuntar el informe de correlación a una muestra
     *
     * @param sampleId ID único de la muestra
     * @param file     Archivo PDF correspondiente al informe de correlación
     * @return ResponseEntity con un mensaje de éxito o error
     */
    @PostMapping(value = "/{sampleId}/correlation",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ResponseMessage> uploadCorrelationReport(
            @PathVariable("sampleId") String sampleId,
            @RequestPart("file") MultipartFile file
    ) {
        LOGGER.info("Solicitud para adjuntar informe de correlación a la muestra con ID {}", sampleId);

        ResponseMessage response = sampleService.attachCorrelationReport(sampleId, file);

        LOGGER.info("Informe de correlación adjuntado correctamente para la muestra con ID {}", sampleId);

        return ResponseEntity.ok(response);
    }
}