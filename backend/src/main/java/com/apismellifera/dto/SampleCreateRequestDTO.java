package com.apismellifera.dto;

import com.apismellifera.enums.TypeContainer;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.web.multipart.MultipartFile;

import java.util.Date;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SampleCreateRequestDTO {
    private Integer name;

    private String comment;

    @NotBlank(message = "El email del apicultor es obligatorio")
    @Email(message = "El email del apicultor no tiene un formato válido")
    private String emailBeekeeper;

    private TypeContainer typeContainer;

    private Date dateReceipt;

    private Date dateHarvest;

    @NotNull(message = "El consentimiento informado es obligatorio")
    private MultipartFile informedConsent;

    @NotNull(message = "Debe incluir al menos un análisis")
    @Size(min = 1, max = 5, message = "Una muestra debe contener entre 1 y 5 análisis")
    private List<AnalysesCreateRequestDTO> analyses;
}
