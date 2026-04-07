package com.faculty.system.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.bind.annotation.*;

import com.faculty.system.dto.LoginRequest;
import com.faculty.system.security.UserDetailsImpl;
import com.faculty.system.security.JwtUtils;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000", allowCredentials = "true")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtUtils jwtUtils;

    /**
     * POST /api/auth/login
     * Authenticates user with plain-text password via NoOpPasswordEncoder.
     * Returns user info + JWT token as JSON.
     */
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        // Validate input
        if (request.getEmail() == null || request.getEmail().isBlank()) {
            return ResponseEntity.badRequest().body(errorResponse("Email is required"));
        }
        if (request.getPassword() == null || request.getPassword().isBlank()) {
            return ResponseEntity.badRequest().body(errorResponse("Password is required"));
        }

        try {
            // Authenticate the user
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            request.getEmail().trim(),
                            request.getPassword()));

            // Set the security context
            SecurityContextHolder.getContext().setAuthentication(authentication);

            // Generate JWT Token
            String jwt = jwtUtils.generateJwtToken(authentication);

            UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();

            return ResponseEntity.ok(buildUserResponse(userDetails, jwt, "Login successful"));

        } catch (BadCredentialsException | UsernameNotFoundException e) {
            return ResponseEntity.status(401).body(errorResponse("Invalid email or password"));
        } catch (Exception e) {
            return ResponseEntity.status(401).body(errorResponse("Login failed: " + e.getMessage()));
        }
    }

    /**
     * GET /api/auth/me
     * Returns the currently authenticated user's info.
     * In JWT mode, SecurityContext is populated by JwtAuthenticationFilter.
     */
    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated()
                || "anonymousUser".equals(authentication.getPrincipal())) {
            return ResponseEntity.status(401).body(errorResponse("Not authenticated"));
        }

        try {
            UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
            return ResponseEntity.ok(buildUserResponse(userDetails, null, "Token valid"));
        } catch (ClassCastException e) {
            return ResponseEntity.status(401).body(errorResponse("Not authenticated"));
        }
    }

    /**
     * POST /api/auth/logout
     * In stateless JWT, logout is primarily handled by the client clearing the token.
     */
    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        SecurityContextHolder.clearContext();
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Logged out successfully");
        return ResponseEntity.ok(response);
    }

    // --- Helper methods ---

    private Map<String, Object> buildUserResponse(UserDetailsImpl userDetails, String token, String message) {
        Map<String, Object> response = new HashMap<>();
        response.put("id", userDetails.getId());
        response.put("name", userDetails.getFullName() != null ? userDetails.getFullName() : "");
        response.put("email", userDetails.getEmail());
        response.put("role", userDetails.getRole());
        response.put("department", userDetails.getDepartment() != null ? userDetails.getDepartment() : "");
        if (token != null) {
            response.put("token", token);
        }
        response.put("success", true);
        response.put("message", message);
        return response;
    }

    private Map<String, Object> errorResponse(String message) {
        Map<String, Object> response = new HashMap<>();
        response.put("success", false);
        response.put("message", message);
        return response;
    }
}
