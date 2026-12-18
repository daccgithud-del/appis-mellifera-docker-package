package com.apismellifera.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AnalysesRequestDTO {
    private String id;
    private String analysesName;
    private List<SubAnalysesRequestDTO> subAnalyses;
}