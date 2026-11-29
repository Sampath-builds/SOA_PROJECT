package com.marketgrid.order.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.marketgrid.order.client.ProductClient;
import com.marketgrid.order.client.UserClient;
import com.marketgrid.order.dto.OrderItemRequest;
import com.marketgrid.order.dto.OrderRequest;
import com.marketgrid.order.dto.ProductResponse;
import com.marketgrid.order.dto.UserResponse;
import com.marketgrid.order.entity.Order;
import com.marketgrid.order.entity.OrderItem;
import com.marketgrid.order.entity.OrderStatus;
import com.marketgrid.order.repository.OrderRepository;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductClient productClient;
    private final UserClient userClient;

    public OrderService(
            OrderRepository orderRepository,
            ProductClient productClient,
            UserClient userClient) {

        this.orderRepository = orderRepository;
        this.productClient = productClient;
        this.userClient = userClient;
    }

    public Order placeOrder(OrderRequest request) {

        // Get logged-in customer
        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        String email = authentication.getName();

        // Get customer from User Service
        UserResponse user =
                userClient.getUserByEmail(email);

        if (user == null) {
            throw new RuntimeException("User not found");
        }

        // Create order
        Order order = new Order();

        order.setUserId(user.getId());

        order.setShippingAddress(
                request.getShippingAddress()
        );

        order.setStatus(OrderStatus.PLACED);

        order.setCreatedAt(LocalDateTime.now());

        BigDecimal totalAmount = BigDecimal.ZERO;

        // Process every ordered product
        for (OrderItemRequest itemRequest : request.getItems()) {

            // Get latest product details
            ProductResponse product =
                    productClient.getProductById(
                            itemRequest.getProductId()
                    );

            if (product == null) {
                throw new RuntimeException(
                        "Product not found"
                );
            }

            // Validate quantity
            if (itemRequest.getQuantity() == null ||
                    itemRequest.getQuantity() <= 0) {

                throw new RuntimeException(
                        "Quantity must be greater than 0"
                );
            }

            // Check stock
            if (product.getStock() <
                    itemRequest.getQuantity()) {

                throw new RuntimeException(
                        "Insufficient stock for product: "
                        + product.getName()
                );
            }

            // Calculate item total
            BigDecimal itemTotal =
                    product.getPrice()
                            .multiply(
                                    BigDecimal.valueOf(
                                            itemRequest.getQuantity()
                                    )
                            );

            // Create order item
            OrderItem orderItem = new OrderItem();

            orderItem.setProductId(
                    product.getId()
            );

            orderItem.setVendorId(
                    product.getVendorId()
            );

            orderItem.setQuantity(
                    itemRequest.getQuantity()
            );

            orderItem.setPrice(
                    product.getPrice()
            );

            orderItem.setOrder(order);

            order.getItems().add(orderItem);

            totalAmount =
                    totalAmount.add(itemTotal);

            // Reduce product stock
            productClient.reduceStock(
                    product.getId(),
                    itemRequest.getQuantity()
            );
        }

        // Set final total
        order.setTotalAmount(totalAmount);

        // Save order
        return orderRepository.save(order);
    }
    
    
    public Order getOrderById(Long id) {

        Authentication authentication =
                SecurityContextHolder.getContext()
                        .getAuthentication();

        String email = authentication.getName();

        UserResponse user =
                userClient.getUserByEmail(email);

        if (user == null) {
            throw new RuntimeException("User not found");
        }

        Order order = orderRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Order not found"));

        // ADMIN can view any order
        if ("ADMIN".equals(user.getRole())) {
            return order;
        }

        // Customer can view only their own order
        if (!order.getUserId().equals(user.getId())) {
            throw new RuntimeException(
                    "You are not authorized to view this order"
            );
        }

        return order;
    }
    
    
    public List<Order> getMyOrders() {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        String email = authentication.getName();

        UserResponse user =
                userClient.getUserByEmail(email);

        if (user == null) {
            throw new RuntimeException("User not found");
        }

        return orderRepository.findByUserId(user.getId());
    }
    
    
    public Order updateOrderStatus(
            Long id,
            OrderStatus status) {

        Order order = orderRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Order not found"));

        order.setStatus(status);

        return orderRepository.save(order);
    }
    
    
    
    
}