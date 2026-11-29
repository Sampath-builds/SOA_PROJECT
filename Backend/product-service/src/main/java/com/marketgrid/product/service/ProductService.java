package com.marketgrid.product.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.marketgrid.product.client.UserClient;
import com.marketgrid.product.client.VendorClient;
import com.marketgrid.product.dto.UserResponse;
import com.marketgrid.product.dto.VendorResponse;
import com.marketgrid.product.entity.Product;
import com.marketgrid.product.exception.UnauthorizedException;
import com.marketgrid.product.repository.ProductRepository;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final UserClient userClient;
    private final VendorClient vendorClient;

    public ProductService(
            ProductRepository productRepository,
            UserClient userClient,
            VendorClient vendorClient) {

        this.productRepository = productRepository;
        this.userClient = userClient;
        this.vendorClient = vendorClient;
    }

    // Get the vendor ID of the currently logged-in user
    private Long getCurrentVendorId() {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        String email = authentication.getName();

        // Get user details from User Service
        UserResponse user =
                userClient.getUserByEmail(email);

        if (user == null) {
            throw new RuntimeException("User not found");
        }

        // Only VENDOR users can create products
        if (!"VENDOR".equals(user.getRole())) {
            throw new RuntimeException(
                    "Only vendors can manage products"
            );
        }

        // Get vendor details from Vendor Service
        VendorResponse vendor =
                vendorClient.getVendorByUserId(user.getId());

        if (vendor == null) {
            throw new RuntimeException(
                    "Vendor profile not found"
            );
        }

        return vendor.getId();
    }

    // Create product
    public Product createProduct(Product product) {

        Long vendorId = getCurrentVendorId();

        // Do NOT trust vendorId from request body
        product.setVendorId(vendorId);

        product.setCreatedAt(LocalDateTime.now());
        product.setUpdatedAt(LocalDateTime.now());

        return productRepository.save(product);
    }

    // Get all products
    public List<Product> getAllProducts() {

        return productRepository.findAll();
    }

    // Get product by ID
    public Product getProductById(Long id) {

        return productRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Product not found"));
    }

    // Get products by vendor
    public List<Product> getProductsByVendor(Long vendorId) {

        return productRepository.findByVendorId(vendorId);
    }

    // Search products by name
    public List<Product> searchProducts(String name) {

        return productRepository
                .findByNameContainingIgnoreCase(name);
    }

    // Get products by category
    public List<Product> getProductsByCategory(
            String category) {

        return productRepository
                .findByCategory(category);
    }

    // Update product
    public Product updateProduct(
            Long id,
            Product updatedProduct) {

        Product product = getProductById(id);

        checkProductOwnership(product);

        product.setName(updatedProduct.getName());
        product.setDescription(updatedProduct.getDescription());
        product.setPrice(updatedProduct.getPrice());
        product.setStock(updatedProduct.getStock());
        product.setImageUrl(updatedProduct.getImageUrl());
        product.setCategory(updatedProduct.getCategory());
        product.setUpdatedAt(LocalDateTime.now());

        return productRepository.save(product);
    }

    // Delete product
    public void deleteProduct(Long id) {

        Product product = getProductById(id);

        checkProductOwnership(product);

        productRepository.delete(product);
    }
    
    private void checkProductOwnership(Product product) {

        Long currentVendorId = getCurrentVendorId();

        if (!product.getVendorId().equals(currentVendorId)) {
            throw new UnauthorizedException(
                    "You are not authorized to modify this product"
            );
        }
    }
    
    public Product reduceStock(Long id, Integer quantity) {

        Product product = getProductById(id);

        if (quantity == null || quantity <= 0) {
            throw new RuntimeException(
                    "Quantity must be greater than 0"
            );
        }

        if (product.getStock() < quantity) {
            throw new RuntimeException(
                    "Insufficient stock"
            );
        }

        product.setStock(
                product.getStock() - quantity
        );

        product.setUpdatedAt(
                LocalDateTime.now()
        );

        return productRepository.save(product);
    }
    
    
}