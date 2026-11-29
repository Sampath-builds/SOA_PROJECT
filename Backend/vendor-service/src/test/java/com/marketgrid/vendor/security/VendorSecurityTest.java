package com.marketgrid.vendor.security;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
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
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import com.marketgrid.vendor.client.UserClient;
import com.marketgrid.vendor.controller.VendorController;
import com.marketgrid.vendor.dto.UserResponse;
import com.marketgrid.vendor.entity.Vendor;
import com.marketgrid.vendor.entity.VendorStatus;
import com.marketgrid.vendor.service.VendorService;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

@WebMvcTest(
        controllers = VendorController.class,
        properties = {
                "eureka.client.enabled=false",
                "spring.cloud.discovery.enabled=false",
                "jwt.secret=TestOnlyJwtSecretKeyForUnitTestsOnly2026!!"
        }
)
@Import({SecurityConfig.class, JwtAuthenticationFilter.class, JwtService.class})
class VendorSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private VendorService vendorService;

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
    void activateVendor_WithAdminRole_Returns200() throws Exception {
        String token = generateToken("admin@marketgrid.com");
        when(userClient.getUserByEmail("admin@marketgrid.com"))
                .thenReturn(new UserResponse(1L, "Admin", "admin@marketgrid.com", "9999999999", "ADMIN"));

        Vendor active = Vendor.builder().id(1L).userId(10L).businessName("Shop").status(VendorStatus.ACTIVE).build();
        when(vendorService.activateVendor(1L)).thenReturn(active);

        mockMvc.perform(put("/api/vendors/1/activate")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ACTIVE"));
    }

    @Test
    void activateVendor_WithCustomerRole_Returns403Forbidden() throws Exception {
        String token = generateToken("customer@marketgrid.com");
        when(userClient.getUserByEmail("customer@marketgrid.com"))
                .thenReturn(new UserResponse(2L, "Customer", "customer@marketgrid.com", "8888888888", "CUSTOMER"));

        mockMvc.perform(put("/api/vendors/1/activate")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    void suspendVendor_WithVendorRole_Returns403Forbidden() throws Exception {
        String token = generateToken("vendor@marketgrid.com");
        when(userClient.getUserByEmail("vendor@marketgrid.com"))
                .thenReturn(new UserResponse(3L, "Vendor", "vendor@marketgrid.com", "7777777777", "VENDOR"));

        mockMvc.perform(put("/api/vendors/1/suspend")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    void getAllVendors_WithAdminRole_Returns200() throws Exception {
        String token = generateToken("admin@marketgrid.com");
        when(userClient.getUserByEmail("admin@marketgrid.com"))
                .thenReturn(new UserResponse(1L, "Admin", "admin@marketgrid.com", "9999999999", "ADMIN"));
        when(vendorService.getAllVendors()).thenReturn(List.of());

        mockMvc.perform(get("/api/vendors")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }

    @Test
    void getAllVendors_Unauthenticated_Returns403Forbidden() throws Exception {
        mockMvc.perform(get("/api/vendors"))
                .andExpect(status().isForbidden());
    }

    @Test
    void registerVendor_WithCustomerRole_Returns201Created() throws Exception {
        String token = generateToken("customer@marketgrid.com");
        when(userClient.getUserByEmail("customer@marketgrid.com"))
                .thenReturn(new UserResponse(2L, "Customer", "customer@marketgrid.com", "8888888888", "CUSTOMER"));

        Vendor saved = Vendor.builder().id(1L).userId(2L).businessName("New Shop").status(VendorStatus.PENDING).build();
        when(vendorService.registerVendor(any(Vendor.class))).thenReturn(saved);

        mockMvc.perform(post("/api/vendors/register")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"businessName\":\"New Shop\",\"phone\":\"8888888888\",\"address\":\"Main St\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING"));
    }

    @Test
    void registerVendor_WithAdminRole_Returns403Forbidden() throws Exception {
        String token = generateToken("admin@marketgrid.com");
        when(userClient.getUserByEmail("admin@marketgrid.com"))
                .thenReturn(new UserResponse(1L, "Admin", "admin@marketgrid.com", "9999999999", "ADMIN"));

        mockMvc.perform(post("/api/vendors/register")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"businessName\":\"Admin Shop\",\"phone\":\"9999999999\",\"address\":\"HQ\"}"))
                .andExpect(status().isForbidden());
    }
}
