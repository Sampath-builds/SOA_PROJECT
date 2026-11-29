package com.marketgrid.vendor.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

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

import com.marketgrid.vendor.client.UserClient;
import com.marketgrid.vendor.dto.UserResponse;
import com.marketgrid.vendor.entity.Vendor;
import com.marketgrid.vendor.entity.VendorStatus;
import com.marketgrid.vendor.repository.VendorRepository;

@ExtendWith(MockitoExtension.class)
class VendorServiceTest {

    @Mock
    private VendorRepository vendorRepository;

    @Mock
    private UserClient userClient;

    @InjectMocks
    private VendorService vendorService;

    private UserResponse userResponse;
    private Vendor validVendorInput;
    private Vendor savedVendor;

    @BeforeEach
    void setUp() {
        userResponse = new UserResponse(10L, "Alice", "alice@marketgrid.com", "9876543210", "CUSTOMER");

        validVendorInput = Vendor.builder()
                .businessName("Alice Electronics")
                .description("Gadgets and accessories")
                .phone("9876543210")
                .address("123 Market St")
                .build();

        savedVendor = Vendor.builder()
                .id(1L)
                .userId(10L)
                .businessName("Alice Electronics")
                .description("Gadgets and accessories")
                .phone("9876543210")
                .email("alice@marketgrid.com")
                .address("123 Market St")
                .status(VendorStatus.PENDING)
                .build();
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

    @Test
    void registerVendor_Success_SetsBackendFieldsAndSavesPendingVendor() {
        mockAuthenticatedUser("alice@marketgrid.com");
        when(userClient.getUserByEmail("alice@marketgrid.com")).thenReturn(userResponse);
        when(vendorRepository.existsByUserId(10L)).thenReturn(false);
        when(vendorRepository.save(any(Vendor.class))).thenAnswer(inv -> {
            Vendor v = inv.getArgument(0);
            v.setId(1L);
            return v;
        });

        Vendor result = vendorService.registerVendor(validVendorInput);

        assertThat(result.getId()).isEqualTo(1L);
        assertThat(result.getUserId()).isEqualTo(10L);
        assertThat(result.getEmail()).isEqualTo("alice@marketgrid.com");
        assertThat(result.getStatus()).isEqualTo(VendorStatus.PENDING);
        assertThat(result.getCreatedAt()).isNotNull();
        verify(vendorRepository).save(validVendorInput);
    }

    @Test
    void registerVendor_Unauthenticated_ThrowsException() {
        SecurityContextHolder.clearContext();

        assertThatThrownBy(() -> vendorService.registerVendor(validVendorInput))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Authentication required");

        verify(userClient, never()).getUserByEmail(any());
        verify(vendorRepository, never()).save(any());
    }

    @Test
    void registerVendor_UserNotFoundInUserService_ThrowsException() {
        mockAuthenticatedUser("missing@marketgrid.com");
        when(userClient.getUserByEmail("missing@marketgrid.com")).thenReturn(null);

        assertThatThrownBy(() -> vendorService.registerVendor(validVendorInput))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Authenticated user not found");

        verify(vendorRepository, never()).save(any());
    }

    @Test
    void registerVendor_BlankBusinessName_ThrowsException() {
        mockAuthenticatedUser("alice@marketgrid.com");
        when(userClient.getUserByEmail("alice@marketgrid.com")).thenReturn(userResponse);
        validVendorInput.setBusinessName("   ");

        assertThatThrownBy(() -> vendorService.registerVendor(validVendorInput))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Business name is required");

        verify(vendorRepository, never()).save(any());
    }

    @Test
    void registerVendor_BlankPhone_ThrowsException() {
        mockAuthenticatedUser("alice@marketgrid.com");
        when(userClient.getUserByEmail("alice@marketgrid.com")).thenReturn(userResponse);
        validVendorInput.setPhone("");

        assertThatThrownBy(() -> vendorService.registerVendor(validVendorInput))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Phone number is required");

        verify(vendorRepository, never()).save(any());
    }

    @Test
    void registerVendor_BlankAddress_ThrowsException() {
        mockAuthenticatedUser("alice@marketgrid.com");
        when(userClient.getUserByEmail("alice@marketgrid.com")).thenReturn(userResponse);
        validVendorInput.setAddress(null);

        assertThatThrownBy(() -> vendorService.registerVendor(validVendorInput))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Business address is required");

        verify(vendorRepository, never()).save(any());
    }

    @Test
    void registerVendor_DuplicatePendingApplication_ThrowsException() {
        mockAuthenticatedUser("alice@marketgrid.com");
        when(userClient.getUserByEmail("alice@marketgrid.com")).thenReturn(userResponse);
        when(vendorRepository.existsByUserId(10L)).thenReturn(true);
        savedVendor.setStatus(VendorStatus.PENDING);
        when(vendorRepository.findByUserId(10L)).thenReturn(Optional.of(savedVendor));

        assertThatThrownBy(() -> vendorService.registerVendor(validVendorInput))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("You already have a pending vendor application.");

        verify(vendorRepository, never()).save(any());
    }

    @Test
    void registerVendor_DuplicateActiveVendor_ThrowsException() {
        mockAuthenticatedUser("alice@marketgrid.com");
        when(userClient.getUserByEmail("alice@marketgrid.com")).thenReturn(userResponse);
        when(vendorRepository.existsByUserId(10L)).thenReturn(true);
        savedVendor.setStatus(VendorStatus.ACTIVE);
        when(vendorRepository.findByUserId(10L)).thenReturn(Optional.of(savedVendor));

        assertThatThrownBy(() -> vendorService.registerVendor(validVendorInput))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("You are already a registered vendor.");

        verify(vendorRepository, never()).save(any());
    }

    @Test
    void registerVendor_DuplicateSuspendedVendor_ThrowsException() {
        mockAuthenticatedUser("alice@marketgrid.com");
        when(userClient.getUserByEmail("alice@marketgrid.com")).thenReturn(userResponse);
        when(vendorRepository.existsByUserId(10L)).thenReturn(true);
        savedVendor.setStatus(VendorStatus.SUSPENDED);
        when(vendorRepository.findByUserId(10L)).thenReturn(Optional.of(savedVendor));

        assertThatThrownBy(() -> vendorService.registerVendor(validVendorInput))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Your vendor account is currently suspended.");

        verify(vendorRepository, never()).save(any());
    }

    @Test
    void getAllVendors_ReturnsVendorList() {
        Vendor second = Vendor.builder().id(2L).userId(20L).businessName("Bob Store").status(VendorStatus.ACTIVE).build();
        when(vendorRepository.findAll()).thenReturn(List.of(savedVendor, second));

        List<Vendor> vendors = vendorService.getAllVendors();

        assertThat(vendors).hasSize(2);
        assertThat(vendors).extracting(Vendor::getBusinessName)
                .containsExactly("Alice Electronics", "Bob Store");
    }

    @Test
    void getVendorById_Found_ReturnsVendor() {
        when(vendorRepository.findById(1L)).thenReturn(Optional.of(savedVendor));

        Vendor found = vendorService.getVendorById(1L);

        assertThat(found.getId()).isEqualTo(1L);
        assertThat(found.getBusinessName()).isEqualTo("Alice Electronics");
    }

    @Test
    void getVendorById_NotFound_ThrowsException() {
        when(vendorRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> vendorService.getVendorById(99L))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Vendor not found");
    }

    @Test
    void updateVendor_Success_UpdatesEditableFields() {
        Vendor updates = Vendor.builder()
                .businessName("Alice Tech Hub")
                .description("Updated description")
                .phone("1112223333")
                .email("tech@marketgrid.com")
                .address("456 Commerce Ave")
                .build();

        when(vendorRepository.findById(1L)).thenReturn(Optional.of(savedVendor));
        when(vendorRepository.save(any(Vendor.class))).thenAnswer(inv -> inv.getArgument(0));

        Vendor updated = vendorService.updateVendor(1L, updates);

        assertThat(updated.getBusinessName()).isEqualTo("Alice Tech Hub");
        assertThat(updated.getDescription()).isEqualTo("Updated description");
        assertThat(updated.getPhone()).isEqualTo("1112223333");
        assertThat(updated.getEmail()).isEqualTo("tech@marketgrid.com");
        assertThat(updated.getAddress()).isEqualTo("456 Commerce Ave");
        verify(vendorRepository).save(savedVendor);
    }

    @Test
    void updateVendor_NotFound_ThrowsException() {
        when(vendorRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> vendorService.updateVendor(99L, validVendorInput))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Vendor not found");

        verify(vendorRepository, never()).save(any());
    }

    @Test
    void deleteVendor_Success_DeletesVendor() {
        when(vendorRepository.findById(1L)).thenReturn(Optional.of(savedVendor));

        vendorService.deleteVendor(1L);

        verify(vendorRepository).delete(savedVendor);
    }

    @Test
    void deleteVendor_NotFound_ThrowsException() {
        when(vendorRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> vendorService.deleteVendor(99L))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Vendor not found");

        verify(vendorRepository, never()).delete(any());
    }

    @Test
    void activateVendor_Success_SetsActiveStatusAndUpdatesUserRole() {
        when(vendorRepository.findById(1L)).thenReturn(Optional.of(savedVendor));
        when(vendorRepository.save(any(Vendor.class))).thenAnswer(inv -> inv.getArgument(0));

        Vendor activated = vendorService.activateVendor(1L);

        assertThat(activated.getStatus()).isEqualTo(VendorStatus.ACTIVE);
        verify(vendorRepository).save(savedVendor);
        verify(userClient).updateUserRole(10L, "VENDOR");
    }

    @Test
    void activateVendor_UserServiceCallFails_StillActivatesVendor() {
        when(vendorRepository.findById(1L)).thenReturn(Optional.of(savedVendor));
        when(vendorRepository.save(any(Vendor.class))).thenAnswer(inv -> inv.getArgument(0));
        doThrow(new RuntimeException("User service down"))
                .when(userClient).updateUserRole(10L, "VENDOR");

        Vendor activated = vendorService.activateVendor(1L);

        assertThat(activated.getStatus()).isEqualTo(VendorStatus.ACTIVE);
        verify(vendorRepository).save(savedVendor);
        verify(userClient).updateUserRole(10L, "VENDOR");
    }

    @Test
    void activateVendor_NotFound_ThrowsException() {
        when(vendorRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> vendorService.activateVendor(99L))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Vendor not found");

        verify(userClient, never()).updateUserRole(any(), any());
    }

    @Test
    void suspendVendor_Success_SetsSuspendedStatus() {
        savedVendor.setStatus(VendorStatus.ACTIVE);
        when(vendorRepository.findById(1L)).thenReturn(Optional.of(savedVendor));
        when(vendorRepository.save(any(Vendor.class))).thenAnswer(inv -> inv.getArgument(0));

        Vendor suspended = vendorService.suspendVendor(1L);

        assertThat(suspended.getStatus()).isEqualTo(VendorStatus.SUSPENDED);
        verify(vendorRepository).save(savedVendor);
    }

    @Test
    void suspendVendor_NotFound_ThrowsException() {
        when(vendorRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> vendorService.suspendVendor(99L))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Vendor not found");
    }

    @Test
    void getVendorByUserId_Found_ReturnsVendor() {
        when(vendorRepository.findByUserId(10L)).thenReturn(Optional.of(savedVendor));

        Vendor found = vendorService.getVendorByUserId(10L);

        assertThat(found.getId()).isEqualTo(1L);
        assertThat(found.getUserId()).isEqualTo(10L);
    }

    @Test
    void getVendorByUserId_NotFound_ThrowsException() {
        when(vendorRepository.findByUserId(999L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> vendorService.getVendorByUserId(999L))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Vendor not found");
    }
}
