package com.marketgrid.vendor.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;

import com.marketgrid.vendor.dto.UserResponse;
import com.marketgrid.vendor.security.FeignConfig;

@FeignClient(
        name = "user-service",
        configuration = FeignConfig.class
)
public interface UserClient {

    @GetMapping("/api/users/by-email")
    UserResponse getUserByEmail(
            @RequestParam String email
    );

    @GetMapping("/api/users/{id}")
    UserResponse getUserById(
            @PathVariable Long id
    );

    @PutMapping("/api/users/{id}/role")
    UserResponse updateUserRole(
            @PathVariable Long id,
            @RequestParam String role
    );
}