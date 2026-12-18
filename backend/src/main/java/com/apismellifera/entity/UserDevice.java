package com.apismellifera.entity;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.List;

@Document(collection = "userdevices")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class UserDevice {
    @Id
    private String id;
    private List<String> ipAddress;
    private String deviceName;
    private String userId;
}
