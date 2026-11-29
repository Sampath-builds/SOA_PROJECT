package com.marketgrid.product.security;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.Date;

import javax.crypto.SecretKey;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

class JwtServiceTest {

    private JwtService jwtService;
    private SecretKey secretKey;

    @BeforeEach
    void setUp() {
        String testSecret = "TestOnlyJwtSecretKeyForUnitTestsOnly2026!!";
        jwtService = new JwtService(testSecret);
        secretKey = Keys.hmacShaKeyFor(testSecret.getBytes());
    }

    private String createToken(String subject) {
        return Jwts.builder()
                .subject(subject)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + 60_000))
                .signWith(secretKey)
                .compact();
    }

    @Test
    void extractUsername_ValidToken_ReturnsEmail() {
        String token = createToken("vendor@marketgrid.com");

        assertThat(jwtService.extractUsername(token)).isEqualTo("vendor@marketgrid.com");
    }

    @Test
    void isTokenValid_MatchingEmail_ReturnsTrue() {
        String token = createToken("vendor@marketgrid.com");

        assertThat(jwtService.isTokenValid(token, "vendor@marketgrid.com")).isTrue();
    }

    @Test
    void isTokenValid_DifferentEmail_ReturnsFalse() {
        String token = createToken("vendor@marketgrid.com");

        assertThat(jwtService.isTokenValid(token, "other@marketgrid.com")).isFalse();
    }

    @Test
    void extractUsername_InvalidToken_ThrowsJwtException() {
        assertThatThrownBy(() -> jwtService.extractUsername("malformed.jwt.token"))
                .isInstanceOf(JwtException.class);
    }
}
