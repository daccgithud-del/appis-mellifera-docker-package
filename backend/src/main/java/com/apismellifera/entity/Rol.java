package com.apismellifera.entity;

import lombok.AllArgsConstructor;
import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.HashSet;
import java.util.Set;

@Document(collection = "roles")
@Data
@AllArgsConstructor
public class Rol {
    @Id
    private Long id;
    private String rolName;
    private Set<User> users = new HashSet<>();
}
