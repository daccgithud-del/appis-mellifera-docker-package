package com.apismellifera.entity;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.*;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "upload_documents")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class UploadDocument {
    @Id
    private String id;
    private String name;
    private String type;
    private String extension;
    private String route;

    @CreatedDate
    private Instant createdAt;

    @CreatedBy
    private String createdBy;

    @LastModifiedDate
    private Instant updatedAt;

    @LastModifiedBy
    private String updatedBy;

}
