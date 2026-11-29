package com.marketgrid.order.controller;

import static org.hamcrest.Matchers.hasSize;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.math.BigDecimal;
import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.marketgrid.order.dto.OrderItemRequest;
import com.marketgrid.order.dto.OrderRequest;
import com.marketgrid.order.entity.Order;
import com.marketgrid.order.entity.OrderStatus;
import com.marketgrid.order.service.OrderService;

@ExtendWith(MockitoExtension.class)
class OrderControllerTest {

    private MockMvc mockMvc;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Mock
    private OrderService orderService;

    @InjectMocks
    private OrderController orderController;

    private Order sampleOrder;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(orderController).build();
        sampleOrder = Order.builder()
                .id(500L)
                .userId(10L)
                .totalAmount(new BigDecimal("1050.00"))
                .shippingAddress("123 Main St")
                .status(OrderStatus.PLACED)
                .build();
    }

    @Test
    void placeOrder_ReturnsCreatedOrder() throws Exception {
        OrderItemRequest item = new OrderItemRequest();
        item.setProductId(100L);
        item.setQuantity(1);

        OrderRequest request = new OrderRequest();
        request.setShippingAddress("123 Main St");
        request.setItems(List.of(item));

        when(orderService.placeOrder(any(OrderRequest.class))).thenReturn(sampleOrder);

        mockMvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(500L))
                .andExpect(jsonPath("$.status").value("PLACED"))
                .andExpect(jsonPath("$.totalAmount").value(1050.00));
    }

    @Test
    void getMyOrders_ReturnsOrderList() throws Exception {
        when(orderService.getMyOrders()).thenReturn(List.of(sampleOrder));

        mockMvc.perform(get("/api/orders/my-orders"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].id").value(500L));
    }

    @Test
    void getOrderById_ReturnsOrder() throws Exception {
        when(orderService.getOrderById(500L)).thenReturn(sampleOrder);

        mockMvc.perform(get("/api/orders/500"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(500L))
                .andExpect(jsonPath("$.userId").value(10L));
    }

    @Test
    void updateOrderStatus_ReturnsUpdatedOrder() throws Exception {
        sampleOrder.setStatus(OrderStatus.CONFIRMED);
        when(orderService.updateOrderStatus(500L, OrderStatus.CONFIRMED)).thenReturn(sampleOrder);

        mockMvc.perform(put("/api/orders/500/status")
                        .param("status", "CONFIRMED"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(500L))
                .andExpect(jsonPath("$.status").value("CONFIRMED"));
    }
}
