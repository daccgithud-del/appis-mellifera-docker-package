package com.apismellifera.controller;


import com.apismellifera.dto.ResponseMessage;
import com.apismellifera.entity.User;
import com.apismellifera.jwt.JwtUtil;
import com.apismellifera.service.EmailService;
import com.apismellifera.service.UserService;
import com.apismellifera.dto.UserDTO;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

/**
 * UserController: Handles HTTP requests related to user data retrieval.
 */
@RestController
@RequestMapping("/users")
public class UserController {
    // Logger for debugging and logging important information.
    private static final Logger logger = LoggerFactory.getLogger(UserController.class);

    @Autowired
    private UserService userService; // Service for user-related business logic.

    @Autowired
    private EmailService emailService; // Service for email-related actions.

    @Autowired
    private JwtUtil jwtUtil;

    /**
     * Endpoint to retrieve user information by their unique ID.
     *
     * @param id The unique identifier of the user to be retrieved.
     * @return ResponseEntity with user data if found, or an error message.
     */
    @GetMapping("/{id}")
    public ResponseEntity<ResponseMessage> getUserById(@PathVariable String id) {
        UserDTO userValue = null; // Data Transfer Object to hold user information.
        try {
            // Retrieve user entity from the service layer by user ID.
            User userEntity = this.userService.getUser(id);

            // Check if the user exists in the database.
            if (userEntity != null) {
                // Convert the User entity to a UserDTO to be returned in the response.
                userValue = UserDTO.builder()
                        .userId(userEntity.getId())
                        .name(userEntity.getName())
                        .lastName(userEntity.getLastName())
                        .username(userEntity.getUsername())
                        .email(userEntity.getEmail())
                        .role(userEntity.getRole())
                        .birthday(userEntity.getBirthday())
                        .build();
                // Return HTTP 200 OK with user data.
                return ResponseEntity.status(HttpStatus.OK)
                        .body(ResponseMessage.builder()
                                .success(true)
                                .message("User data")
                                .data(userValue)
                                .build());
            }
            // Return HTTP 204 No Content if user is not found.
            return ResponseEntity.status(HttpStatus.NO_CONTENT)
                    .body(ResponseMessage.builder()
                            .success(false)
                            .message("NO CONTENT")
                            .build());
        } catch (Exception e) {
            // Log the error and return HTTP 500 Internal Server Error.
            logger.error(e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ResponseMessage.builder()
                            .success(false)
                            .message("INTERNAL SERVER ERROR: "+ e.getMessage())
                            .build());
        }
    }

    /**
     * Endpoint to retrieve user information by their username.
     *
     * @param username The username of the user to be retrieved.
     * @return ResponseEntity with user data if found, or an error message.
     */
    @GetMapping("/getUser/{username}")
    public ResponseEntity<ResponseMessage> getUserByUsername(@PathVariable("username") String username) {
        UserDTO userValue = null; // Data Transfer Object to hold user information.
        try {
            // Retrieve user entity from the service layer by username.
            User userEntity = this.userService.getUserByUsername(username);

            // Check if the user exists in the database.
            if (userEntity != null) {
                // Convert the User entity to a UserDTO to be returned in the response.
                userValue = UserDTO.builder()
                        .userId(userEntity.getId())
                        .name(userEntity.getName())
                        .lastName(userEntity.getLastName())
                        .username(userEntity.getUsername())
                        .email(userEntity.getEmail())
                        .role(userEntity.getRole())
                        .birthday(userEntity.getBirthday())
                        .build();
                // Return HTTP 200 OK with user data.
                return ResponseEntity.status(HttpStatus.OK)
                        .body(ResponseMessage.builder()
                                .success(true)
                                .message("User data")
                                .data(userValue)
                                .build());
            }
            // Return HTTP 204 No Content if user is not found.
            return ResponseEntity.status(HttpStatus.NO_CONTENT)
                    .body(ResponseMessage.builder()
                            .success(false)
                            .message("NO CONTENT")
                            .build());
        } catch (Exception e) {
            // Log the error and return HTTP 500 Internal Server Error.
            logger.error(e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ResponseMessage.builder()
                            .success(false)
                            .message("INTERNAL SERVER ERROR: "+ e.getMessage())
                            .build());
        }
    }

