package com.apismellifera.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.web.multipart.MultipartFile;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SubAnalysesCreateRequestDTO {

    @NotBlank(message = "El nombre del subanálisis es obligatorio")
    private String subAnalysesName;

    private String comment;

    @NotNull(message = "Debe adjuntar un documento para el subanálisis")
    private MultipartFile document;
}
