package com.apismellifera.exception;

import org.springframework.http.HttpStatus;

// Excepción para acceso prohibido
public class UnauthorizedAccessException extends ApiException {
    public UnauthorizedAccessException(String message) {
        super(message, HttpStatus.FORBIDDEN);
    }
}