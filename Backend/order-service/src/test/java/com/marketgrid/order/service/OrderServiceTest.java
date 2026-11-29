package com.marketgrid.order.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import com.marketgrid.order.client.ProductClient;
import com.marketgrid.order.client.UserClient;
import com.marketgrid.order.dto.OrderItemRequest;
import com.marketgrid.order.dto.OrderRequest;
import com.marketgrid.order.dto.ProductResponse;
import com.marketgrid.order.dto.UserResponse;
import com.marketgrid.order.entity.Order;
import com.marketgrid.order.entity.OrderStatus;
import com.marketgrid.order.repository.OrderRepository;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private ProductClient productClient;

    @Mock
    private UserClient userClient;

    @InjectMocks
    private OrderService orderService;

    private UserResponse customerUser;
    private UserResponse adminUser;
    private ProductResponse laptopProduct;
    private ProductResponse mouseProduct;

    @BeforeEach
    void setUp() {
        customerUser = new UserResponse();
        customerUser.setId(10L);
        customerUser.setName("Alice");
        customerUser.setEmail("alice@marketgrid.com");
        customerUser.setRole("CUSTOMER");

        adminUser = new UserResponse();
        adminUser.setId(1L);
        adminUser.setName("Admin");
        adminUser.setEmail("admin@marketgrid.com");
        adminUser.setRole("ADMIN");

        laptopProduct = new ProductResponse();
        laptopProduct.setId(100L);
        laptopProduct.setVendorId(5L);
        laptopProduct.setName("Laptop");
        laptopProduct.setPrice(new BigDecimal("1000.00"));
        laptopProduct.setStock(5);

        mouseProduct = new ProductResponse();
        mouseProduct.setId(101L);
        mouseProduct.setVendorId(6L);
        mouseProduct.setName("Mouse");
        mouseProduct.setPrice(new BigDecimal("25.00"));
        mouseProduct.setStock(10);
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    private void mockAuthenticatedUser(String email) {
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(email, "token", List.of())
        );
    }

    private OrderItemRequest itemReq(Long productId, Integer quantity) {
        OrderItemRequest req = new OrderItemRequest();
        req.setProductId(productId);
        req.setQuantity(quantity);
        return req;
    }

    @Test
    void placeOrder_Success_CalculatesTotalAndReducesStock() {
        mockAuthenticatedUser("alice@marketgrid.com");

        OrderRequest request = new OrderRequest();
        request.setShippingAddress("123 Main St");
        request.setItems(List.of(itemReq(100L, 1), itemReq(101L, 2)));

        when(userClient.getUserByEmail("alice@marketgrid.com")).thenReturn(customerUser);
        when(productClient.getProductById(100L)).thenReturn(laptopProduct);
        when(productClient.getProductById(101L)).thenReturn(mouseProduct);
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> {
            Order o = inv.getArgument(0);
            o.setId(500L);
            return o;
        });

        Order placed = orderService.placeOrder(request);

        assertThat(placed.getId()).isEqualTo(500L);
        assertThat(placed.getUserId()).isEqualTo(10L);
        assertThat(placed.getStatus()).isEqualTo(OrderStatus.PLACED);
        assertThat(placed.getShippingAddress()).isEqualTo("123 Main St");
        assertThat(placed.getTotalAmount()).isEqualByComparingTo("1050.00");
        assertThat(placed.getItems()).hasSize(2);
        assertThat(placed.getCreatedAt()).isNotNull();

        verify(productClient).reduceStock(100L, 1);
        verify(productClient).reduceStock(101L, 2);
        verify(orderRepository).save(any(Order.class));
    }

    @Test
    void placeOrder_UserNotFound_ThrowsException() {
        mockAuthenticatedUser("missing@marketgrid.com");
        OrderRequest request = new OrderRequest();
        request.setItems(List.of(itemReq(100L, 1)));

        when(userClient.getUserByEmail("missing@marketgrid.com")).thenReturn(null);

        assertThatThrownBy(() -> orderService.placeOrder(request))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("User not found");

        verify(orderRepository, never()).save(any());
    }

    @Test
    void placeOrder_ProductNotFound_ThrowsException() {
        mockAuthenticatedUser("alice@marketgrid.com");
        OrderRequest request = new OrderRequest();
        request.setItems(List.of(itemReq(999L, 1)));

        when(userClient.getUserByEmail("alice@marketgrid.com")).thenReturn(customerUser);
        when(productClient.getProductById(999L)).thenReturn(null);

        assertThatThrownBy(() -> orderService.placeOrder(request))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Product not found");

        verify(productClient, never()).reduceStock(any(), any());
        verify(orderRepository, never()).save(any());
    }

    @Test
    void placeOrder_NonPositiveQuantity_ThrowsException() {
        mockAuthenticatedUser("alice@marketgrid.com");
        OrderRequest request = new OrderRequest();
        request.setItems(List.of(itemReq(100L, 0)));

        when(userClient.getUserByEmail("alice@marketgrid.com")).thenReturn(customerUser);
        when(productClient.getProductById(100L)).thenReturn(laptopProduct);

        assertThatThrownBy(() -> orderService.placeOrder(request))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Quantity must be greater than 0");

        verify(productClient, never()).reduceStock(any(), any());
        verify(orderRepository, never()).save(any());
    }

    @Test
    void placeOrder_InsufficientStock_ThrowsException() {
        mockAuthenticatedUser("alice@marketgrid.com");
        OrderRequest request = new OrderRequest();
        request.setItems(List.of(itemReq(100L, 10)));

        when(userClient.getUserByEmail("alice@marketgrid.com")).thenReturn(customerUser);
        when(productClient.getProductById(100L)).thenReturn(laptopProduct);

        assertThatThrownBy(() -> orderService.placeOrder(request))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Insufficient stock for product: Laptop");

        verify(productClient, never()).reduceStock(any(), any());
        verify(orderRepository, never()).save(any());
    }

    @Test
    void getOrderById_OwnerCustomer_ReturnsOrder() {
        mockAuthenticatedUser("alice@marketgrid.com");
        Order order = Order.builder().id(500L).userId(10L).status(OrderStatus.PLACED).build();

        when(userClient.getUserByEmail("alice@marketgrid.com")).thenReturn(customerUser);
        when(orderRepository.findById(500L)).thenReturn(Optional.of(order));

        Order found = orderService.getOrderById(500L);

        assertThat(found.getId()).isEqualTo(500L);
    }

    @Test
    void getOrderById_Admin_CanViewAnyUsersOrder() {
        mockAuthenticatedUser("admin@marketgrid.com");
        Order otherUserOrder = Order.builder().id(500L).userId(10L).status(OrderStatus.PLACED).build();

        when(userClient.getUserByEmail("admin@marketgrid.com")).thenReturn(adminUser);
        when(orderRepository.findById(500L)).thenReturn(Optional.of(otherUserOrder));

        Order found = orderService.getOrderById(500L);

        assertThat(found.getId()).isEqualTo(500L);
        assertThat(found.getUserId()).isEqualTo(10L);
    }

    @Test
    void getOrderById_DifferentCustomer_ThrowsUnauthorizedRuntimeException() {
        mockAuthenticatedUser("bob@marketgrid.com");
        UserResponse bob = new UserResponse();
        bob.setId(20L);
        bob.setEmail("bob@marketgrid.com");
        bob.setRole("CUSTOMER");

        Order aliceOrder = Order.builder().id(500L).userId(10L).status(OrderStatus.PLACED).build();

        when(userClient.getUserByEmail("bob@marketgrid.com")).thenReturn(bob);
        when(orderRepository.findById(500L)).thenReturn(Optional.of(aliceOrder));

        assertThatThrownBy(() -> orderService.getOrderById(500L))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("You are not authorized to view this order");
    }

    @Test
    void getOrderById_OrderNotFound_ThrowsException() {
        mockAuthenticatedUser("alice@marketgrid.com");
        when(userClient.getUserByEmail("alice@marketgrid.com")).thenReturn(customerUser);
        when(orderRepository.findById(999L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> orderService.getOrderById(999L))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Order not found");
    }

    @Test
    void getMyOrders_Success_ReturnsUserOrders() {
        mockAuthenticatedUser("alice@marketgrid.com");
        Order o1 = Order.builder().id(500L).userId(10L).status(OrderStatus.PLACED).build();
        Order o2 = Order.builder().id(501L).userId(10L).status(OrderStatus.DELIVERED).build();

        when(userClient.getUserByEmail("alice@marketgrid.com")).thenReturn(customerUser);
        when(orderRepository.findByUserId(10L)).thenReturn(List.of(o1, o2));

        List<Order> result = orderService.getMyOrders();

        assertThat(result).hasSize(2);
        assertThat(result).extracting(Order::getId).containsExactly(500L, 501L);
    }

    @Test
    void getMyOrders_UserNotFound_ThrowsException() {
        mockAuthenticatedUser("ghost@marketgrid.com");
        when(userClient.getUserByEmail("ghost@marketgrid.com")).thenReturn(null);

        assertThatThrownBy(() -> orderService.getMyOrders())
                .isInstanceOf(RuntimeException.class)
                .hasMessage("User not found");
    }

    @Test
    void updateOrderStatus_Success_UpdatesAndSavesStatus() {
        Order order = Order.builder().id(500L).userId(10L).status(OrderStatus.PLACED).build();
        when(orderRepository.findById(500L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));

        Order updated = orderService.updateOrderStatus(500L, OrderStatus.SHIPPED);

        assertThat(updated.getStatus()).isEqualTo(OrderStatus.SHIPPED);
        verify(orderRepository).save(order);
    }

    @Test
    void updateOrderStatus_OrderNotFound_ThrowsException() {
        when(orderRepository.findById(999L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> orderService.updateOrderStatus(999L, OrderStatus.CANCELLED))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Order not found");

        verify(orderRepository, never()).save(any());
    }
}
