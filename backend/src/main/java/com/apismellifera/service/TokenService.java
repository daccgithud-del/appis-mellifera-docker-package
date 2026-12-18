package com.apismellifera.service;

import com.apismellifera.entity.User;
import com.apismellifera.jwt.JwtUtil;
import com.apismellifera.dto.JwtResponse;
import com.apismellifera.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class TokenService {
    private static final Logger logger = LoggerFactory.getLogger(TokenService.class);

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private CustomerDetailsService customerDetailsService;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private UserDeviceService userDeviceService;

    @Autowired
    private UserService userService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public ResponseEntity<?> generateToken(String passwordJson, String emailJson, String usernameJson, String ipDirection) throws Exception {

        logger.info("ipDirection: " + ipDirection);

        if (ipDirection == null || ipDirection.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("unknown ip direction");
        }


        if (!validateUsernamePasswordEmail(emailJson, passwordJson, usernameJson)) {
            return ResponseEntity.status(HttpStatus.NO_CONTENT).body("User not found");
        }


        final User user = this.validateUserByEmailAndUsername(emailJson, usernameJson);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("User not found");
        }

        if (user == null){
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Usuario o contraseña incorrectos");
        }

        if (!validateDevice(ipDirection, user.getId())) {
//Descomentar para el modo produccion            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("unknown device");
        }

        if (!userService.isEnabledByUsername(usernameJson)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("User don't have access");
        }


        try {


            if (!validateSameUsernameAndEmail(user, emailJson, usernameJson)) {
                return ResponseEntity.status(HttpStatus.NO_CONTENT).body("Username and email arent the same");
            }


            authenticate(user.getUsername(), passwordJson);
            logger.info("User was authenticated");


            UserDetails userDetails = this.customerDetailsService.loadByEmail(user.getEmail());

            if (userDetails == null) {
                return ResponseEntity.status(HttpStatus.NO_CONTENT).body("User not Found");
            }


            List<String> firstRol = userDetails.getAuthorities().stream().map(GrantedAuthority::getAuthority).collect(Collectors.toList());

            String token = this.jwtUtil.generateToken(userDetails.getUsername(), firstRol);
            String refreshToken = this.jwtUtil.generateRefreshToken(userDetails.getUsername(), firstRol);
            return ResponseEntity.ok(new JwtResponse(token, refreshToken));

        } catch (DisabledException | BadCredentialsException e) {
            logger.info(e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());

        } catch (Exception e) {
            logger.info(e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("There was an error");

        }

    }

    public boolean validateDevice(String ipDirection, String userId) {
        List<String> userDevices = this.userDeviceService.getAllIpsByUserId(userId);
        logger.info("USER DEVICES: " + userDevices);
        logger.info("userDevices.contains(ipDirection): " + userDevices.contains(ipDirection));
        logger.info("ipDirection: " + ipDirection);
        return userDevices.contains(ipDirection);

    }


    private void authenticate(String username, String password) throws Exception {
        Authentication request = new UsernamePasswordAuthenticationToken(username, password);
        authenticationManager.authenticate(request);
    }

    private User validateUserByEmailAndUsername(String email, String username) throws Exception {
        if (email != null) {
            return this.userService.getUserByEmail(email);
        }
        if (username != null) {
            return this.userService.getUserByUsername(username);
        }
        throw new Exception("User not found");
    }

    private boolean validateSameUsernameAndEmail(User user, String email, String username) {

        if (email == null && username != null) {
            return user.getUsername().equals(username);

        }
        if (username == null && email != null) {
            return user.getEmail().equals(email);

        }

        return user.getEmail().equals(email) && user.getUsername().equals(username);
    }

    private boolean validateUsernamePasswordEmail(String email, String password, String username) {
        return isNullOrEmpty(email) || isNullOrEmpty(password) || isNullOrEmpty(username);
    }

    private boolean isNullOrEmpty(String element) {
        return element != null && !element.isEmpty();
    }

    public String getCurrentUsername() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated()) {
            throw new IllegalStateException("No hay un usuario autenticado");
        }

        return authentication.getName(); // Este es el `sub` del JWT (el username)
    }
}
