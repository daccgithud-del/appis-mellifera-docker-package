package com.apismellifera.exception;

/**
 * Excepción para archivos no válidos o soportados
 */
public class FileNotSupportedException extends Exception {

    public FileNotSupportedException(String message) {
        super(message);
    }
}
