package com.apismellifera.exception;

/**
 * Excepción para problemas con el modelo
 */
public class ModelExecutionException extends Exception {

    public ModelExecutionException(String message) {
        super(message);
    }

    public ModelExecutionException(String message, Throwable cause) {
        super(message, cause);
    }
}