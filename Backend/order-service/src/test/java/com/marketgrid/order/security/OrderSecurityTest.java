package com.marketgrid.order.security;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.Date;
import java.util.List;

import javax.crypto.SecretKey;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import com.marketgrid.order.client.UserClient;
import com.marketgrid.order.controller.OrderController;
import com.marketgrid.order.dto.UserResponse;
import com.marketgrid.order.entity.Order;
import com.marketgrid.order.entity.OrderStatus;
import com.marketgrid.order.service.OrderService;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

@WebMvcTest(
        controllers = OrderController.class,
        properties = {
                "eureka.client.enabled=false",
                "spring.cloud.discovery.enabled=false",
                "jwt.secret=TestOnlyJwtSecretKeyForUnitTestsOnly2026!!"
        }
)
@Import({SecurityConfig.class, JwtAuthenticationFilter.class, JwtService.class})
class OrderSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private OrderService orderService;

    @MockitoBean
    private UserClient userClient;

    private final SecretKey secretKey = Keys.hmacShaKeyFor(
            "TestOnlyJwtSecretKeyForUnitTestsOnly2026!!".getBytes()
    );

    private String generateToken(String email) {
        return Jwts.builder()
                .subject(email)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + 60_000))
                .signWith(secretKey)
                .compact();
    }

    @Test
    void updateOrderStatus_WithAdminRole_Returns200() throws Exception {
        String token = generateToken("admin@marketgrid.com");
        UserResponse admin = new UserResponse();
        admin.setId(1L);
        admin.setEmail("admin@marketgrid.com");
        admin.setRole("ADMIN");

        Order updated = Order.builder().id(500L).userId(10L).status(OrderStatus.SHIPPED).build();
        when(userClient.getUserByEmail("admin@marketgrid.com")).thenReturn(admin);
        when(orderService.updateOrderStatus(500L, OrderStatus.SHIPPED)).thenReturn(updated);

        mockMvc.perform(put("/api/orders/500/status")
                        .param("status", "SHIPPED")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SHIPPED"));
    }

    @Test
    void updateOrderStatus_WithCustomerRole_Returns403Forbidden() throws Exception {
        String token = generateToken("alice@marketgrid.com");
        UserResponse customer = new UserResponse();
        customer.setId(10L);
        customer.setEmail("alice@marketgrid.com");
        customer.setRole("CUSTOMER");

        when(userClient.getUserByEmail("alice@marketgrid.com")).thenReturn(customer);

        mockMvc.perform(put("/api/orders/500/status")
                        .param("status", "SHIPPED")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    void getMyOrders_WithCustomerRole_Returns200() throws Exception {
        String token = generateToken("alice@marketgrid.com");
        UserResponse customer = new UserResponse();
        customer.setId(10L);
        customer.setEmail("alice@marketgrid.com");
        customer.setRole("CUSTOMER");

        when(userClient.getUserByEmail("alice@marketgrid.com")).thenReturn(customer);
        when(orderService.getMyOrders()).thenReturn(List.of());

        mockMvc.perform(get("/api/orders/my-orders")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }

    @Test
    void getMyOrders_Unauthenticated_Returns403Forbidden() throws Exception {
        mockMvc.perform(get("/api/orders/my-orders"))
                .andExpect(status().isForbidden());
    }
}
