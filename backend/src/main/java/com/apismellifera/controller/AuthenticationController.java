package com.apismellifera.controller;


import com.apismellifera.service.TokenService;
import com.apismellifera.dto.JwtRequest;
import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * AuthenticationController: Handles authentication-related requests such as generating JWT tokens.
 */
@RestController()
@RequestMapping("/auth")
public class AuthenticationController {

    // Logger instance for logging important events and debugging information.
    private static final Logger logger = LoggerFactory.getLogger(AuthenticationController.class);

    // Service for handling token generation logic.
    @Autowired
    private TokenService tokenService;

    /**
     * Endpoint to generate a JWT token for the given user credentials.
     *
     * @param jwtRequest The request body containing user's email, username, and password.
     * @param request The HTTP request object to retrieve client's IP address.
     * @return A ResponseEntity with the generated token or an error response.
     * @throws Exception if token generation fails.
     */
    @PostMapping("/generate-token")
    public ResponseEntity<?> generateToken(@RequestBody JwtRequest jwtRequest, HttpServletRequest request) throws Exception {
        // Extract user credentials and client IP address from the request
        final String passwordJson = jwtRequest.getPassword();  // User's password from the request
        final String emailJson = jwtRequest.getEmail();        // User's email from the request
        final String usernameJson = jwtRequest.getUsername();  // User's username from the request
        final String ipDirection = request.getRemoteAddr();    // Client's IP address from the HTTP request

        logger.info("username: {}", usernameJson);
        // Delegate the token generation process to the TokenService
        // Returns a ResponseEntity containing the JWT token or an error message
        return this.tokenService.generateToken(passwordJson, emailJson, usernameJson, ipDirection);
    }
}
