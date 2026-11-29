package com.marketgrid.order.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.marketgrid.order.entity.Order;

public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByUserId(Long userId);
}