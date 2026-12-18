package com.apismellifera.dto;

import lombok.Builder;
import lombok.Getter;
import lombok.ToString;

@ToString
@Getter
@Builder(toBuilder = true)
public class ForgetPassword {
    private String email;
    private String username;
    private String token;
    private String password;
}
