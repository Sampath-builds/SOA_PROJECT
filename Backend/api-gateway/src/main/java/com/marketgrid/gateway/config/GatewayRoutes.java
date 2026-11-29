package com.marketgrid.gateway.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.function.RouterFunction;
import org.springframework.web.servlet.function.ServerResponse;

import com.marketgrid.gateway.security.JwtAuthenticationFilter;

import static org.springframework.cloud.gateway.server.mvc.filter.LoadBalancerFilterFunctions.lb;
import static org.springframework.cloud.gateway.server.mvc.handler.GatewayRouterFunctions.route;
import static org.springframework.cloud.gateway.server.mvc.handler.HandlerFunctions.http;

@Configuration
public class GatewayRoutes {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public GatewayRoutes(
            JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    // LOGIN - PUBLIC
    @Bean
    public RouterFunction<ServerResponse> authServiceRoute() {
        return route("auth-service")
                .POST("/api/auth/**", http())
                .filter(lb("USER-SERVICE"))
                .build();
    }

    // USER SERVICE - PROTECTED
    @Bean
    public RouterFunction<ServerResponse> userServiceRoute() {
        return route("user-service")
                .GET("/api/users/**", http())
                .POST("/api/users/**", http())
                .PUT("/api/users/**", http())
                .DELETE("/api/users/**", http())
                .filter(jwtAuthenticationFilter.filter())
                .filter(lb("USER-SERVICE"))
                .build();
    }

    // VENDOR SERVICE - PROTECTED
    @Bean
    public RouterFunction<ServerResponse> vendorServiceRoute() {
        return route("vendor-service")
                .GET("/api/vendors/**", http())
                .POST("/api/vendors/**", http())
                .PUT("/api/vendors/**", http())
                .DELETE("/api/vendors/**", http())
                .filter(jwtAuthenticationFilter.filter())
                .filter(lb("VENDOR-SERVICE"))
                .build();
    }

    // PRODUCT SERVICE - PROTECTED
    @Bean
    public RouterFunction<ServerResponse> productServiceRoute() {
        return route("product-service")
                .GET("/api/products/**", http())
                .POST("/api/products/**", http())
                .PUT("/api/products/**", http())
                .DELETE("/api/products/**", http())
                .filter(jwtAuthenticationFilter.filter())
                .filter(lb("PRODUCT-SERVICE"))
                .build();
    }

    // ORDER SERVICE - PROTECTED
    @Bean
    public RouterFunction<ServerResponse> orderServiceRoute() {
        return route("order-service")
                .GET("/api/orders/**", http())
                .POST("/api/orders/**", http())
                .PUT("/api/orders/**", http())
                .DELETE("/api/orders/**", http())
                .filter(jwtAuthenticationFilter.filter())
                .filter(lb("ORDER-SERVICE"))
                .build();
    }
}