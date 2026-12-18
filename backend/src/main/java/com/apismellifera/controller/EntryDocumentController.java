package com.apismellifera.controller;

import com.apismellifera.dto.FileUploadRequest;
import com.apismellifera.service.EntryDocumentService;
import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/entryDocument")
public class EntryDocumentController {
    private static final Logger logger = LoggerFactory.getLogger(EntryDocumentController.class);

    @Autowired
    private EntryDocumentService entryDocumentService;

    @PostMapping("/uploadFile")
    public ResponseEntity<?> handleFileUpload(@ModelAttribute FileUploadRequest fileRequest, HttpServletRequest request) {
        String token = request.getHeader("Authorization");
        if (token == null || token.isEmpty()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("User has not been authenticated");
        }
        return this.entryDocumentService.uploadFile(fileRequest, token);
    }
}


