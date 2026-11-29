package com.marketgrid.gateway.security;

import java.util.function.Function;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.function.HandlerFilterFunction;
import org.springframework.web.servlet.function.ServerRequest;
import org.springframework.web.servlet.function.ServerResponse;
import org.springframework.web.servlet.function.HandlerFunction;

@Component
public class JwtAuthenticationFilter {

    private final JwtService jwtService;

    public JwtAuthenticationFilter(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    public HandlerFilterFunction<ServerResponse, ServerResponse> filter() {

        return (request, next) -> {

            String path = request.path();

            // Public endpoints
            if (path.equals("/api/auth/login")
                    || path.equals("/api/users/register")) {

                return next.handle(request);
            }

            String authHeader =
                    request.headers()
                            .firstHeader(HttpHeaders.AUTHORIZATION);

            // No token
            if (authHeader == null ||
                    !authHeader.startsWith("Bearer ")) {

                return ServerResponse
                        .status(HttpStatus.UNAUTHORIZED)
                        .body("Missing or invalid Authorization header");
            }

            String token = authHeader.substring(7);

            // Invalid token
            if (!jwtService.isTokenValid(token)) {

                return ServerResponse
                        .status(HttpStatus.UNAUTHORIZED)
                        .body("Invalid or expired JWT token");
            }

            // Valid token → continue
            return next.handle(request);
        };
    }
}