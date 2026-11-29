package com.marketgrid.product.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import com.marketgrid.product.config.FeignConfig;
import com.marketgrid.product.dto.VendorResponse;

@FeignClient(
        name = "vendor-service",
        configuration = FeignConfig.class
)
public interface VendorClient {

    @GetMapping("/api/vendors/by-user/{userId}")
    VendorResponse getVendorByUserId(
            @PathVariable Long userId);
}