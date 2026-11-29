package com.marketgrid.product.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.marketgrid.product.entity.Product;

public interface ProductRepository extends JpaRepository<Product, Long> {

    List<Product> findByVendorId(Long vendorId);

    List<Product> findByCategory(String category);

    List<Product> findByNameContainingIgnoreCase(String name);
}