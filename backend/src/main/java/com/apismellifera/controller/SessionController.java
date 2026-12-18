package com.apismellifera.controller;


import com.apismellifera.dto.UserCreateDTO;
import com.apismellifera.dto.ResponseMessage;
import com.apismellifera.entity.User;
import com.apismellifera.jwt.JwtUtil;
import com.apismellifera.service.CustomerDetailsService;
import com.apismellifera.service.EmailService;
import com.apismellifera.service.UserService;
import com.apismellifera.dto.ForgetPassword;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.MalformedJwtException;
import io.jsonwebtoken.UnsupportedJwtException;
import io.jsonwebtoken.security.SignatureException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Arrays;
import java.util.List;


/**
 * Controller for handling user session-related operations, such as user registration,
 * password recovery, and password reset.
 */
@RestController
@RequestMapping("/session")
public class SessionController {

    private static final Logger logger = LoggerFactory.getLogger(SessionController.class);

    @Autowired
    private UserService userService;

    @Autowired
    private EmailService emailService;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private CustomerDetailsService customerDetailsService;

    @Value("${spring.mail.username}")
    private String email;

    /**
     * Handles user registration by saving a new user to the database and sending a confirmation email.
     *
     * @param user The user object containing registration details.
     * @return ResponseEntity containing a response message and HTTP status.
     */
    @PostMapping("/save-user")
    public ResponseEntity<ResponseMessage> saveUser(@RequestBody UserCreateDTO user) {
        try {
            // Validar si el correo o el nombre de usuario ya están en uso
            if (userService.emailExists(user.getEmail())) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(ResponseMessage.builder()
                                .success(false)
                                .message("Email is already in use.")
                                .build());
            }

            if (userService.usernameExists(user.getUsername())) {
                logger.info("Usuario ya exite ? {}", userService.usernameExists(user.getUsername()));
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(ResponseMessage.builder()
                                .success(false)
                                .message("Username is already in use.")
                                .build());
            }
            final String password = user.getPassword();

            // Return a conflict response if the password length is insufficient
            if (password.length() < 7) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(ResponseMessage.builder()
                                .success(false)
                                .message("Error, user password length is < 7")
                                .build());
            }

            // Save the new user to the database
            userService.addUser(user);
            logger.info("User: {}",user);

            // Generate a confirmation token and send a confirmation email
            String token = "";
            List<String> userData = Arrays.asList(user.getEmail(), userService.getUserByUsername(user.getUsername()).getId(), user.getName(), user.getLastName());
            token = this.jwtUtil.generateConfirmationToken(user.getUsername(), userData);
            if (user.getRole().equals("USER")){
                String subject = emailService.getSubjectMain();
                String confirmationMessage = emailService.getConfirmationMessage(token);
                emailService.sendEmail(user.getEmail(), subject, confirmationMessage);
            }else{
                String nombre = user.getName() +" "+ user.getLastName();
                String subject = emailService.getSubjectBeekeeperMain(nombre);
                String confirmationMessage = emailService.getConfirmationBeekeeperMessage(token, nombre, user.getEmail());
                emailService.sendEmail(email, subject, confirmationMessage);
            }

