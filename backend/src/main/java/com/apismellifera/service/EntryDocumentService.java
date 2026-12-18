package com.apismellifera.service;

import com.apismellifera.dto.FileUploadRequest;
import com.apismellifera.jwt.JwtUtil;
import com.apismellifera.util.Constant;
import com.apismellifera.util.methods.FileMethods;
import io.jsonwebtoken.Claims;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Objects;
import java.util.UUID;

@Service
public class EntryDocumentService {

    @Autowired
    private JwtUtil jwtUtil;

    private static final Logger logger = LoggerFactory.getLogger(EntryDocumentService.class);

    private final String UPLOAD_DIR = Constant.UPLOAD_DIR;

    public ResponseEntity<?> uploadFile(FileUploadRequest request, String token) {
        try {
            MultipartFile file = request.getFile();
            String responsible = request.getResponsible();
            String observation = request.getObservation();

            //Claims claims = this.jwtUtil.extractAllClaims(token);


            if (file == null || file.isEmpty()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("File is empty");
            }

            if (responsible == null || responsible.isEmpty() || observation == null || observation.isEmpty()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Missing parameters");
            }

            String originalFileName = file.getOriginalFilename();
            long fileSize = file.getSize();
            String fileFormat = file.getContentType();


            String fileExtension = FileMethods.getFileExtension(Objects.requireNonNull(originalFileName));
            Path uploadPath = Paths.get(UPLOAD_DIR + "/" + responsible);
            logger.info("path {}" + uploadPath.toString());
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }
            String uuidFile = UUID.randomUUID().toString();
            String fileNameUpload = "uploaded_" + uuidFile + fileExtension;
            logger.info("File uploaded in " + fileNameUpload);
            Path path = uploadPath.resolve(fileNameUpload);
            logger.info("File uploaded path " + path.toString());
            Files.copy(file.getInputStream(), path);

            String location = path.toString();


            String resp = "Archivo subido exitosamente:\n" + "Nombre: " + originalFileName + "\n" + "Formato: " + fileFormat + "\n" + "Tamaño: " + fileSize + " bytes\n" + "Ubicación: " + location + "\n" + "Responsable: " + responsible + "\n" + "Observación: " + observation + "\n" +  "fileExtension : " + fileExtension;
            logger.info("resp: " + resp);

            return ResponseEntity.status(HttpStatus.OK).body("File Upload Successfully");

        } catch (Exception e) {
            logger.error(e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error uploading file");
        }

    }
}
