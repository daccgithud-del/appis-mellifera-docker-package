package com.apismellifera.exception;

import org.springframework.http.HttpStatus;

public class ResourceNoLongerAvailableException extends ApiException {
    public ResourceNoLongerAvailableException(String message) {
        super(message, HttpStatus.NO_CONTENT);
    }
}
