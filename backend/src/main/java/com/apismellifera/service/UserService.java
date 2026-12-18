package com.apismellifera.service;

import com.apismellifera.dto.UserCreateDTO;
import com.apismellifera.entity.User;
import com.apismellifera.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {
    private static final Logger logger = LoggerFactory.getLogger(UserService.class);

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public boolean addUser(UserCreateDTO userDTO) {
        if (userDTO != null) {
            User user = new User();
            user.setName(userDTO.getName());
            user.setLastName(userDTO.getLastName());
            user.setBirthday(userDTO.getBirthday());
            user.setUsername(userDTO.getUsername());
            user.setEmail(userDTO.getEmail());
            user.setPassword(passwordEncoder.encode(userDTO.getPassword()));
            user.setEnabled(false);
            user.setRole(userDTO.getRole());
            userRepository.save(user);
            return true;
        }
        return false;
    }

    public boolean deleteUser(String id) {
        User userQuery = this.userRepository.findUserById(id);
        if (userQuery != null) {
            this.userRepository.deleteById(id);
            return true;
        }
        return false;
    }

    public User getUser(String id) {
        return this.userRepository.findUserById(id);
    }

    public User getUserByUsername(String username) {
        return this.userRepository.findByUsername(username).orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));
    }

    public User getUserByName(String name) {
        return this.userRepository.findByName(name);
    }

    public User getUserByEmail(String email) {
        return this.userRepository.findUserByEmail(email);
    }

    public String getUsernameByEmail(String email) {
        User user = this.userRepository.findUserByEmail(email);
        return user.getUsername();
    }

    public List<User> getAllUsers() {
        return this.userRepository.findAll();
    }

    public boolean emailExists(String email) {
        return getUserByEmail(email) != null;
    }

    public boolean usernameExists(String username) {;
        return userRepository.existsByUsername(username) ;
    }


    public boolean isEnabledByUsername(String username) {
        return this.userRepository.findByUsername(username).orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado")).isEnabled();
    }

    public boolean updateUser(User user) {
        if (user != null) {
            String idQuery = user.getId();
            User userQuery = this.userRepository.findUserById(idQuery);
            if (userQuery != null) {
                if (!userQuery.getPassword().equals(user.getPassword())) {
                    user.setPassword(passwordEncoder.encode(user.getPassword()));
                }
                this.userRepository.save(user);
                return true;
            }
        }
        return false;
    }

    public void deleteAll() {
        this.userRepository.deleteAll();
    }

}
