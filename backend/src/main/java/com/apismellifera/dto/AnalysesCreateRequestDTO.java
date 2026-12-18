package com.apismellifera.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AnalysesCreateRequestDTO {

    @NotBlank(message = "El nombre del análisis es obligatorio")
    private String analysesName;

    @NotNull(message = "Debe incluir al menos un subanálisis")
    @Size(min = 1, max = 6, message = "Un análisis debe contener entre 1 y 6 subanálisis")
    private List<SubAnalysesCreateRequestDTO> subAnalyses;
}