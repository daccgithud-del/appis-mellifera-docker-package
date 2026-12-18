package com.apismellifera.service;

import com.apismellifera.dto.*;
import com.apismellifera.entity.*;
import com.apismellifera.exception.DuplicateResourceException;
import com.apismellifera.exception.InvalidValueException;
import com.apismellifera.exception.ResourceNotFoundException;
import com.apismellifera.jwt.JwtUtil;
import com.apismellifera.mapper.AnalysesMapper;
import com.apismellifera.repository.*;
import jakarta.mail.MessagingException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.text.SimpleDateFormat;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class SampleService {

    private static final Logger LOGGER = LoggerFactory.getLogger(SampleService.class);

    @Autowired
    private SampleRepository sampleRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AnalysesRepository analysesRepository;

    @Autowired
    private SubAnalysesRepository subAnalysesRepository;

    @Autowired
    private UploadDocumentsRepository uploadDocumentRepository;

    @Autowired
    private NamingService namingService;

    @Autowired
    private FileService fileService;

//    @Autowired
//    private GoogleDriveFileService googleDriveFileService;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private TokenService tokenService;

    @Autowired
    private DocumentMetadataService documentMetadataService;

    @Autowired
    private EmailService emailService;

    /**
     * Crea una nueva muestra con archivos asociados
     */
    @Transactional
    public ResponseMessage createSample(SampleCreateRequestDTO sampleDTO) {
        LOGGER.info("Iniciando la creación de la muestra...");

        if (isBlank(sampleDTO.getEmailBeekeeper())) {
            throw new InvalidValueException("El email del apicultor es obligatorio");
        }

        // Generar nombre de muestra
        int sampleNumber = (sampleDTO.getName() != null && sampleDTO.getName() > 0) ? sampleDTO.getName() // Usar el número proporcionado si es válido
                : namingService.generateNextSampleNumber(); // Generar automáticamente si no se proporciona

        String sampleName = namingService.generateSampleName(sampleNumber);

        // Validar si ya existe una muestra con ese nombre
        if (sampleRepository.existsByName(sampleName)) {
            LOGGER.error("La muestra con el nombre {} ya existe.", sampleName);
            throw new DuplicateResourceException("La muestra con el nombre '" + sampleName + "' ya existe.");
        }

        LOGGER.info("Nombre de la muestra generado/validado: {}", sampleName);

        // Guardar consentimiento informado
        UploadDocument informedConsent = new UploadDocument();
        // googleDriveFileService.uploadFile(sampleName,sampleDTO.getInformedConsent(), "Consentimiento Informado");
        String informedConsentPath = fileService.uploadFile(sampleName, sampleDTO.getInformedConsent(), "Consentimiento Informado");
        DocumentMetadataService.DocumentMetadata informedConsentMetadata = documentMetadataService.extractMetadata(sampleDTO.getInformedConsent());
        informedConsent.setName("Consentimiento Informado " + sampleName);
        informedConsent.setRoute(informedConsentPath);
        informedConsent.setType(informedConsentMetadata.getType());
        informedConsent.setExtension(informedConsentMetadata.getExtension());

        uploadDocumentRepository.save(informedConsent);

        // Procesar análisis y guardar archivos
        List<Analyses> analysesList = sampleDTO.getAnalyses().stream().map(analysesRequest -> {
            String analysisId = namingService.getAnalysisPrefix(analysesRequest.getAnalysesName(), sampleNumber);

            // Crear y asociar subanálisis
            List<SubAnalyses> subAnalysesList = analysesRequest.getSubAnalyses().stream().map(subAnalysesDTO -> {
                String subAnalysesId = namingService.getSubAnalysisPrefix(subAnalysesDTO.getSubAnalysesName(), sampleNumber);

                // Guardar archivo del subanálisis
                String subAnalysesRoute = fileService.uploadFile(sampleName + "/" + analysisId, subAnalysesDTO.getDocument(), subAnalysesId);

                // Crear metadata y documento
                DocumentMetadataService.DocumentMetadata metadata = documentMetadataService.extractMetadata(subAnalysesDTO.getDocument());
                UploadDocument uploadDocument = new UploadDocument();
                uploadDocument.setName(subAnalysesId);
                uploadDocument.setRoute(subAnalysesRoute);
                uploadDocument.setType(metadata.getType());
                uploadDocument.setExtension(metadata.getExtension());

                // Guardar documento antes de asignarlo
                uploadDocumentRepository.save(uploadDocument);

                // Asociar documento al subanálisis
                SubAnalyses subAnalyses = new SubAnalyses();
                subAnalyses.setSubAnalysesId(subAnalysesId);
                subAnalyses.setSubAnalysesName(subAnalysesDTO.getSubAnalysesName());
                subAnalyses.setComment(subAnalysesDTO.getComment());
                subAnalyses.setDocument(uploadDocument);

                // Guardar subanálisis antes de retornarlo
                subAnalysesRepository.save(subAnalyses);

                return subAnalyses;
            }).collect(Collectors.toList());


            // Crear entidad Analysis
            Analyses analyses = new Analyses();
            analyses.setAnalysesId(analysisId);
            analyses.setAnalysesName(analysesRequest.getAnalysesName());
            analyses.setSubAnalyses(subAnalysesList); // Asosciar sub anlisis

            // Guardar análisis antes de retornarlo
            analysesRepository.save(analyses);

            return analyses;
        }).collect(Collectors.toList());


        // Crear entidad Sample
        String comment = sampleDTO.getComment();
        Sample sample = new Sample();
        sample.setName(sampleName);
        sample.setEmailBeekeeper(sampleDTO.getEmailBeekeeper());
        sample.setTypeContainer(sampleDTO.getTypeContainer());
        sample.setDateHarvest(sampleDTO.getDateHarvest());
        sample.setDateReceipt(sampleDTO.getDateReceipt());
        sample.setComment(isBlank(comment) ? "Sin comentarios" : comment);
        sample.setInformedConsent(informedConsent);
        sample.setAnalyses(analysesList);

        // Guardar la muestra en el repositorio
        sampleRepository.save(sample);

        // Validar el si el email del apicultor esta registrado
//        try {
//            String emailBeekeeper = sampleDTO.getEmailBeekeeper();
//            if (userRepository.existsByEmail(emailBeekeeper)) {
//                LOGGER.info("El email {} se encuentra registrado en el sistema", sampleName);
//                emailService.sendEmail(emailBeekeeper, emailService.getSampleAssociatedSubjectForUnregisteredUser(), emailService.getSampleAssociatedMessageForUnregisteredUser(emailBeekeeper));
//            } else {
//                LOGGER.info("El email {} no se encuentra registrado en el sistema", sampleName);
//                emailService.sendEmail(emailBeekeeper, emailService.getSampleAssociatedSubjectForRegisteredUser(), emailService.getSampleAssociatedMessageForRegisteredUser(emailBeekeeper));
//            }
//        } catch (MessagingException e) {
//            LOGGER.error("Error al enviar el correo electronico", sampleName);
//            throw new RuntimeException(e);
//        }

        LOGGER.info("Muestra creada exitosamente con ID: {}", sample.getName());
        return ResponseMessage.builder().success(true).message("Muestra creada exitosamente").build();
    }

    /**
     * Agrega un nuevo análisis y sus subanálisis a una muestra existente
     *
     * @param sampleId    ID de la muestra
     * @param analysesDTO DTO con la información del análisis a agregar
     * @return ResponseMessage con el resultado de la operación
     */
    @Transactional
    public ResponseMessage addAnalysisToSample(String sampleId, AnalysesAdditionDTO analysesDTO) {
        LOGGER.info("Iniciando adición de análisis a la muestra con ID: {}", sampleId);

        if (analysesDTO.getAnalyses() == null || analysesDTO.getAnalyses().isEmpty()) {
            LOGGER.error("No se proporcionaron análisis para agregar");
            throw new InvalidValueException("Debe proporcionar al menos un análisis para agregar");
        }

        // Buscar la muestra existente
        Sample sample = sampleRepository.findById(sampleId).orElseThrow(() -> {
            LOGGER.error("Muestra no encontrada con ID: {}", sampleId);
            throw new ResourceNotFoundException("Muestra no encontrada con ID: " + sampleId);
        });

        // Obtener el número de muestra para generar IDs
        int sampleNumber = Integer.parseInt(sample.getName().replace("Muestra-", ""));


        // Verificar si excede el máximo de análisis permitidos
        int totalAnalyses = sample.getAnalyses().size() + analysesDTO.getAnalyses().size();
        if (totalAnalyses > 5) {
            LOGGER.error("La muestra excedería el máximo de 5 análisis permitidos");
            throw new InvalidValueException("La muestra no puede contener más de 5 análisis. Actualmente tiene "
                    + sample.getAnalyses().size() + " y está intentando agregar " + analysesDTO.getAnalyses().size());
        }

        // Lista para almacenar los nuevos análisis
        List<Analyses> newAnalysesList = new ArrayList<>();

        // Procesar cada análisis en la lista
        for (AnalysesCreateRequestDTO analysisDTO : analysesDTO.getAnalyses()) {
            // Validar si el análisis ya existe en la muestra
            String analysisId = namingService.getAnalysisPrefix(analysisDTO.getAnalysesName(), sampleNumber);
            Optional<Analyses> existingAnalysis = sample.getAnalyses().stream()
                    .filter(a -> a.getAnalysesId().equals(analysisId) ||
                            a.getAnalysesName().equals(analysisDTO.getAnalysesName()))
                    .findFirst();

            if (existingAnalysis.isPresent()) {
                LOGGER.info("El análisis '{}' ya existe en la muestra {}. Verificando subanálisis...",
                        analysisDTO.getAnalysesName(), sampleId);

                Analyses analysis = existingAnalysis.get();
                List<SubAnalyses> newSubAnalyses = new ArrayList<>();

                // Procesar subanálisis
                for (SubAnalysesCreateRequestDTO subAnalysesDTO : analysisDTO.getSubAnalyses()) {
                    String subAnalysisId = namingService.getSubAnalysisPrefix(subAnalysesDTO.getSubAnalysesName(), sampleNumber);

                    // Verificar si el subanálisis ya existe en este análisis
                    boolean subAnalysisExists = analysis.getSubAnalyses().stream()
                            .anyMatch(s -> s.getSubAnalysesId().equals(subAnalysisId) ||
                                    s.getSubAnalysesName().equals(subAnalysesDTO.getSubAnalysesName()));

                    if (subAnalysisExists) {
                        LOGGER.warn("El subanálisis '{}' ya existe en el análisis. Se omitirá.",
                                subAnalysesDTO.getSubAnalysesName());
                        continue;
                    }

                    // Guardar archivo del subanálisis
                    String subAnalysesRoute = fileService.uploadFile(sample.getName() + "/" + analysis.getAnalysesId(),
                            subAnalysesDTO.getDocument(),
                            subAnalysisId);

                    // Crear metadata y documento
                    DocumentMetadataService.DocumentMetadata metadata = documentMetadataService.extractMetadata(subAnalysesDTO.getDocument());
                    UploadDocument uploadDocument = new UploadDocument();
                    uploadDocument.setName(subAnalysisId);
                    uploadDocument.setRoute(subAnalysesRoute);
                    uploadDocument.setType(metadata.getType());
                    uploadDocument.setExtension(metadata.getExtension());

                    // Guardar documento
                    uploadDocumentRepository.save(uploadDocument);

                    // Crear y guardar subanálisis
                    SubAnalyses subAnalyses = new SubAnalyses();
                    subAnalyses.setSubAnalysesId(subAnalysisId);
                    subAnalyses.setSubAnalysesName(subAnalysesDTO.getSubAnalysesName());
                    subAnalyses.setComment(subAnalysesDTO.getComment());
                    subAnalyses.setDocument(uploadDocument);

                    subAnalysesRepository.save(subAnalyses);
                    newSubAnalyses.add(subAnalyses);
                }

                if (newSubAnalyses.isEmpty()) {
                    LOGGER.error("No se agregaron nuevos subanálisis al análisis '{}'", analysisDTO.getAnalysesName());
                    throw new InvalidValueException("No se proporcionaron subanálisis nuevos para el análisis '" +
                            analysisDTO.getAnalysesName() + "'");
                }

                // Agregar los nuevos subanálisis a la lista existente
                List<SubAnalyses> updatedSubAnalysesList = new ArrayList<>(analysis.getSubAnalyses());
                updatedSubAnalysesList.addAll(newSubAnalyses);
                analysis.setSubAnalyses(updatedSubAnalysesList);

                // Guardar el análisis actualizado
                analysesRepository.save(analysis);
                LOGGER.info("Se han agregado {} nuevos subanálisis al análisis '{}'",
                        newSubAnalyses.size(), analysis.getAnalysesName());

                continue; // Continuar con el siguiente análisis
            }

            // Verificar duplicados dentro del lote actual de análisis a agregar
            boolean duplicateInBatch = newAnalysesList.stream()
                    .anyMatch(a -> a.getAnalysesName().equals(analysisDTO.getAnalysesName()));

            if (duplicateInBatch) {
                LOGGER.error("Análisis duplicado en el lote: {}", analysisDTO.getAnalysesName());
                throw new DuplicateResourceException("Análisis duplicado en el lote a agregar: " + analysisDTO.getAnalysesName());
            }

            // Validar el análisis a agregar
            AnalysesRequestDTO analysesMappedDTO = AnalysesMapper.toAnalysesRequestDTO(analysisDTO);
            validateAnalysis(analysesMappedDTO);

            // Crear el análisis y sus subanálisis
            List<SubAnalyses> subAnalysesList = analysisDTO.getSubAnalyses().stream().map(subAnalysesDTO -> {
                // Validar que el subanálisis no exista ya en cualquier análisis de la muestra
                String subAnalysisId = namingService.getSubAnalysisPrefix(subAnalysesDTO.getSubAnalysesName(), sampleNumber);

                // Verificar en los análisis existentes de la muestra
                boolean subAnalysisExists = sample.getAnalyses().stream()
                        .flatMap(a -> a.getSubAnalyses().stream())
                        .anyMatch(s -> s.getSubAnalysesId().equals(subAnalysisId) ||
                                s.getSubAnalysesName().equals(subAnalysesDTO.getSubAnalysesName()));

                if (subAnalysisExists) {
                    LOGGER.error("El subanálisis '{}' ya existe en la muestra {}", subAnalysesDTO.getSubAnalysesName(), sampleId);
                    throw new DuplicateResourceException("El subanálisis '" + subAnalysesDTO.getSubAnalysesName() + "' ya existe en la muestra");
                }

                // Verificar en los nuevos análisis que vamos a agregar
                boolean subAnalysisExistsInBatch = newAnalysesList.stream()
                        .flatMap(a -> a.getSubAnalyses().stream())
                        .anyMatch(s -> s.getSubAnalysesName().equals(subAnalysesDTO.getSubAnalysesName()));

                if (subAnalysisExistsInBatch) {
                    LOGGER.error("El subanálisis '{}' está duplicado en el lote a agregar", subAnalysesDTO.getSubAnalysesName());
                    throw new DuplicateResourceException("El subanálisis '" + subAnalysesDTO.getSubAnalysesName() + "' está duplicado en el lote a agregar");
                }

                // Guardar archivo del subanálisis
                String subAnalysesRoute = fileService.uploadFile(sample.getName() + "/" + analysisId,
                        subAnalysesDTO.getDocument(),
                        subAnalysisId);

                // Crear metadata y documento
                DocumentMetadataService.DocumentMetadata metadata = documentMetadataService.extractMetadata(subAnalysesDTO.getDocument());
                UploadDocument uploadDocument = new UploadDocument();
                uploadDocument.setName(subAnalysisId);
                uploadDocument.setRoute(subAnalysesRoute);
                uploadDocument.setType(metadata.getType());
                uploadDocument.setExtension(metadata.getExtension());

                // Guardar documento
                uploadDocumentRepository.save(uploadDocument);

                // Crear y guardar subanálisis
                SubAnalyses subAnalyses = new SubAnalyses();
                subAnalyses.setSubAnalysesId(subAnalysisId);
                subAnalyses.setSubAnalysesName(subAnalysesDTO.getSubAnalysesName());
                subAnalyses.setComment(subAnalysesDTO.getComment());
                subAnalyses.setDocument(uploadDocument);

                subAnalysesRepository.save(subAnalyses);

                return subAnalyses;
            }).collect(Collectors.toList());

            // Crear y guardar el análisis
            Analyses newAnalysis = new Analyses();
            newAnalysis.setAnalysesId(analysisId);
            newAnalysis.setAnalysesName(analysisDTO.getAnalysesName());
            newAnalysis.setSubAnalyses(subAnalysesList);

            analysesRepository.save(newAnalysis);
            newAnalysesList.add(newAnalysis);
        }

        // Agregar los nuevos análisis a la muestra
        List<Analyses> currentAnalyses = new ArrayList<>(sample.getAnalyses());
        currentAnalyses.addAll(newAnalysesList);
        sample.setAnalyses(currentAnalyses);

        // Guardar la muestra actualizada
        sampleRepository.save(sample);

        // Notificar al apicultor sobre la actualización
        try {
            String emailBeekeeper = sample.getEmailBeekeeper();
            String subject = userRepository.existsByEmail(emailBeekeeper) ?
                    emailService.getSampleUpdatedSubjectForRegisteredUser() :
                    emailService.getSampleUpdatedSubjectForUnregisteredUser();

            String message = userRepository.existsByEmail(emailBeekeeper) ?
                    emailService.getSampleAssociatedMessageForRegisteredUser(emailBeekeeper) :
                    emailService.getSampleAssociatedMessageForUnregisteredUser(emailBeekeeper);

            emailService.sendEmail(emailBeekeeper, subject, message);
            LOGGER.info("Notificación enviada al apicultor: {}", emailBeekeeper);
        } catch (MessagingException e) {
            LOGGER.error("Error al enviar el correo electrónico: {}", e.getMessage());
            // No interrumpir el flujo, solo registrar el error
        }

        LOGGER.info("Se han agregado {} análisis exitosamente a la muestra {}", newAnalysesList.size(), sampleId);
        return ResponseMessage.builder()
                .success(true)
                .message("Análisis agregados exitosamente a la muestra")
                .build();
    }

    /**
     * Obtiene una muestra por su ID
     */
    public Sample getSampleById(String sampleId) {
        try {
            LOGGER.info("Buscando muestra con ID: {}", sampleId);

            // Buscar la muestra en el repositorio
            return sampleRepository.findById(sampleId).orElseThrow(() -> {
                LOGGER.error("Muestra no encontrada con ID: {}", sampleId);
                throw new ResourceNotFoundException("Muestra no encontrada con ID: " + sampleId);
            });

        } catch (ResourceNotFoundException e) {
            throw e;
        }
    }

    /**
     * Obtiene varias muestras por el email
     */
    public List<Sample> getSamplesByEmailBeekeeper() {
        try {
            String username = tokenService.getCurrentUsername();

            User user = userRepository.findByUsername(username)
                    .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado con username: " + username));

            String email = user.getEmail();

            LOGGER.info("Buscando muestras del email: {}", email);

            // Buscar la muestra en el repositorio
            List<Sample> samples = sampleRepository.findByEmailBeekeeper(email);

            if (samples.isEmpty()) {
                LOGGER.error("No se encontró ninguna muestra para el email: {}", email);
                throw new ResourceNotFoundException("No se encontró ninguna muestra para el email: " + email);
            }

            return samples;

        } catch (ResourceNotFoundException e) {
            throw e;
        }
    }

    /**
     * Obtiene todas las muestras existentes
     */
    public List<Sample> getAllSamples() {
        LOGGER.info("Obteniendo todas las muestras...");

        List<Sample> samples = sampleRepository.findAll();

        if (samples.isEmpty()) {
            LOGGER.warn("No se encontraron muestras registradas");
            throw new ResourceNotFoundException("No se encontraron muestras");
        }

        LOGGER.info("Total de muestras encontradas: {}", samples.size());
        return samples;
    }

    /**
     * Elimina una muestra por su ID junto con sus archivos asociados
     */
    @Transactional
    public ResponseMessage deleteSample(String sampleId) {
        try {
            LOGGER.info("Iniciando eliminación de la muestra con ID: {}", sampleId);

            // Buscar la muestra
            Sample sample = sampleRepository.findById(sampleId).orElseThrow(() -> {
                LOGGER.error("Muestra no encontrada con ID: {}", sampleId);
                throw new ResourceNotFoundException("Muestra no encontrada con ID: " + sampleId);
            });

            // Eliminar archivos asociados
            fileService.deleteFolder(sample.getName());

            // Eliminar consentimiento informado
            uploadDocumentRepository.deleteById(sample.getInformedConsent().getId());

            // Eliminar subanálisis y sus documentos
            sample.getAnalyses().forEach(analysis -> {
                analysis.getSubAnalyses().forEach(subAnalysis -> {
                    UploadDocument document = subAnalysis.getDocument();
                    if (document != null) {
                        uploadDocumentRepository.delete(document);
                    }
                    subAnalysesRepository.delete(subAnalysis);
                });
                analysesRepository.delete(analysis);
            });

            // Eliminar la muestra del repositorio
            sampleRepository.delete(sample);

            LOGGER.info("Muestra eliminada exitosamente: {}", sampleId);
            return ResponseMessage.builder().success(true).message("Muestra eliminada exitosamente").build();

        } catch (ResourceNotFoundException e) {
            throw e;
        } catch (Exception e) {
            LOGGER.error("Error al eliminar la muestra: {}", e.getMessage(), e);
            throw new RuntimeException("Error al eliminar la muestra: {}" + e.getMessage());
        }
    }

    /**
     * Elimina un subanalisis específico por su ID junto con su documento asociado
     *
     * @param sampleId      ID de la muestra
     * @param subAnalysisId ID del subanalisis a eliminar
     * @return ResponseMessage con el resultado de la operación
     */
    @Transactional
    public ResponseMessage deleteSubAnalysis(String sampleId, String subAnalysisId) {
        try {
            LOGGER.info("Iniciando eliminación del subanalisis con ID: {} de la muestra: {}", subAnalysisId, sampleId);

            // Buscar la muestra
            Sample sample = sampleRepository.findById(sampleId).orElseThrow(() -> {
                LOGGER.error("Muestra no encontrada con ID: {}", sampleId);
                throw new ResourceNotFoundException("Muestra no encontrada con ID: " + sampleId);
            });

            // Variable para rastrear si se encontró el subanalisis
            boolean subAnalysisFound = false;
            Analyses parentAnalysis = null;
            String parentAnalysisId = null;

            // Buscar el subanalisis dentro de los análisis de la muestra
            for (Analyses analysis : sample.getAnalyses()) {
                List<SubAnalyses> subAnalysesList = analysis.getSubAnalyses();
                List<SubAnalyses> updatedSubAnalysesList = new ArrayList<>();

                for (SubAnalyses subAnalysis : subAnalysesList) {
                    if (subAnalysis.getId().equals(subAnalysisId)) {
                        // Encontrado el subanalisis a eliminar
                        subAnalysisFound = true;
                        parentAnalysis = analysis;
                        parentAnalysisId = analysis.getId();

                        // Eliminar el documento asociado al subanalisis
                        UploadDocument document = subAnalysis.getDocument();
                        if (document != null) {
                            LOGGER.info("Eliminando documento asociado al subanalisis: {}", document.getRoute());
                            fileService.deleteFile(document.getRoute());
                            uploadDocumentRepository.deleteById(document.getId());
                        }

                        // Eliminar el subanalisis de la base de datos
                        subAnalysesRepository.deleteById(subAnalysisId);
                        LOGGER.info("Subanalisis eliminado con ID: {}", subAnalysisId);
                    } else {
                        // Mantener los demás subanalisis
                        updatedSubAnalysesList.add(subAnalysis);
                    }
                }

                // Actualizar la lista de subanalisis si se realizó algún cambio
                if (subAnalysisFound && parentAnalysis != null) {
                    // Verificar si el análisis quedó sin subanálisis
                    if (updatedSubAnalysesList.isEmpty()) {
                        LOGGER.info("El análisis {} ha quedado sin subanálisis, se procederá a eliminarlo", parentAnalysisId);

                        // Eliminar el análisis de la base de datos
                        analysesRepository.deleteById(parentAnalysisId);

                        // Eliminar el análisis de la lista de análisis de la muestra
                        String finalParentAnalysisId = parentAnalysisId;
                        List<Analyses> updatedAnalysesList = sample.getAnalyses().stream()
                                .filter(a -> !a.getId().equals(finalParentAnalysisId))
                                .collect(Collectors.toList());
                        sample.setAnalyses(updatedAnalysesList);
                    } else {
                        // Actualizar el análisis con la lista reducida de subanálisis
                        analysis.setSubAnalyses(updatedSubAnalysesList);
                        analysesRepository.save(analysis);
                    }
                    break;
                }
            }

            if (!subAnalysisFound) {
                LOGGER.error("Subanalisis con ID: {} no encontrado en la muestra: {}", subAnalysisId, sampleId);
                throw new ResourceNotFoundException("Subanalisis no encontrado con ID: " + subAnalysisId);
            }

            // Actualizar la muestra en la base de datos
            sampleRepository.save(sample);

            LOGGER.info("Subanalisis eliminado exitosamente: {}", subAnalysisId);
            return ResponseMessage.builder().success(true).message("Subanalisis eliminado exitosamente").build();

        } catch (ResourceNotFoundException e) {
            throw e;
        } catch (Exception e) {
            LOGGER.error("Error al eliminar el subanalisis: {}", e.getMessage(), e);
            throw new RuntimeException("Error al eliminar el subanalisis: " + e.getMessage());
        }
    }

    /**
     * Elimina el consentimiento informado de una muestra específica
     *
     * @param sampleId ID de la muestra
     * @return ResponseMessage con el resultado de la operación
     */
    @Transactional
    public ResponseMessage deleteInformedConsent(String sampleId) {
        try {
            LOGGER.info("Iniciando eliminación del consentimiento informado de la muestra con ID: {}", sampleId);

            // Buscar la muestra
            Sample sample = sampleRepository.findById(sampleId).orElseThrow(() -> {
                LOGGER.error("Muestra no encontrada con ID: {}", sampleId);
                throw new ResourceNotFoundException("Muestra no encontrada con ID: " + sampleId);
            });

            // Verificar si la muestra tiene un consentimiento informado
            UploadDocument consent = sample.getInformedConsent();
            if (consent == null) {
                LOGGER.warn("La muestra no tiene un consentimiento informado asociado");
                return ResponseMessage.builder()
                        .success(false)
                        .message("La muestra no tiene un consentimiento informado asociado")
                        .build();
            }

            // Eliminar el archivo físico del consentimiento
            LOGGER.info("Eliminando archivo de consentimiento informado: {}", consent.getRoute());
            fileService.deleteFile(consent.getRoute());

            // Eliminar el registro del documento en la base de datos
            uploadDocumentRepository.deleteById(consent.getId());
            LOGGER.info("Documento de consentimiento eliminado con ID: {}", consent.getId());

            // Establecer el consentimiento como null en la muestra
            sample.setInformedConsent(null);

            // Guardar los cambios en la muestra
            sampleRepository.save(sample);

            LOGGER.info("Consentimiento informado eliminado exitosamente de la muestra: {}", sampleId);
            return ResponseMessage.builder()
                    .success(true)
                    .message("Consentimiento informado eliminado exitosamente")
                    .build();

        } catch (ResourceNotFoundException e) {
            throw e;
        } catch (Exception e) {
            LOGGER.error("Error al eliminar el consentimiento informado: {}", e.getMessage(), e);
            throw new RuntimeException("Error al eliminar el consentimiento informado: " + e.getMessage());
        }
    }

    @Transactional
    public ResponseMessage updateSample(SampleRequestDTO sampleDTO) {
        LOGGER.info("Iniciando actualización de la muestra: {}", sampleDTO);

        // Buscar muestra existente
        Sample sample = sampleRepository.findById(sampleDTO.getId()).orElseThrow(() -> new ResourceNotFoundException("Sample no encontrada con ID: " + sampleDTO.getId()));

        // Actualizar campos básicos si vienen en el DTO
        if (sampleDTO.getName() != null && sampleDTO.getName() > 0) {
            String newSampleName = namingService.generateSampleName(sampleDTO.getName());

            // Verificar si el nuevo nombre es diferente del actual
            if (!sample.getName().equals(newSampleName)) {
                if (sampleRepository.existsByName(newSampleName)) {
                    throw new DuplicateResourceException("La muestra con el nombre '" + newSampleName + "' ya existe.");
                }

                sample.setName(newSampleName);
                LOGGER.info("Nombre de muestra actualizado a: {}", newSampleName);
            }
        }

        // Actualizar comentario solo si es diferente
        if (sampleDTO.getComment() != null && !sampleDTO.getComment().equals(sample.getComment())) {
            sample.setComment(sampleDTO.getComment());
            LOGGER.info("Comentario de muestra actualizado.");
        }

        // Actualizar email solo si es diferente
        if (sampleDTO.getEmailBeekeeper() != null && !sampleDTO.getEmailBeekeeper().equals(sample.getEmailBeekeeper())) {
            sample.setEmailBeekeeper(sampleDTO.getEmailBeekeeper());
            LOGGER.info("Email del apicultor actualizado.");
        }

        // Actualizar tipo de envase solo si es diferente
        if (sampleDTO.getTypeContainer() != null && !sampleDTO.getTypeContainer().equals(sample.getTypeContainer())) {
            sample.setTypeContainer(sampleDTO.getTypeContainer());
            LOGGER.info("Tipo de envase actualizado.");
        }

        // Actualizar fecha de cosecha solo si es diferente
        if (sampleDTO.getDateHarvest() != null && !sampleDTO.getDateHarvest().equals(sample.getDateHarvest())) {
            sample.setDateHarvest(sampleDTO.getDateHarvest());
            LOGGER.info("Fecha de cosecha actualizada.");
        }

        // Actualizar fecha de recepción solo si es diferente
        if (sampleDTO.getDateReceipt() != null && !sampleDTO.getDateReceipt().equals(sample.getDateReceipt())) {
            sample.setDateReceipt(sampleDTO.getDateReceipt());
            LOGGER.info("Fecha de recepción actualizada.");
        }


        // Validar y actualizar consentimiento informado si se proporciona uno nuevo
        if (sampleDTO.getInformedConsent() != null && !sampleDTO.getInformedConsent().equals(sample.getInformedConsent())) {
            fileService.deleteFile(sample.getInformedConsent().getRoute());
            UploadDocument informedConsent = new UploadDocument();
            String informedConsentPath = fileService.uploadFile(sample.getName(), sampleDTO.getInformedConsent(), "Consentimiento Informado");
            DocumentMetadataService.DocumentMetadata informedConsentMetadata = documentMetadataService.extractMetadata(sampleDTO.getInformedConsent());
            informedConsent.setName("Consentimiento Informado " + sample.getName());
            informedConsent.setRoute(informedConsentPath);
            informedConsent.setType(informedConsentMetadata.getType());
            informedConsent.setExtension(informedConsentMetadata.getExtension());
            uploadDocumentRepository.deleteById(sample.getInformedConsent().getId());
            uploadDocumentRepository.save(informedConsent);
            sample.setInformedConsent(informedConsent);
        }

        // Validar si se envían análisis en el DTO
        if (sampleDTO.getAnalyses() != null && !sampleDTO.getAnalyses().isEmpty()) {
            int sampleNumber = Integer.parseInt(sample.getName().replace("Muestra-", ""));

            // Mapear análisis existentes por ID
            Map<String, Analyses> existingAnalysesMap = sample.getAnalyses().stream().collect(Collectors.toMap(Analyses::getId, analysis -> analysis));

            List<Analyses> updatedAnalyses = new ArrayList<>();

            for (AnalysesRequestDTO analysesRequest : sampleDTO.getAnalyses()) {
                Analyses analysis = analysesRequest.getId() != null ? existingAnalysesMap.get(analysesRequest.getId()) : null;

                if (analysis == null) {
                    validateAnalysis(analysesRequest);
                    String analysisId = namingService.getAnalysisPrefix(analysesRequest.getAnalysesName(), sampleNumber);

                    List<SubAnalyses> subAnalysesList = analysesRequest.getSubAnalyses().stream().map(subAnalysesDTO -> {
                        String subAnalysesId = namingService.getSubAnalysisPrefix(subAnalysesDTO.getSubAnalysesName(), sampleNumber);

                        // Guardar archivo del subanálisis
                        String subAnalysesRoute = fileService.uploadFile(sample.getName() + "/" + analysisId, subAnalysesDTO.getDocument(), subAnalysesId);

                        // Crear metadata y documento
                        DocumentMetadataService.DocumentMetadata metadata = documentMetadataService.extractMetadata(subAnalysesDTO.getDocument());
                        UploadDocument uploadDocument = new UploadDocument();
                        uploadDocument.setName(subAnalysesId);
                        uploadDocument.setRoute(subAnalysesRoute);
                        uploadDocument.setType(metadata.getType());
                        uploadDocument.setExtension(metadata.getExtension());

                        // Guardar documento antes de asignarlo
                        uploadDocumentRepository.save(uploadDocument);

                        // Asociar documento al subanálisis
                        SubAnalyses subAnalyses = new SubAnalyses();
                        subAnalyses.setSubAnalysesId(subAnalysesId);
                        subAnalyses.setSubAnalysesName(subAnalysesDTO.getSubAnalysesName());
                        subAnalyses.setComment(subAnalysesDTO.getComment());
                        subAnalyses.setDocument(uploadDocument);

                        // Guardar subanálisis antes de retornarlo
                        subAnalysesRepository.save(subAnalyses);

                        return subAnalyses;
                    }).collect(Collectors.toList());


                    // Crear entidad Analysis
                    Analyses analyses = new Analyses();
                    analyses.setAnalysesId(analysisId);
                    analyses.setAnalysesName(analysesRequest.getAnalysesName());
                    analyses.setSubAnalyses(subAnalysesList); // Asosciar sub anlisis

                    // Guardar análisis antes de retornarlo
                    analysesRepository.save(analyses);

                    updatedAnalyses.add(analyses);
                } else {

                    // Mapear subanálisis existentes por ID
                    Map<String, SubAnalyses> existingSubAnalysesMap = analysis.getSubAnalyses() != null ? analysis.getSubAnalyses().stream().collect(Collectors.toMap(SubAnalyses::getId, sub -> sub)) : new HashMap<>();

                    List<SubAnalyses> updatedSubAnalyses = new ArrayList<>();

                    for (SubAnalysesRequestDTO subDTO : analysesRequest.getSubAnalyses()) {
                        SubAnalyses subAnalysis = subDTO.getId() != null ? existingSubAnalysesMap.get(subDTO.getId()) : null;

                        boolean subAnalysisNameChanged = subAnalysis != null && subDTO.getSubAnalysesName() != null && !subAnalysis.getSubAnalysesName().equals(subDTO.getSubAnalysesName());

                        // Validar solo si es nuevo o si cambió el nombre
                        if (subAnalysis == null || subAnalysisNameChanged) {

                            String subAnalysesId = namingService.getSubAnalysisPrefix(subDTO.getSubAnalysesName(), sampleNumber);

                            // Guardar archivo del subanálisis
                            String subAnalysesRoute = "";
                            UploadDocument uploadDocument = new UploadDocument();

                            if (subAnalysisNameChanged) {
                                subAnalysesRoute = fileService.renameSubAnalysisFile(subAnalysis.getDocument().getRoute(), subAnalysesId);
                                uploadDocument.setName(subAnalysesId);
                                subAnalysis.getDocument().setRoute(subAnalysesRoute);
                                uploadDocumentRepository.save(subAnalysis.getDocument());
                            } else {
                                subAnalysesRoute = fileService.uploadFile(sample.getName() + "/" + analysis.getAnalysesId(), subDTO.getDocument(), subAnalysesId);
                                // Crear metadata y documento
                                DocumentMetadataService.DocumentMetadata metadata = documentMetadataService.extractMetadata(subDTO.getDocument());
                                uploadDocument.setName(subAnalysesId);
                                uploadDocument.setRoute(subAnalysesRoute);
                                uploadDocument.setType(metadata.getType());
                                uploadDocument.setExtension(metadata.getExtension());
                                // Guardar documento antes de asignarlo
                                uploadDocumentRepository.save(uploadDocument);
                            }

                            // Asociar documento al subanálisis
                            SubAnalyses subAnalyses = new SubAnalyses();
                            subAnalyses.setSubAnalysesId(subAnalysesId);
                            subAnalyses.setSubAnalysesName(subDTO.getSubAnalysesName());
                            subAnalyses.setComment(subDTO.getComment());
                            subAnalyses.setDocument(uploadDocument);
                            // Guardar subanálisis antes de retornarlo
                            subAnalysesRepository.save(subAnalyses);
                            updatedSubAnalyses.add(subAnalyses);
                        } else {

                            if (subDTO.getComment() != null) {
                                subAnalysis.setComment(subDTO.getComment());
                            }

                            // Manejo del documento asociado
                            if (subDTO.getDocument() != null) {
                                // Eliminar documento anterior
                                if (subAnalysis.getDocument() != null) {
                                    fileService.deleteFile(subAnalysis.getDocument().getRoute());
                                    uploadDocumentRepository.deleteById(subAnalysis.getDocument().getId());
                                }

                                // Subir nuevo documento
                                String subAnalysesRoute = fileService.uploadFile(sample.getName() + "/" + analysis.getAnalysesId(), subDTO.getDocument(), subAnalysis.getSubAnalysesId());

                                // Crear UploadDocument
                                DocumentMetadataService.DocumentMetadata metadata = documentMetadataService.extractMetadata(subDTO.getDocument());
                                UploadDocument uploadDocument = new UploadDocument();
                                uploadDocument.setName(subAnalysis.getSubAnalysesId());
                                uploadDocument.setRoute(subAnalysesRoute);
                                uploadDocument.setType(metadata.getType());
                                uploadDocument.setExtension(metadata.getExtension());
                                uploadDocumentRepository.save(uploadDocument);
                                subAnalysis.setDocument(uploadDocument);
                            }
                            updatedSubAnalyses.add(subAnalysis);
                        }

                    }
                    analysis.setSubAnalyses(updatedSubAnalyses);
                    updatedAnalyses.add(analysis);
                    analysesRepository.save(analysis);
                }
            }
            sample.setAnalyses(updatedAnalyses);
        }

        sampleRepository.save(sample);

        // Validar el si el email del apicultor esta registrado
//        try {
//            String emailBeekeeper = sample.getEmailBeekeeper();
//            if (userRepository.existsByEmail(emailBeekeeper)) {
//                LOGGER.info("El email {} se encuentra registrado en el sistema", sample.getName());
//                emailService.sendEmail(emailBeekeeper, emailService.getSampleUpdatedSubjectForUnregisteredUser(), emailService.getSampleAssociatedMessageForUnregisteredUser(emailBeekeeper));
//            } else {
//                LOGGER.info("El email {} no se encuentra registrado en el sistema", sample.getName());
//                emailService.sendEmail(emailBeekeeper, emailService.getSampleUpdatedSubjectForRegisteredUser(), emailService.getSampleAssociatedMessageForRegisteredUser(emailBeekeeper));
//            }
//        } catch (MessagingException e) {
//            LOGGER.error("Error al enviar el correo electronico", sample.getEmailBeekeeper());
//            throw new RuntimeException(e);
//        }

        LOGGER.info("Muestra actualizada exitosamente con ID: {}", sample);
        return ResponseMessage.builder().success(true).message("Muestra actualizada exitosamente").build();
    }

    /**
     * Valida que si un valor String es null o vacio
     *
     * @param value
     * @return true or false
     */
    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }


    /**
     * Valida el DTO de la muestra
     *
     * @param sampleDTO
     */
    private void validateSampleDTO(SampleRequestDTO sampleDTO) {
        if (sampleDTO.getInformedConsent() == null) {
            LOGGER.error("Validación fallida: El consentimiento informado es obligatorio");
            throw new InvalidValueException("El consentimiento informado es obligatorio");
        }
        if (sampleDTO.getAnalyses() == null || sampleDTO.getAnalyses().isEmpty()) {
            LOGGER.error("Validación fallida: La muestra debe contener al menos un análisis");
            throw new InvalidValueException("La muestra debe contener al menos un análisis");
        }
        if (sampleDTO.getAnalyses() != null && sampleDTO.getAnalyses().size() > 5) {
            LOGGER.error("Validación fallida: Un Sample no puede contener más de 5 análisis");
            throw new InvalidValueException("Un Sample no puede contener más de 5 análisis");
        }
        for (AnalysesRequestDTO analysis : sampleDTO.getAnalyses()) {
            // Validar nombre del análisis
            namingService.getAnalysisPrefix(analysis.getAnalysesName(), 1);

            validateAnalysis(analysis);
        }
    }

    private void validateAnalysis(AnalysesRequestDTO analysis) {
        if (analysis.getSubAnalyses() == null || analysis.getSubAnalyses().isEmpty()) {
            LOGGER.error("Validación fallida: El análisis '{}' debe contener al menos un subanálisis", analysis.getAnalysesName());
            throw new InvalidValueException("El análisis '" + analysis.getAnalysesName() + "' debe contener al menos un subanálisis");
        }
        if (analysis.getSubAnalyses() != null && analysis.getSubAnalyses().size() > 6) {
            LOGGER.error("Validación fallida: Un análisis no puede contener más de 6 subanálisis");
            throw new InvalidValueException("Un Análisis no puede contener más de 6 subanálisis");
        }
        for (SubAnalysesRequestDTO subAnalysis : analysis.getSubAnalyses()) {
            namingService.getSubAnalysisPrefix(subAnalysis.getSubAnalysesName(), 1);
        }
    }

    /**
     * Cambia el estado de "enabled" de una muestra por su ID
     */
    public ResponseMessage toggleSampleStatus(String sampleId) {
        Sample sample = sampleRepository.findById(sampleId).orElseThrow(() -> {
            LOGGER.error("La muestra no existe: {}", sampleId);
            throw new ResourceNotFoundException("La muestra no existe: " + sampleId);
        });

        // Alternar el valor de "enabled"
        sample.setEnabled(sample.getEnabled() == null ? true : !sample.getEnabled());

        sampleRepository.save(sample);
        return ResponseMessage.builder().success(true).message("Estado cambiado exitosamente a: " + sample.getEnabled()).build();
    }

    public ResponseMessage sendEmailToAssociatedSample(String sampleId) {
        Sample sample = sampleRepository.findById(sampleId).orElseThrow(
                () -> {
                    LOGGER.error("La muestra no existe: {}", sampleId);
                    throw new ResourceNotFoundException("La muestra no existe: " + sampleId);
                }
        );

        try {
            String emailBeekeeper = sample.getEmailBeekeeper();
            if (userRepository.existsByEmail(emailBeekeeper)) {
                LOGGER.info("El email {} se encuentra registrado en el sistema", sample.getName());
                emailService.sendEmail(emailBeekeeper, emailService.getSampleUpdatedSubjectForUnregisteredUser(), emailService.getSampleAssociatedMessageForUnregisteredUser(emailBeekeeper));
            } else {
                LOGGER.info("El email {} no se encuentra registrado en el sistema", sample.getName());
                emailService.sendEmail(emailBeekeeper, emailService.getSampleUpdatedSubjectForRegisteredUser(), emailService.getSampleAssociatedMessageForRegisteredUser(emailBeekeeper));
            }
        } catch (MessagingException e) {
            LOGGER.error("Error al enviar el correo electronico", sample.getEmailBeekeeper());
            throw new RuntimeException(e);
        }
        return ResponseMessage.builder().success(true).message("Email enviado correctamente").build();
    }

    public ResponseMessage sendCorrelationRequestEmail(String sampleId) {
        Sample sample = sampleRepository.findById(sampleId).orElseThrow(
                () -> new ResourceNotFoundException("La muestra no existe: " + sampleId)
        );

        User analyst = userRepository.findByUsername(sample.getCreatedBy()).orElseThrow(
                () -> new ResourceNotFoundException("No existe el usuario con el username: " + sample.getCreatedBy())
        );

        try {
            LOGGER.info("Iniciando envio de email al analista {}", analyst.getEmail());
            emailService.sendEmail(analyst.getEmail(),
                    emailService.getCorrelationRequestSubject(sample.getName()),
                    emailService.getCorrelationRequestMessage(
                            String.format(analyst.getName()," ",analyst.getLastName()),
                            sampleId,
                            sample.getName(),
                            sample.getEmailBeekeeper(),
                            sample.getTypeContainer().toString(),
                            String.format(formatDate(sample.getDateReceipt())),
                            String.format(formatDate(sample.getDateHarvest()))
                    )
            );
        } catch (MessagingException e) {
            LOGGER.error("Error al enviar el correo electronico", sample.getEmailBeekeeper());
            throw new RuntimeException(e);
        }
        return ResponseMessage.builder().success(true).message("Email enviado correctamente").build();
    }

    private String formatDate(Date date) {
        if (date == null) {
            return "No disponible";
        }
        return new SimpleDateFormat("dd-MM-yyyy").format(date);
    }

    @Transactional
    public ResponseMessage attachCorrelationReport(String sampleId, MultipartFile file) {

        Sample sample = sampleRepository.findById(sampleId).orElseThrow(
                () -> new ResourceNotFoundException("La muestra no existe: " + sampleId)
        );

        // Guardar archivo de correlación
        UploadDocument informedConsent = new UploadDocument();

        String informedConsentPath = fileService.uploadFile(sample.getName(), file, "Informe de correlación");
        DocumentMetadataService.DocumentMetadata informedConsentMetadata = documentMetadataService.extractMetadata(file);
        informedConsent.setName("Informe de correlación " + sample.getName());
        informedConsent.setRoute(informedConsentPath);
        informedConsent.setType(informedConsentMetadata.getType());
        informedConsent.setExtension(informedConsentMetadata.getExtension());

        UploadDocument uploadDocument = uploadDocumentRepository.save(informedConsent);

        sample.setCorrelationReport(uploadDocument);

        sampleRepository.save(sample);

        return ResponseMessage.builder().success(true).message("Archivo de correlacion adjuntado correctamente").build();
    }

    public SubAnalyses findFisicoquimicoSubAnalysis(Sample sample) {
        return sample.getAnalyses().stream()
                .filter(a -> "Análisis fisicoquímicos"
                        .equalsIgnoreCase(a.getAnalysesName()))
                .flatMap(a -> a.getSubAnalyses().stream())
                .filter(sa -> "Análisis fisicoquímico"
                        .equalsIgnoreCase(sa.getSubAnalysesName()))
                .findFirst()
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "La muestra no contiene el subanálisis 'Análisis fisicoquímico'"
                        )
                );
    }

}