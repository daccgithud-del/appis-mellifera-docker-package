package com.apismellifera.mapper;

import com.apismellifera.dto.SubAnalysesCreateRequestDTO;
import com.apismellifera.dto.SubAnalysesRequestDTO;

public class SubAnalysesMapper {

    public static SubAnalysesRequestDTO toSubAnalysesRequestDTO(SubAnalysesCreateRequestDTO createDTO) {
        if (createDTO == null) return null;

        SubAnalysesRequestDTO requestDTO = new SubAnalysesRequestDTO();
        requestDTO.setSubAnalysesName(createDTO.getSubAnalysesName());
        requestDTO.setComment(createDTO.getComment());
        requestDTO.setDocument(createDTO.getDocument());

        return requestDTO;
    }
}
