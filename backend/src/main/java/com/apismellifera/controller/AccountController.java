package com.apismellifera.controller;


import com.apismellifera.dto.ResponseMessage;
import com.apismellifera.entity.User;
import com.apismellifera.jwt.JwtUtil;
import com.apismellifera.service.CustomerDetailsService;
import com.apismellifera.service.EmailService;
import com.apismellifera.service.UserService;
import com.apismellifera.dto.JwtResponse;
import io.jsonwebtoken.Claims;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Arrays;
import java.util.List;

/**
 * AccountController: Controller class that handles account-related operations such as
 * activating user accounts by validating JWT tokens.
 */
@RestController
@RequestMapping("/account")
public class AccountController {

    private static final Logger logger = LoggerFactory.getLogger(AccountController.class);

    @Autowired
    private UserService userService;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private CustomerDetailsService customerDetailsService;

    @Autowired
    private EmailService emailService;

    /**
     * Endpoint to activate a user account using a JWT token.
     *
     * @param token The JWT token containing user information for activation.
     * @return ResponseEntity containing a response message and HTTP status.
     */
    @PostMapping("/activate-account")
    public ResponseEntity<ResponseMessage> activateAccount(@RequestBody JwtResponse token) {
        try {
            logger.info("activateAccount");

            // Extract claims from the JWT token to retrieve user information
            Claims claims = this.jwtUtil.extractAllClaims(token.getToken());
            String username = claims.getSubject();
            User user = this.userService.getUserByUsername(username);

            // Check if the user exists in the system
            if (user == null) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ResponseMessage.builder()
                                .success(false)
                                .message("User not Found")
                                .build());
            }

            // Check if the user data from the token matches the data in the database
            boolean dataUserMatch = false;
            List<String> userData = Arrays.asList(user.getEmail(), String.valueOf(user.getId()), user.getName(), user.getLastName());
            List<String> userDataFromToken = (List<String>) claims.get("confirmationState");

            dataUserMatch = userData.containsAll(userDataFromToken);
            logger.info("dataUserMatch {}", dataUserMatch);

            // If the user is already enabled, return a conflict status
            if (user.isEnabled()) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(ResponseMessage.builder()
                                .success(false)
                                .message("User is activated")
                                .build());
            }

            // Activate the user if the data matches
            if (dataUserMatch) {
                user.setEnabled(true);
                this.userService.updateUser(user);
                String name = user.getName()+" "+user.getLastName();
                emailService.sendEmail(user.getEmail(), emailService.getAccountActivatedSubject(), emailService.getAccountActivatedMessage(name));
                logger.info("User was activated - userId {}" + user.getId());
                return ResponseEntity.status(HttpStatus.OK)
                        .body(ResponseMessage.builder()
                                .success(true)
                                .message("User was activated")
                                .build());
            }

            // Return a response if the data does not match
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ResponseMessage.builder()
                            .success(false)
                            .message("User data does not match")
                            .build());

        } catch (Exception e) {
            // Log the exception and return an internal server error response
            logger.info(e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ResponseMessage.builder()
                            .success(false)
                            .message("INTERNAL SERVER ERROR: "+ e.getMessage())
                            .build());
        }
    }
}
