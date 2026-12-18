package com.apismellifera.entity;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.*;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.List;

@Document(collection = "analyses")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Analyses {
    @Id
    private String id;
    private String analysesId;
    private String analysesName;
    private List<SubAnalyses> subAnalyses;

    @CreatedDate
    private Instant createdAt;

    @CreatedBy
    private String createdBy;

    @LastModifiedDate
    private Instant updatedAt;

    @LastModifiedBy
    private String updatedBy;
}