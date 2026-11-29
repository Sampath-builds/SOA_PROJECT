package com.marketgrid.product.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class VendorResponse {

    private Long id;
    private Long userId;
    private String businessName;
    private String description;
    private String phone;
    private String email;
    private String address;
    private String status;
}