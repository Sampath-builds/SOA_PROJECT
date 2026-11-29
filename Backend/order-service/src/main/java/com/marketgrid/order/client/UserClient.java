package com.marketgrid.order.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

import com.marketgrid.order.config.FeignConfig;
import com.marketgrid.order.dto.UserResponse;

@FeignClient(
        name = "user-service",
        configuration = FeignConfig.class
)
public interface UserClient {

    @GetMapping("/api/users/by-email")
    UserResponse getUserByEmail(
            @RequestParam String email);
}