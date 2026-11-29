package com.marketgrid.vendor.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(
            JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        http
            .csrf(csrf -> csrf.disable())

            .sessionManagement(session ->
                session.sessionCreationPolicy(
                    SessionCreationPolicy.STATELESS
                )
            )

            .authorizeHttpRequests(auth -> auth

                // Vendor registration / application (accessible by CUSTOMER and VENDOR)
                .requestMatchers(
                    HttpMethod.POST,
                    "/api/vendors/register"
                ).hasAnyRole("CUSTOMER", "VENDOR")

                // Only ADMIN can activate/suspend vendors
                .requestMatchers(
                    HttpMethod.PUT,
                    "/api/vendors/*/activate",
                    "/api/vendors/*/suspend"
                ).hasRole("ADMIN")

                // Only ADMIN can list all vendors
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/vendors"
                ).hasRole("ADMIN")

                // Authenticated users can view vendor profile by ID or by userId
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/vendors/*",
                    "/api/vendors/by-user/*"
                ).authenticated()

                // Vendor and Admin can manage vendor APIs
                .requestMatchers(
                    "/api/vendors/**"
                ).hasAnyRole("VENDOR", "ADMIN")

                // Everything else requires authentication
                .anyRequest().authenticated()
            )

            .addFilterBefore(
                jwtAuthenticationFilter,
                UsernamePasswordAuthenticationFilter.class
            );

        return http.build();
    }
}