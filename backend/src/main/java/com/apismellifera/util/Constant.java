package com.apismellifera.util;

import java.util.Arrays;
import java.util.List;

public class Constant {
    final public static String UPLOAD_DIR = "src/main/resources/files/uploaded/";
    final public static String CONVERTED_DIR = "src/main/resources/files/converted/";
    final public static String LOGS_DIR = "logs";
    final public static String LOG_CONTROLLER_FILE = "controllers.log";
    final public static String LOG_FILTER_FILE = "filters.log";
    final public static String LOG_JWT_FILE = "jwt.log";
    final public static String LOG_SECURITY_FILE = "security.log";
    final public static String LOG_REPOSITORY_FILE = "repositories.log";
    final public static String LOG_SERVICE_FILE = "services.log";
    final public static String LOG_DOCUMENT_FILE = "document.log";
    final public static String LOG_CONSOLE_FILE = "app.log";
    final public static List<String> PATHLIST = Arrays.asList(LOG_CONTROLLER_FILE, LOG_CONSOLE_FILE, LOG_FILTER_FILE, LOG_JWT_FILE, LOG_SECURITY_FILE, LOG_DOCUMENT_FILE, LOG_REPOSITORY_FILE, LOG_SERVICE_FILE);
    final public static List<String> ALLLOWED_EXTENSION_LIST = Arrays.asList("doc", "pdf", "docx");
    final public static List<String> PUBLIC_ENDPOINTS = Arrays.asList("/user/saveUser", "/auth/login");
    final public static long MAX_PERMITTED_SIZE = 10000000;

}
