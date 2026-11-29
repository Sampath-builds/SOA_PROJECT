package com.marketgrid.user.security;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import io.jsonwebtoken.JwtException;

class JwtServiceTest {

    private JwtService jwtService;

    @BeforeEach
    void setUp() {
        jwtService = new JwtService("TestOnlyJwtSecretKeyForUnitTestsOnly2026!!");
    }

    @Test
    void generateToken_AndExtractUsername_ReturnsExpectedEmail() {
        String token = jwtService.generateToken("alice@marketgrid.com");

        assertThat(token).isNotBlank();
        assertThat(jwtService.extractUsername(token)).isEqualTo("alice@marketgrid.com");
    }

    @Test
    void isTokenValid_MatchingEmail_ReturnsTrue() {
        String token = jwtService.generateToken("alice@marketgrid.com");

        assertThat(jwtService.isTokenValid(token, "alice@marketgrid.com")).isTrue();
    }

    @Test
    void isTokenValid_DifferentEmail_ReturnsFalse() {
        String token = jwtService.generateToken("alice@marketgrid.com");

        assertThat(jwtService.isTokenValid(token, "bob@marketgrid.com")).isFalse();
    }

    @Test
    void extractUsername_InvalidToken_ThrowsJwtException() {
        assertThatThrownBy(() -> jwtService.extractUsername("not.a.valid.jwt"))
                .isInstanceOf(JwtException.class);
    }
}
