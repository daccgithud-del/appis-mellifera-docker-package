package com.apismellifera.jwt;

import com.apismellifera.service.CustomerDetailsService;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.MalformedJwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.HashSet;
import java.util.List;
import java.util.stream.Collectors;

import io.jsonwebtoken.UnsupportedJwtException;
import io.jsonwebtoken.security.SignatureException;

import org.springframework.http.HttpStatus;


@Component
public class JwtFilter extends OncePerRequestFilter {

    private static final Logger logger = LoggerFactory.getLogger(JwtFilter.class);

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private CustomerDetailsService customerDetailsService;


    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain) throws ServletException, IOException {
        String servletPath = request.getServletPath();

        try {


            if (isPublicEndpoint(servletPath)) {
                filterChain.doFilter(request, response);
                return;
            }

            String authorizationHeader = request.getHeader("Authorization");
            if (isBearerToken(authorizationHeader)) {
                String token = extractToken(authorizationHeader);
                String refreshToken = request.getHeader("Refresh-Token");
                String username = jwtUtil.extractUsername(token);
                Claims claims = jwtUtil.extractAllClaims(token);

                if (isUserNotAuthenticated(username)) {
                    UserDetails userDetails = customerDetailsService.loadUserByUsername(username);
                    if (userDetails != null && areRolesMatching(claims, userDetails)) {
                        handleTokenValidation(request, response, token, refreshToken, userDetails);
                    }
                }
            }

            filterChain.doFilter(request, response);
        } catch (MalformedJwtException | ExpiredJwtException | SignatureException | UnsupportedJwtException e) {
            HttpStatus status = HttpStatus.UNAUTHORIZED;

            String message;
            String nameClass = e.getClass().getSimpleName();
            message = switch (nameClass) {
                case "MalformedJwtException" -> "Invalid JWT token format";
                case "ExpiredJwtException" -> "JWT token expired";
                case "SignatureException" -> "Invalid JWT token signature";
                default -> "Unsupported JWT token format";
            };


            response.setStatus(status.value());
            response.getWriter().write("Invalid token " + message);
            logger.error("Invalid token{}", message);
        }
    }

    private boolean isPublicEndpoint(String servletPath) {
        return servletPath.matches("/session/save-user|/account/activate-account|/session/reestablish-password|/session/forget-password|/auth/generate-token");
    }

    private boolean isBearerToken(String authorizationHeader) {
        return authorizationHeader != null && authorizationHeader.startsWith("Bearer ");
    }

    private String extractToken(String authorizationHeader) {
        return authorizationHeader.substring(7);
    }

    private boolean isUserNotAuthenticated(String username) {
        return username != null && SecurityContextHolder.getContext().getAuthentication() == null;
    }

    private boolean areRolesMatching(Claims claims, UserDetails userDetails) {
        List<String> rolesFromToken = (List<String>) claims.get("roles");
        List<String> rolesFromUserDetails = userDetails.getAuthorities().stream().map(GrantedAuthority::getAuthority).collect(Collectors.toList());
        return rolesFromToken != null && new HashSet<>(rolesFromUserDetails).containsAll(rolesFromToken);
    }

    private void handleTokenValidation(HttpServletRequest request, HttpServletResponse response, String token, String refreshToken, UserDetails userDetails) {
        if (!jwtUtil.validateToken(token, userDetails) && jwtUtil.validateToken(refreshToken, userDetails)) {

            List<String> rolesFromUserDetails = obtainRolesFromUserDetails(userDetails);
            token = jwtUtil.generateToken(userDetails.getUsername(), rolesFromUserDetails);
            refreshToken = jwtUtil.generateRefreshToken(userDetails.getUsername(), rolesFromUserDetails);
            response.addHeader("Authorization", "Bearer " + token);
            response.addHeader("Refresh-Token", "Bearer " + refreshToken);
        }

        if (jwtUtil.validateToken(token, userDetails)) {
            UsernamePasswordAuthenticationToken authenticationToken = new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
            authenticationToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
            SecurityContextHolder.getContext().setAuthentication(authenticationToken);
        }
    }


    private List<String> obtainRolesFromUserDetails(UserDetails userDetails) {
        return userDetails.getAuthorities().stream().map(GrantedAuthority::getAuthority).collect(Collectors.toList());
    }


}
