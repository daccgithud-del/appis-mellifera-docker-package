package com.apismellifera.exception;

/**
 * Excepción para problemas de extracción de datos
 */
public class DataExtractionException extends Exception {

    public DataExtractionException(String message) {
        super(message);
    }

    public DataExtractionException(String message, Throwable cause) {
        super(message, cause);
    }
}