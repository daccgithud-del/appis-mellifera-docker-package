package com.apismellifera.exception;

import com.apismellifera.dto.ResponseMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

/**
 * Manejador global de excepciones para la aplicación.
 * <p>
 * Esta clase captura y maneja las excepciones que pueden ocurrir en la aplicación,
 * proporcionando respuestas estructuradas con códigos de estado HTTP apropiados.
 * </p>
 */
@ControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger LOGGER = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(ApiException.class)
    public ResponseEntity<ResponseMessage> handleCustomException(ApiException ex) {
        LOGGER.error("Error controlado: {}", ex.getMessage());
        return buildErrorResponse(ex.getStatus(), ex.getMessage());
    }

    /**
     * Maneja la excepción ForbiddenException.
     *
     * @param ex Excepción lanzada cuando un usuario no tiene permisos de acceso.
     * @return ResponseEntity con código HTTP 403 y un mensaje de error.
     */
    @ExceptionHandler(ForbiddenException.class)
    public ResponseEntity<ResponseMessage> handleForbiddenException(ForbiddenException ex) {
        LOGGER.warn("Acceso prohibido: {}", ex);
        return buildErrorResponse(HttpStatus.FORBIDDEN, "Acceso prohibido.");
    }

    /**
     * Maneja excepciones relacionadas con archivos no soportados.
     *
     * @param ex Excepción lanzada cuando se carga un archivo con un formato inválido.
     * @return ResponseEntity con código HTTP 400 y un mensaje de error estandarizado.
     */
    @ExceptionHandler(FileNotSupportedException.class)
    public ResponseEntity<ResponseMessage> handleFileNotSupportedException(FileNotSupportedException ex) {
        LOGGER.error("Archivo no soportado: {}", ex);
        return buildErrorResponse(HttpStatus.BAD_REQUEST, "Archivo no soportado.");
    }

    /**
     * Maneja excepciones relacionadas con el almacenamiento de archivos.
     *
     * @param ex Excepción lanzada cuando ocurre un error al guardar un archivo.
     * @return ResponseEntity con código HTTP 500 y un mensaje de error estandarizado.
     */
    @ExceptionHandler(FileStorageException.class)
    public ResponseEntity<ResponseMessage> handleFileStorageException(FileStorageException ex) {
        LOGGER.error("Error al guardar el archivo: {}", ex);
        return buildErrorResponse(HttpStatus.INTERNAL_SERVER_ERROR, "Error al guardar el archivo.");
    }

    /**
     * Maneja excepciones de extracción de datos.
     *
     * @param ex Excepción lanzada al procesar datos de un archivo.
     * @return ResponseEntity con código HTTP 400 y un mensaje de error.
     */
    @ExceptionHandler(DataExtractionException.class)
    public ResponseEntity<ResponseMessage> handleDataExtractionException(DataExtractionException ex) {
        LOGGER.error("Error de extracción de datos: {}", ex);
        return buildErrorResponse(HttpStatus.BAD_REQUEST, "Error al procesar el archivo.");
    }

    /**
     * Maneja excepciones relacionadas con la ejecución del modelo.
     *
     * @param ex Excepción lanzada cuando ocurre un error al ejecutar un modelo.
     * @return ResponseEntity con código HTTP 500 y un mensaje de error.
     */
    @ExceptionHandler(ModelExecutionException.class)
    public ResponseEntity<ResponseMessage> handleModelExecutionException(ModelExecutionException ex) {
        LOGGER.warn("Error de ejecución del modelo: {}", ex);
        return buildErrorResponse(HttpStatus.INTERNAL_SERVER_ERROR, "Error al ejecutar el modelo.");
    }

    /**
     * Maneja excepciones cuando el tamaño del archivo cargado excede el límite permitido.
     *
     * @param ex Excepción lanzada cuando un archivo supera el tamaño máximo permitido.
     * @return ResponseEntity con código HTTP 413 y un mensaje de error.
     */
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ResponseMessage> handleMaxUploadSizeExceededException(MaxUploadSizeExceededException ex) {
        LOGGER.error("Tamaño de archivo excedido: {}", ex);
        return buildErrorResponse(HttpStatus.PAYLOAD_TOO_LARGE, "Tamaño de archivo excedido.");
    }



    /**
     * Maneja excepciones generales no específicas.
     *
     * @param ex Excepción inesperada.
     * @return ResponseEntity con código HTTP 500 y un mensaje de error genérico.
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ResponseMessage> handleGeneralException(Exception ex) {
        LOGGER.error("Error inesperado: {}", ex);
        return buildErrorResponse(HttpStatus.INTERNAL_SERVER_ERROR, "Ha ocurrido un error inesperado.");
    }

    private ResponseEntity<ResponseMessage> buildErrorResponse(HttpStatus status, String message) {
        return ResponseEntity.status(status)
                .body(ResponseMessage.builder()
                        .success(false)
                        .message(message)
                        .build());
    }
}
