package com.apismellifera.exception;

import org.springframework.http.HttpStatus;

// Excepción para valores no válidos
public class InvalidValueException extends ApiException {
    public InvalidValueException(String message) {
        super(message, HttpStatus.BAD_REQUEST);
    }
}