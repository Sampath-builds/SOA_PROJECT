package com.marketgrid.order.security;

import javax.crypto.SecretKey;

import org.springframework.stereotype.Service;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

@Service
public class JwtService {

    private final SecretKey secretKey = Keys.hmacShaKeyFor(
            "MarketGridSecretKeyForJwtAuthentication2026".getBytes()
    );

    // Extract email from JWT
    public String extractUsername(String token) {

        return Jwts.parser()
                .verifyWith(secretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload()
                .getSubject();
    }

    // Validate JWT email
    public boolean isTokenValid(String token, String email) {

        String username = extractUsername(token);

        return username.equals(email);
    }
}