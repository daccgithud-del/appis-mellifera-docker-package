package com.apismellifera.exception;

import org.springframework.http.HttpStatus;

// Excepción para recursos no encontrados
public class ResourceNotFoundException extends ApiException {
    public ResourceNotFoundException(String message) {
        super(message, HttpStatus.NOT_FOUND);
    }
}