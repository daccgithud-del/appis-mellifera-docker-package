package com.apismellifera.util.methods;

public class FileMethods {
    public static String getFileExtension(String originalFileName) {
        String[] parts = originalFileName.split("\\.");
        if (parts.length > 1) {
            return parts[parts.length - 1];
        }
        return "";
    }
}
