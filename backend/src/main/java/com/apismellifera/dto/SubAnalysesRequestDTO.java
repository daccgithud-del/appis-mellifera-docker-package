package com.apismellifera.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.web.multipart.MultipartFile;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SubAnalysesRequestDTO {
    private String id;
    private String subAnalysesName;
    private String comment;
    private MultipartFile document;
    private String documentId;
}
