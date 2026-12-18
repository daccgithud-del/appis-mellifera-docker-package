package com.apismellifera.dto;

import com.apismellifera.enums.TypeContainer;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.web.multipart.MultipartFile;

import java.util.Date;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SampleRequestDTO {
    private String id;
    private Integer name;
    private String comment;
    private String emailBeekeeper;
    private TypeContainer typeContainer;
    private Date dateReceipt;
    private Date dateHarvest;
    private MultipartFile informedConsent;
    private List<AnalysesRequestDTO> analyses;
}
