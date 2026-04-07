package com.faculty.system.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

import java.security.Key;
import java.util.Date;

@Component
public class JwtUtils {

    // Must be at least 64 characters for HS512 / 32 for HS256.
    // Override in application.properties: app.jwtSecret=<your-secret>
    @Value("${app.jwtSecret:FacultyReminderSystemSuperSecretKeyForJWT2024AtLeast64CharsLong!}")
    private String jwtSecret;

    // Default: 24 hours in milliseconds
    @Value("${app.jwtExpirationMs:86400000}")
    private int jwtExpirationMs;

    private Key key() {
        return Keys.hmacShaKeyFor(jwtSecret.getBytes());
    }

    // -----------------------------------------------------------------------
    // Primary method: generates a token from an Authentication object (login)
    // -----------------------------------------------------------------------
    public String generateJwtToken(Authentication authentication) {
        UserDetailsImpl userPrincipal = (UserDetailsImpl) authentication.getPrincipal();
        return buildToken(userPrincipal.getUsername());
    }

    // -----------------------------------------------------------------------
    // Convenience alias: generate token directly from email string
    // -----------------------------------------------------------------------
    public String generateToken(String email) {
        return buildToken(email);
    }

    // -----------------------------------------------------------------------
    // Internal builder
    // -----------------------------------------------------------------------
    private String buildToken(String subject) {
        return Jwts.builder()
                .setSubject(subject)
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + jwtExpirationMs))
                .signWith(key(), SignatureAlgorithm.HS256)
                .compact();
    }

    // -----------------------------------------------------------------------
    // Extract email/username from token
    // -----------------------------------------------------------------------
    public String getUserNameFromJwtToken(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(key())
                .build()
                .parseClaimsJws(token)
                .getBody()
                .getSubject();
    }

    // Convenience alias
    public String extractUsername(String token) {
        return getUserNameFromJwtToken(token);
    }

    // -----------------------------------------------------------------------
    // FIXED: was using .parse() which throws UnsupportedJwtException on
    // signed tokens. Must use .parseClaimsJws() for HS256-signed JWTs.
    // -----------------------------------------------------------------------
    public boolean validateJwtToken(String authToken) {
        try {
            Jwts.parserBuilder()
                    .setSigningKey(key())
                    .build()
                    .parseClaimsJws(authToken);   // ← KEY FIX: was .parse()
            return true;
        } catch (MalformedJwtException e) {
            System.err.println("[JWT] Invalid JWT token: " + e.getMessage());
        } catch (ExpiredJwtException e) {
            System.err.println("[JWT] JWT token is expired: " + e.getMessage());
        } catch (UnsupportedJwtException e) {
            System.err.println("[JWT] JWT token is unsupported: " + e.getMessage());
        } catch (IllegalArgumentException e) {
            System.err.println("[JWT] JWT claims string is empty: " + e.getMessage());
        }
        return false;
    }

    // Convenience alias
    public boolean validateToken(String token) {
        return validateJwtToken(token);
    }
}