            // Return a success response if the user was created successfully
            return ResponseEntity.status(HttpStatus.OK)
                    .body(ResponseMessage.builder()
                            .success(true)
                            .message("User was created successfully")
                            .data(user)
                            .build());

        } catch (Exception e) {
            // Log the exception and return an internal server error response
            logger.info(e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ResponseMessage.builder()
                            .success(false)
                            .message("INTERNAL SERVER ERROR: " + e.getMessage())
                            .build());
        }
    }

    /**
     * Handles password recovery by sending a password reset email to the user.
     *
     * @param forgetPassword The object containing email and username for password recovery.
     * @return ResponseEntity containing a response message and HTTP status.
     */
    @PostMapping("/forget-password")
    public ResponseEntity<ResponseMessage> forgetPassword(@RequestBody ForgetPassword forgetPassword) {
        try {
            final String email = forgetPassword.getEmail();

            // Return a bad request response if email is not provided
            if (email == null || email.isEmpty()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ResponseMessage.builder()
                                .success(false)
                                .message("Enter email")
                                .build());
            }

            // Retrieve the user associated with the email
            final User user = this.userService.getUserByEmail(email);

            // Return a no content response if the user is not found
            if (user == null) {
                return ResponseEntity.status(HttpStatus.NO_CONTENT)
                        .body(ResponseMessage.builder()
                                .success(false)
                                .message("User not found")
                                .build());
            }

            final String username = forgetPassword.getUsername();
            final String existUsername = user.getUsername();

            // Return a no content response if the username is not found
            if (existUsername == null || existUsername.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NO_CONTENT)
                        .body(ResponseMessage.builder()
                                .success(false)
                                .message("User not found")
                                .build());
            }

            /*if (!existUsername.equals(username)) {
                return ResponseEntity.status(HttpStatus.LOCKED).body("Username does not match with exist Username");
            }*/

            // Generate a password reset token and send a reset email
            List<String> userData = Arrays.asList(email, user.getUsername());
            String tokenForgetPassword = this.jwtUtil.generateForgetPasswordToken(email, userData);

            String subject = emailService.getForgetPasswordSubject();
            String confirmationMessage = emailService.getResetPasswordMessage(tokenForgetPassword);
            emailService.sendEmail(email, subject, confirmationMessage);

            // Return a success response if the email was sent
            return ResponseEntity.status(HttpStatus.OK)
                    .body(ResponseMessage.builder()
                            .success(true)
                            .message("Email sent to user account")
                            .build());

        } catch (Exception e) {
            // Log the exception and return an internal server error response
            logger.info(e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ResponseMessage.builder()
                            .success(false)
                            .message("INTERNAL SERVER ERROR :" + e.getMessage())
                            .build());
        }
    }

    /**
     * Handles password reset by validating the token and updating the user's password.
     *
     * @param forgetPassword The object containing the token and new password.
     * @return ResponseEntity containing a response message and HTTP status.
     */
    @PutMapping("/reestablish-password")
    public ResponseEntity<ResponseMessage> reestablishPassword(@RequestBody ForgetPassword forgetPassword) {
        try {
            // Extract claims from the provided JWT token
            Claims claims = this.jwtUtil.extractAllClaims(forgetPassword.getToken());
            String email = claims.getSubject();
            User user = this.userService.getUserByEmail(email);

            // Return a no content response if the user is not found
            if (user == null) {
                return ResponseEntity.status(HttpStatus.NO_CONTENT)
                        .body(ResponseMessage.builder()
                                .success(false)
                                .message("User doesn't exist")
                                .build());
            }

            boolean rolesMatch = false;

            // Validate the user data from the token
            List<String> userData = Arrays.asList(user.getEmail(), user.getUsername());
            List<String> userDataFromToken = (List<String>) claims.get("forgetPasswordData");

            if (userDataFromToken == null) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(ResponseMessage.builder()
                                .success(false)
                                .message("User data is wrong")
                                .build());
            }

            // Check if user data matches
            rolesMatch = userData.containsAll(userDataFromToken);
            logger.info("rolesMatch" + rolesMatch);

            // Return a conflict response if the user is not enabled
            if (!user.isEnabled()) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(ResponseMessage.builder()
                                .success(false)
                                .message("User is not enabled")
                                .build());
            }

            // Return a conflict response if user roles do not match
            if (!rolesMatch) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(ResponseMessage.builder()
                                .success(false)
                                .message("User roles do not match")
                                .build());
            }

            // Update the user's password and return a success response
            user.setPassword(forgetPassword.getPassword());

            if (this.userService.updateUser(user)) {
                logger.info("User was updated " + user.getUsername());
                return ResponseEntity.status(HttpStatus.OK)
                        .body(ResponseMessage.builder()
                                .success(true)
                                .message("Users password reestablished successfully")
                                .build());
            }

            // Return an internal server error response if the update fails
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ResponseMessage.builder()
                            .success(false)
                            .message("Failed to update user")
                            .build());


        } catch (MalformedJwtException | ExpiredJwtException | SignatureException | UnsupportedJwtException e) {
            // Handle specific JWT-related exceptions and return a bad request response
            logger.info(e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ResponseMessage.builder()
                            .success(false)
                            .message("BAD REQUEST: " + e.getMessage())
                            .build());
        } catch (Exception e) {
            // Log any other exceptions and return an internal server error response
            logger.info(e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ResponseMessage.builder()
                            .success(false)
                            .message("INTERNAL SERVER ERROR: " + e.getMessage())
                            .build());
        }
    }
}
