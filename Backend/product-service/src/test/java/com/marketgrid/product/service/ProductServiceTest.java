package com.marketgrid.product.service;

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

import com.marketgrid.product.client.UserClient;
import com.marketgrid.product.client.VendorClient;
import com.marketgrid.product.dto.UserResponse;
import com.marketgrid.product.dto.VendorResponse;
import com.marketgrid.product.entity.Product;
import com.marketgrid.product.exception.UnauthorizedException;
import com.marketgrid.product.repository.ProductRepository;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock
    private ProductRepository productRepository;

    @Mock
    private UserClient userClient;

    @Mock
    private VendorClient vendorClient;

    @InjectMocks
    private ProductService productService;

    private UserResponse vendorUser;
    private VendorResponse vendorResponse;
    private Product sampleProduct;

    @BeforeEach
    void setUp() {
        vendorUser = new UserResponse();
        vendorUser.setId(10L);
        vendorUser.setName("Vendor User");
        vendorUser.setEmail("vendor@marketgrid.com");
        vendorUser.setRole("VENDOR");

        vendorResponse = new VendorResponse();
        vendorResponse.setId(5L);
        vendorResponse.setUserId(10L);
        vendorResponse.setBusinessName("Vendor Shop");
        vendorResponse.setStatus("ACTIVE");

        sampleProduct = Product.builder()
                .id(100L)
                .vendorId(5L)
                .name("Wireless Mouse")
                .description("Ergonomic wireless mouse")
                .price(new BigDecimal("29.99"))
                .stock(20)
                .imageUrl("https://example.com/mouse.png")
                .category("Electronics")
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
    void createProduct_Success_OverridesVendorIdFromAuthenticatedVendor() {
        mockAuthenticatedUser("vendor@marketgrid.com");
        when(userClient.getUserByEmail("vendor@marketgrid.com")).thenReturn(vendorUser);
        when(vendorClient.getVendorByUserId(10L)).thenReturn(vendorResponse);
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> inv.getArgument(0));

        Product input = Product.builder()
                .vendorId(999L) // should be ignored and overwritten
                .name("Mechanical Keyboard")
                .description("RGB keyboard")
                .price(new BigDecimal("79.99"))
                .stock(15)
                .category("Electronics")
                .build();

        Product created = productService.createProduct(input);

        assertThat(created.getVendorId()).isEqualTo(5L);
        assertThat(created.getCreatedAt()).isNotNull();
        assertThat(created.getUpdatedAt()).isNotNull();
        verify(productRepository).save(input);
    }

    @Test
    void createProduct_UserNotFound_ThrowsException() {
        mockAuthenticatedUser("missing@marketgrid.com");
        when(userClient.getUserByEmail("missing@marketgrid.com")).thenReturn(null);

        assertThatThrownBy(() -> productService.createProduct(sampleProduct))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("User not found");

        verify(productRepository, never()).save(any());
    }

    @Test
    void createProduct_NonVendorRole_ThrowsException() {
        mockAuthenticatedUser("customer@marketgrid.com");
        vendorUser.setRole("CUSTOMER");
        when(userClient.getUserByEmail("customer@marketgrid.com")).thenReturn(vendorUser);

        assertThatThrownBy(() -> productService.createProduct(sampleProduct))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Only vendors can manage products");

        verify(vendorClient, never()).getVendorByUserId(any());
        verify(productRepository, never()).save(any());
    }

    @Test
    void createProduct_VendorProfileMissing_ThrowsException() {
        mockAuthenticatedUser("vendor@marketgrid.com");
        when(userClient.getUserByEmail("vendor@marketgrid.com")).thenReturn(vendorUser);
        when(vendorClient.getVendorByUserId(10L)).thenReturn(null);

        assertThatThrownBy(() -> productService.createProduct(sampleProduct))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Vendor profile not found");

        verify(productRepository, never()).save(any());
    }

    @Test
    void getAllProducts_ReturnsAllProducts() {
        when(productRepository.findAll()).thenReturn(List.of(sampleProduct));

        List<Product> result = productService.getAllProducts();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getName()).isEqualTo("Wireless Mouse");
    }

    @Test
    void getProductById_Found_ReturnsProduct() {
        when(productRepository.findById(100L)).thenReturn(Optional.of(sampleProduct));

        Product result = productService.getProductById(100L);

        assertThat(result.getId()).isEqualTo(100L);
        assertThat(result.getPrice()).isEqualByComparingTo("29.99");
    }

    @Test
    void getProductById_NotFound_ThrowsException() {
        when(productRepository.findById(404L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> productService.getProductById(404L))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Product not found");
    }

    @Test
    void getProductsByVendor_ReturnsVendorProducts() {
        when(productRepository.findByVendorId(5L)).thenReturn(List.of(sampleProduct));

        List<Product> result = productService.getProductsByVendor(5L);

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getVendorId()).isEqualTo(5L);
    }

    @Test
    void searchProducts_ReturnsMatchingProducts() {
        when(productRepository.findByNameContainingIgnoreCase("mouse")).thenReturn(List.of(sampleProduct));

        List<Product> result = productService.searchProducts("mouse");

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getName()).isEqualTo("Wireless Mouse");
    }

    @Test
    void getProductsByCategory_ReturnsCategoryProducts() {
        when(productRepository.findByCategory("Electronics")).thenReturn(List.of(sampleProduct));

        List<Product> result = productService.getProductsByCategory("Electronics");

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getCategory()).isEqualTo("Electronics");
    }

    @Test
    void updateProduct_OwnerVendor_UpdatesProduct() {
        mockAuthenticatedUser("vendor@marketgrid.com");
        when(productRepository.findById(100L)).thenReturn(Optional.of(sampleProduct));
        when(userClient.getUserByEmail("vendor@marketgrid.com")).thenReturn(vendorUser);
        when(vendorClient.getVendorByUserId(10L)).thenReturn(vendorResponse);
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> inv.getArgument(0));

        Product updates = Product.builder()
                .name("Gaming Mouse")
                .description("High DPI")
                .price(new BigDecimal("49.99"))
                .stock(30)
                .imageUrl("https://example.com/gaming-mouse.png")
                .category("Gaming")
                .build();

        Product updated = productService.updateProduct(100L, updates);

        assertThat(updated.getName()).isEqualTo("Gaming Mouse");
        assertThat(updated.getPrice()).isEqualByComparingTo("49.99");
        assertThat(updated.getStock()).isEqualTo(30);
        assertThat(updated.getCategory()).isEqualTo("Gaming");
        assertThat(updated.getUpdatedAt()).isNotNull();
        verify(productRepository).save(sampleProduct);
    }

    @Test
    void updateProduct_DifferentVendor_ThrowsUnauthorizedException() {
        mockAuthenticatedUser("other-vendor@marketgrid.com");
        VendorResponse otherVendor = new VendorResponse();
        otherVendor.setId(99L);
        otherVendor.setUserId(20L);
        UserResponse otherUser = new UserResponse();
        otherUser.setId(20L);
        otherUser.setEmail("other-vendor@marketgrid.com");
        otherUser.setRole("VENDOR");

        when(productRepository.findById(100L)).thenReturn(Optional.of(sampleProduct));
        when(userClient.getUserByEmail("other-vendor@marketgrid.com")).thenReturn(otherUser);
        when(vendorClient.getVendorByUserId(20L)).thenReturn(otherVendor);

        assertThatThrownBy(() -> productService.updateProduct(100L, sampleProduct))
                .isInstanceOf(UnauthorizedException.class)
                .hasMessage("You are not authorized to modify this product");

        verify(productRepository, never()).save(any());
    }

    @Test
    void deleteProduct_OwnerVendor_DeletesProduct() {
        mockAuthenticatedUser("vendor@marketgrid.com");
        when(productRepository.findById(100L)).thenReturn(Optional.of(sampleProduct));
        when(userClient.getUserByEmail("vendor@marketgrid.com")).thenReturn(vendorUser);
        when(vendorClient.getVendorByUserId(10L)).thenReturn(vendorResponse);

        productService.deleteProduct(100L);

        verify(productRepository).delete(sampleProduct);
    }

    @Test
    void deleteProduct_DifferentVendor_ThrowsUnauthorizedException() {
        mockAuthenticatedUser("other-vendor@marketgrid.com");
        VendorResponse otherVendor = new VendorResponse();
        otherVendor.setId(99L);
        otherVendor.setUserId(20L);
        UserResponse otherUser = new UserResponse();
        otherUser.setId(20L);
        otherUser.setEmail("other-vendor@marketgrid.com");
        otherUser.setRole("VENDOR");

        when(productRepository.findById(100L)).thenReturn(Optional.of(sampleProduct));
        when(userClient.getUserByEmail("other-vendor@marketgrid.com")).thenReturn(otherUser);
        when(vendorClient.getVendorByUserId(20L)).thenReturn(otherVendor);

        assertThatThrownBy(() -> productService.deleteProduct(100L))
                .isInstanceOf(UnauthorizedException.class)
                .hasMessage("You are not authorized to modify this product");

        verify(productRepository, never()).delete(any());
    }

    @Test
    void reduceStock_ValidQuantity_DecrementsStock() {
        when(productRepository.findById(100L)).thenReturn(Optional.of(sampleProduct));
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> inv.getArgument(0));

        Product updated = productService.reduceStock(100L, 5);

        assertThat(updated.getStock()).isEqualTo(15);
        assertThat(updated.getUpdatedAt()).isNotNull();
        verify(productRepository).save(sampleProduct);
    }

    @Test
    void reduceStock_NonPositiveQuantity_ThrowsException() {
        when(productRepository.findById(100L)).thenReturn(Optional.of(sampleProduct));

        assertThatThrownBy(() -> productService.reduceStock(100L, 0))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Quantity must be greater than 0");

        verify(productRepository, never()).save(any());
    }

    @Test
    void reduceStock_InsufficientStock_ThrowsException() {
        when(productRepository.findById(100L)).thenReturn(Optional.of(sampleProduct));

        assertThatThrownBy(() -> productService.reduceStock(100L, 25))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Insufficient stock");

        verify(productRepository, never()).save(any());
    }
}
