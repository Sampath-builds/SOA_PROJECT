package com.marketgrid.order.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;

import com.marketgrid.order.config.FeignConfig;
import com.marketgrid.order.dto.ProductResponse;

@FeignClient(
        name = "product-service",
        configuration = FeignConfig.class
)
public interface ProductClient {

    @GetMapping("/api/products/{id}")
    ProductResponse getProductById(
            @PathVariable Long id
    );

    @PutMapping("/api/products/{id}/reduce-stock")
    ProductResponse reduceStock(
            @PathVariable Long id,
            @RequestParam Integer quantity
    );
}