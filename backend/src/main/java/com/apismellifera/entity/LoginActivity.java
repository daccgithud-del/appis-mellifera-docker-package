package com.apismellifera.entity;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.sql.Date;

@Document(collection = "loginactivity")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class LoginActivity {
    @Id
    private String id;
    private User user;
    private Date date;
    private String ip;
    private String device;
}
