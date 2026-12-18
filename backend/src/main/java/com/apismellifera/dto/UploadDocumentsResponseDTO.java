package com.apismellifera.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.web.multipart.MultipartFile;

import java.time.Instant;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UploadDocumentsResponseDTO {
    private String id;
    private String sampleId;
    private String name;
    private String analysisType;
    private String subAnalysisType;
    private String comment;
    private String type;
    private String extension;
    private String route;
    private Instant date;
    private int sequenceNumber;
}