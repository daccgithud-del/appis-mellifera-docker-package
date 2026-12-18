package com.apismellifera.exception;

import org.springframework.http.HttpStatus;

// Excepción para recursos duplicados
public class DuplicateResourceException extends ApiException {
    public DuplicateResourceException(String message) {
        super(message, HttpStatus.CONFLICT);
    }
}
