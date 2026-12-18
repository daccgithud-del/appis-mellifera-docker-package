package com.apismellifera.entity;

import com.apismellifera.enums.TypeContainer;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.*;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.Date;
import java.util.List;

@Document(collection = "samples")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Sample {
    @Id
    private String id;
    private String name;
    private String emailBeekeeper;
    private TypeContainer typeContainer;
    private Date dateReceipt;
    private Date dateHarvest;
    private String comment;
    private UploadDocument informedConsent;
    private List<Analyses> analyses;
    private UploadDocument correlationReport;
    private Boolean enabled = false;
    @CreatedDate
    private Instant createdAt;

    @CreatedBy
    private String createdBy;

    @LastModifiedDate
    private Instant updatedAt;

    @LastModifiedBy
    private String updatedBy;
}