    /**
     /**
     * Endpoint to retrieve a list of all users.
     * Validates the role of the requester using the provided token.
     *
     * @param token The JWT token sent in the Authorization header.
     * @return ResponseEntity with the list of users if the requester is authorized.
     */
    @GetMapping("/get-users")
    public ResponseEntity<ResponseMessage> getUsers(@RequestHeader("Authorization") String token) {
        try {
            // Remove the "Bearer " prefix from the token if it is present
            if (token.startsWith("Bearer ")) {
                token = token.substring(7);
            }
            String role = jwtUtil.extractRole(token);

            // Check if the role is ADMIN.
            if (!"ADMIN".equals(role)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ResponseMessage.builder()
                                .success(false)
                                .message("FORBIDDEN: You do not have access to this resource.")
                                .build());
            }

            // Retrieve all users from the service layer.
            List<User> users = userService.getAllUsers();

            // Convert User entities to UserDTOs for the response.
            List<UserDTO> userDTOs = users.stream()
                    .map(user -> UserDTO.builder()
                            .userId(user.getId())
                            .name(user.getName())
                            .lastName(user.getLastName())
                            .username(user.getUsername())
                            .email(user.getEmail())
                            .role(user.getRole())
                            .isEnabled(user.isEnabled())
                            .birthday(user.getBirthday())
                            .build())
                    .toList();

            // Return HTTP 200 OK with the list of users.
            return ResponseEntity.status(HttpStatus.OK)
                    .body(ResponseMessage.builder()
                            .success(true)
                            .message("User list retrieved successfully.")
                            .data(userDTOs)
                            .build());
        } catch (Exception e) {
            // Log the error and return HTTP 500 Internal Server Error.
            logger.error(e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ResponseMessage.builder()
                            .success(false)
                            .message("INTERNAL SERVER ERROR: " + e.getMessage())
                            .build());
        }
    }
    /**
     * Actualiza la información de un usuario.
     *
     * @param id    ID del usuario a actualizar.
     * @param user Objeto con la información actualizada del usuario.
     * @param token JWT para validar el rol.
     * @return Respuesta con el estado de la operación.
     */
    @PutMapping("/update/{id}")
    public ResponseEntity<ResponseMessage> updateUser(
            @PathVariable("id") String id,
            @RequestBody User user,
            @RequestHeader("Authorization") String token) {
        try {
            // Validar el rol en el token
            if (token.startsWith("Bearer ")) {
                token = token.substring(7);
            }
            String role = jwtUtil.extractRole(token);
            if (!"ADMIN".equals(role)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ResponseMessage.builder()
                                .success(false)
                                .message("FORBIDDEN: You do not have access to this resource.")
                                .build());
            }

            // Obtener el usuario actual por ID
            User existingUser = userService.getUser(id);
            user.setPassword(existingUser.getPassword());
            if (existingUser == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ResponseMessage.builder()
                                .success(false)
                                .message("User not found.")
                                .build());
            }

            // Validar si el correo o el nombre de usuario están en uso por otro usuario
            if (user.getUsername() != null && !existingUser.getEmail().equals(user.getEmail()) && userService.emailExists(user.getEmail())) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(ResponseMessage.builder()
                                .success(false)
                                .message("Email is already in use.")
                                .build());
            }

            if (user.getUsername() != null && !existingUser.getUsername().equals(user.getUsername()) && userService.usernameExists(user.getUsername())) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(ResponseMessage.builder()
                                .success(false)
                                .message("Username is already in use.")
                                .build());
            }
            // Actualizar el usuario
            boolean isUpdated = userService.updateUser(user);
            if (isUpdated) {
                return ResponseEntity.status(HttpStatus.OK)
                        .body(ResponseMessage.builder()
                                .success(true)
                                .message("User updated successfully.")
                                .build());
            } else {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ResponseMessage.builder()
                                .success(false)
                                .message("Failed to update user.")
                                .build());
            }
        } catch (Exception e) {
            logger.error(e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ResponseMessage.builder()
                            .success(false)
                            .message("INTERNAL SERVER ERROR: " + e.getMessage())
                            .build());
        }
    }

    /**
     * Elimina un usuario por ID.
     *
     * @param id    ID del usuario a eliminar.
     * @param token JWT para validar el rol.
     * @return Respuesta con el estado de la operación.
     */
    @DeleteMapping("/delete/{id}")
    public ResponseEntity<ResponseMessage> deleteUser(
            @PathVariable("id") String id,
            @RequestHeader("Authorization") String token) {
        try {
            // Validar el rol en el token
            if (token.startsWith("Bearer ")) {
                token = token.substring(7);
            }
            String role = jwtUtil.extractRole(token);
            if (!"ADMIN".equals(role)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ResponseMessage.builder()
                                .success(false)
                                .message("FORBIDDEN: You do not have access to this resource.")
                                .build());
            }

            // Eliminar el usuario
            boolean isDeleted = userService.deleteUser(id);
            if (isDeleted) {
                return ResponseEntity.status(HttpStatus.OK)
                        .body(ResponseMessage.builder()
                                .success(true)
                                .message("User deleted successfully.")
                                .build());
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ResponseMessage.builder()
                                .success(false)
                                .message("User not found.")
                                .build());
            }
        } catch (Exception e) {
            logger.error(e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ResponseMessage.builder()
                            .success(false)
                            .message("INTERNAL SERVER ERROR: " + e.getMessage())
                            .build());
        }
    }
}
