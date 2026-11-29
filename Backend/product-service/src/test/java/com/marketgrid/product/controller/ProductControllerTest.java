package com.marketgrid.product.controller;

import static org.hamcrest.Matchers.hasSize;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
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
import com.marketgrid.product.entity.Product;
import com.marketgrid.product.exception.GlobalExceptionHandler;
import com.marketgrid.product.exception.UnauthorizedException;
import com.marketgrid.product.service.ProductService;

@ExtendWith(MockitoExtension.class)
class ProductControllerTest {

    private MockMvc mockMvc;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Mock
    private ProductService productService;

    @InjectMocks
    private ProductController productController;

    private Product sampleProduct;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(productController)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();

        sampleProduct = Product.builder()
                .id(100L)
                .vendorId(5L)
                .name("Wireless Mouse")
                .description("Ergonomic wireless mouse")
                .price(new BigDecimal("29.99"))
                .stock(20)
                .category("Electronics")
                .build();
    }

    @Test
    void createProduct_ReturnsCreatedProduct() throws Exception {
        when(productService.createProduct(any(Product.class))).thenReturn(sampleProduct);

        mockMvc.perform(post("/api/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(sampleProduct)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(100L))
                .andExpect(jsonPath("$.name").value("Wireless Mouse"));
    }

    @Test
    void getAllProducts_ReturnsProductList() throws Exception {
        when(productService.getAllProducts()).thenReturn(List.of(sampleProduct));

        mockMvc.perform(get("/api/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].name").value("Wireless Mouse"));
    }

    @Test
    void getProductById_Found_ReturnsProduct() throws Exception {
        when(productService.getProductById(100L)).thenReturn(sampleProduct);

        mockMvc.perform(get("/api/products/100"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(100L))
                .andExpect(jsonPath("$.stock").value(20));
    }

    @Test
    void getProductById_NotFound_Returns404FromGlobalExceptionHandler() throws Exception {
        when(productService.getProductById(404L)).thenThrow(new RuntimeException("Product not found"));

        mockMvc.perform(get("/api/products/404"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.message").value("Product not found"));
    }

    @Test
    void getProductsByVendor_ReturnsVendorProducts() throws Exception {
        when(productService.getProductsByVendor(5L)).thenReturn(List.of(sampleProduct));

        mockMvc.perform(get("/api/products/vendor/5"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].vendorId").value(5L));
    }

    @Test
    void searchProducts_ReturnsMatchingProducts() throws Exception {
        when(productService.searchProducts("Mouse")).thenReturn(List.of(sampleProduct));

        mockMvc.perform(get("/api/products/search").param("name", "Mouse"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].name").value("Wireless Mouse"));
    }

    @Test
    void getProductsByCategory_ReturnsCategoryProducts() throws Exception {
        when(productService.getProductsByCategory("Electronics")).thenReturn(List.of(sampleProduct));

        mockMvc.perform(get("/api/products/category/Electronics"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].category").value("Electronics"));
    }

    @Test
    void updateProduct_Success_ReturnsUpdatedProduct() throws Exception {
        sampleProduct.setName("Updated Mouse");
        when(productService.updateProduct(eq(100L), any(Product.class))).thenReturn(sampleProduct);

        mockMvc.perform(put("/api/products/100")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(sampleProduct)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Updated Mouse"));
    }

    @Test
    void updateProduct_Unauthorized_Returns403Forbidden() throws Exception {
        when(productService.updateProduct(eq(100L), any(Product.class)))
                .thenThrow(new UnauthorizedException("You are not authorized to modify this product"));

        mockMvc.perform(put("/api/products/100")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(sampleProduct)))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403))
                .andExpect(jsonPath("$.message").value("You are not authorized to modify this product"));
    }

    @Test
    void deleteProduct_Success_ReturnsSuccessMessage() throws Exception {
        doNothing().when(productService).deleteProduct(100L);

        mockMvc.perform(delete("/api/products/100"))
                .andExpect(status().isOk())
                .andExpect(content().string("Product deleted successfully"));
    }

    @Test
    void deleteProduct_Unauthorized_Returns403Forbidden() throws Exception {
        doThrow(new UnauthorizedException("You are not authorized to modify this product"))
                .when(productService).deleteProduct(100L);

        mockMvc.perform(delete("/api/products/100"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403));
    }

    @Test
    void reduceStock_Success_ReturnsUpdatedProduct() throws Exception {
        sampleProduct.setStock(15);
        when(productService.reduceStock(100L, 5)).thenReturn(sampleProduct);

        mockMvc.perform(put("/api/products/100/reduce-stock")
                        .param("quantity", "5"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.stock").value(15));
    }
}
