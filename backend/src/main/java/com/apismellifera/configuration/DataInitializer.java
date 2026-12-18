package com.apismellifera.configuration;

import com.apismellifera.dto.UserCreateDTO;
import com.apismellifera.entity.User;
import com.apismellifera.enums.Role;
import com.apismellifera.service.UserService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.LocalDate;

@Configuration
@RequiredArgsConstructor
public class DataInitializer {

    private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);

    private final UserService userService;

    @Value("${spring.mail.username}")
    private String email;

    /**
     * Método para crear el usuario administrador por defecto
     */
    @Bean
    public CommandLineRunner initializeData() {
        return args -> {
            UserCreateDTO userCreateDTO = new UserCreateDTO();
            userCreateDTO.setName("Administrador");
            userCreateDTO.setBirthday(LocalDate.now());
            userCreateDTO.setUsername("Admin");
            userCreateDTO.setEmail(email);
            userCreateDTO.setPassword("Admin123");
            userCreateDTO.setRole(Role.ADMIN);
            if (!userService.usernameExists(userCreateDTO.getUsername())){
                userService.addUser(userCreateDTO);
                User user = userService.getUserByUsername(userCreateDTO.getUsername());
                user.setEnabled(true);
                userService.updateUser(user);
                logger.info("User {} has been created", userCreateDTO.getUsername());
            } else {
                logger.warn("Username already exists");
            }
        };
    }
    
}
