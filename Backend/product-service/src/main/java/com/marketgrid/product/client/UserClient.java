package com.marketgrid.product.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

import com.marketgrid.product.config.FeignConfig;
import com.marketgrid.product.dto.UserResponse;

@FeignClient(
        name = "user-service",
        configuration = FeignConfig.class
)
public interface UserClient {

    @GetMapping("/api/users/by-email")
    UserResponse getUserByEmail(
            @RequestParam String email);
}