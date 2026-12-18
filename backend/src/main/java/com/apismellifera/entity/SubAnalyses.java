package com.apismellifera.entity;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.*;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "sub_analyses")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class SubAnalyses {
    @Id
    private String id;
    private String subAnalysesId;
    private String subAnalysesName;
    private String comment;
    private UploadDocument document;
    @CreatedDate
    private Instant createdAt;

    @CreatedBy
    private String createdBy;

    @LastModifiedDate
    private Instant updatedAt;

    @LastModifiedBy
    private String updatedBy;
}
