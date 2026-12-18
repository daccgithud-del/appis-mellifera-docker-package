package com.apismellifera.mapper;

import com.apismellifera.dto.AnalysesCreateRequestDTO;
import com.apismellifera.dto.AnalysesRequestDTO;
import com.apismellifera.dto.SubAnalysesRequestDTO;

import java.util.List;

public class AnalysesMapper {

    public static AnalysesRequestDTO toAnalysesRequestDTO(AnalysesCreateRequestDTO createDTO) {
        if (createDTO == null) return null;

        AnalysesRequestDTO requestDTO = new AnalysesRequestDTO();
        requestDTO.setAnalysesName(createDTO.getAnalysesName());

        List<SubAnalysesRequestDTO> mappedSubAnalyses = createDTO.getSubAnalyses().stream()
                .map(SubAnalysesMapper::toSubAnalysesRequestDTO)
                .toList();

        requestDTO.setSubAnalyses(mappedSubAnalyses);

        return requestDTO;
    }
}
