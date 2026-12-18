package com.apismellifera.dto;

import com.apismellifera.enums.Role;
import lombok.*;

import java.time.LocalDate;

@ToString
@Getter
@Builder(toBuilder = true)
public class UserDTO {
    private String userId;
    private String name;
    private String username;
    private String lastName;
    private String age;
    private String email;
    private String password;
    private LocalDate birthday;
    private boolean isEnabled;
    private Role role;
}
