package com.marketgrid.order.dto;

import java.util.List;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class OrderRequest {

    private String shippingAddress;

    private List<OrderItemRequest> items;
}