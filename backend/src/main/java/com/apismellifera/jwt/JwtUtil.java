package com.apismellifera.jwt;


import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.web.filter.OncePerRequestFilter;

import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;

@Service
public class JwtUtil {
    private static final Logger LOGGER = LoggerFactory.getLogger(JwtUtil.class);

    private String secret = "1234567654323456787654dfghjHGFDFGHJKHGFDERTYUIWQWERTYUJIKOLSDFGHJKL";
    long expirationToken = 60 * 60 * 1000;
    long expirationForgetPasswordToken = 30 * 60 * 1000;
    long expirationRefreshToken = 90 * 60 * 1000;

    public String cleanToken(String token) {
        if (token != null && token.startsWith("Bearer ")) {
            return token.substring(7);
        }
        return token;
    }

    public String extractUsername(String token) {
        return extractClaims(token, Claims::getSubject);
    }


    public String extractRole(String token) {
        return extractClaims(token, claims -> {
            List<String> roles = claims.get("roles", List.class);
            if (roles != null && !roles.isEmpty()) {
                return roles.get(0);
            }
            throw new RuntimeException("No roles found in token");
        });
    }

    public Date extractDateExpiration(String token) {
        return extractClaims(token, Claims::getExpiration);
    }

    public String generateToken(String username, List<String> roles) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("roles", roles);
        return createToken(claims, username);
    }

    public String generateRefreshToken(String username, List<String> roles) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("roles", roles);
        return createRefreshToken(claims, username);
    }

    public String generateConfirmationToken(String username, List<String> userData) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("confirmationState", userData);
        return createConfirmationToken(claims, username);
    }

    public String generateForgetPasswordToken(String email, List<String> userData) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("forgetPasswordData", userData);
        return createForgetPasswordToken(claims, email);
    }

    private String createToken(Map<String, Object> claims, String username) {
        return Jwts.builder().setClaims(claims).setSubject(username).setIssuedAt(new Date(System.currentTimeMillis())).setExpiration(new Date(System.currentTimeMillis() + expirationToken)).signWith(SignatureAlgorithm.HS256, secret).compact();
    }

    private String createForgetPasswordToken(Map<String, Object> claims, String email) {
        return Jwts.builder().setClaims(claims).setSubject(email).setIssuedAt(new Date(System.currentTimeMillis())).setExpiration(new Date(System.currentTimeMillis() + expirationForgetPasswordToken)).signWith(SignatureAlgorithm.HS256, secret).compact();
    }

    private String createConfirmationToken(Map<String, Object> claims, String username) {
        return Jwts.builder().setClaims(claims).setSubject(username).setIssuedAt(new Date(System.currentTimeMillis())).signWith(SignatureAlgorithm.HS256, secret).compact();
    }

    private String createRefreshToken(Map<String, Object> claims, String username) {
        return Jwts.builder().setClaims(claims).setSubject(username).setIssuedAt(new Date(System.currentTimeMillis())).setExpiration(new Date(System.currentTimeMillis() + expirationRefreshToken)).signWith(SignatureAlgorithm.HS256, secret).compact();
    }

    public <T> T extractClaims(String token, Function<Claims, T> claimsResolver) {
        final Claims claims = extractAllClaims(token);
        return claimsResolver.apply(claims);
    }

    private boolean isTokenExpired(String token) {
        return extractDateExpiration(token).before(new Date(System.currentTimeMillis()));
    }

    public Claims extractAllClaims(String token) {
        Claims claims = Jwts.parserBuilder()
                .setSigningKey(secret)
                .build()
                .parseClaimsJws(token)
                .getBody();
        return claims;
    }

    protected boolean validateToken(String token, UserDetails userDetails) {
        final String username = extractUsername(token);
        return userDetails.getUsername().equals(username) && !isTokenExpired(token);
    }
}
