package com.apismellifera.entity;

import lombok.AllArgsConstructor;
import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "rolusers")
@Data
@AllArgsConstructor
public class RolUser {
    @Id
    private Long id;
    private String userId;
    private String rolId;
}
