package com.marketgrid.vendor.controller;

import static org.hamcrest.Matchers.hasSize;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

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
import com.marketgrid.vendor.entity.Vendor;
import com.marketgrid.vendor.entity.VendorStatus;
import com.marketgrid.vendor.service.VendorService;

@ExtendWith(MockitoExtension.class)
class VendorControllerTest {

    private MockMvc mockMvc;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Mock
    private VendorService vendorService;

    @InjectMocks
    private VendorController vendorController;

    private Vendor sampleVendor;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(vendorController).build();
        sampleVendor = Vendor.builder()
                .id(1L)
                .userId(10L)
                .businessName("Alice Electronics")
                .description("Gadgets")
                .phone("9876543210")
                .email("alice@marketgrid.com")
                .address("123 Market St")
                .status(VendorStatus.PENDING)
                .build();
    }

    @Test
    void registerVendor_ReturnsCreatedVendor() throws Exception {
        when(vendorService.registerVendor(any(Vendor.class))).thenReturn(sampleVendor);

        mockMvc.perform(post("/api/vendors/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(sampleVendor)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(1L))
                .andExpect(jsonPath("$.businessName").value("Alice Electronics"))
                .andExpect(jsonPath("$.status").value("PENDING"));
    }

    @Test
    void getAllVendors_ReturnsVendorList() throws Exception {
        Vendor second = Vendor.builder()
                .id(2L)
                .userId(20L)
                .businessName("Bob Store")
                .status(VendorStatus.ACTIVE)
                .build();

        when(vendorService.getAllVendors()).thenReturn(List.of(sampleVendor, second));

        mockMvc.perform(get("/api/vendors"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].businessName").value("Alice Electronics"))
                .andExpect(jsonPath("$[1].status").value("ACTIVE"));
    }

    @Test
    void getVendorById_ReturnsVendor() throws Exception {
        when(vendorService.getVendorById(1L)).thenReturn(sampleVendor);

        mockMvc.perform(get("/api/vendors/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1L))
                .andExpect(jsonPath("$.userId").value(10L));
    }

    @Test
    void updateVendor_ReturnsUpdatedVendor() throws Exception {
        Vendor updated = Vendor.builder()
                .id(1L)
                .userId(10L)
                .businessName("Alice Tech")
                .phone("1112223333")
                .email("alice@marketgrid.com")
                .address("456 Oak Ave")
                .status(VendorStatus.ACTIVE)
                .build();

        when(vendorService.updateVendor(eq(1L), any(Vendor.class))).thenReturn(updated);

        mockMvc.perform(put("/api/vendors/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updated)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.businessName").value("Alice Tech"))
                .andExpect(jsonPath("$.phone").value("1112223333"));
    }

    @Test
    void deleteVendor_ReturnsSuccessMessage() throws Exception {
        doNothing().when(vendorService).deleteVendor(1L);

        mockMvc.perform(delete("/api/vendors/1"))
                .andExpect(status().isOk())
                .andExpect(content().string("Vendor deleted successfully"));

        verify(vendorService).deleteVendor(1L);
    }

    @Test
    void activateVendor_ReturnsActiveVendor() throws Exception {
        sampleVendor.setStatus(VendorStatus.ACTIVE);
        when(vendorService.activateVendor(1L)).thenReturn(sampleVendor);

        mockMvc.perform(put("/api/vendors/1/activate"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ACTIVE"));
    }

    @Test
    void suspendVendor_ReturnsSuspendedVendor() throws Exception {
        sampleVendor.setStatus(VendorStatus.SUSPENDED);
        when(vendorService.suspendVendor(1L)).thenReturn(sampleVendor);

        mockMvc.perform(put("/api/vendors/1/suspend"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SUSPENDED"));
    }

    @Test
    void getVendorByUserId_ReturnsVendor() throws Exception {
        when(vendorService.getVendorByUserId(10L)).thenReturn(sampleVendor);

        mockMvc.perform(get("/api/vendors/by-user/10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1L))
                .andExpect(jsonPath("$.userId").value(10L));
    }
}
