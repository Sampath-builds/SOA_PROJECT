package com.marketgrid.user.security;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import com.marketgrid.user.controller.AuthController;
import com.marketgrid.user.controller.UserController;
import com.marketgrid.user.entity.Role;
import com.marketgrid.user.entity.User;
import com.marketgrid.user.service.UserService;

@WebMvcTest(
        controllers = {UserController.class, AuthController.class},
        properties = {
                "eureka.client.enabled=false",
                "spring.cloud.discovery.enabled=false",
                "jwt.secret=TestOnlyJwtSecretKeyForUnitTestsOnly2026!!"
        }
)
@Import({SecurityConfig.class, JwtAuthenticationFilter.class, JwtService.class})
class UserSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtService jwtService;

    @MockitoBean
    private UserService userService;

    @MockitoBean
    private CustomUserDetailsService customUserDetailsService;

    @Test
    void registerEndpoint_IsPermittedWithoutAuth() throws Exception {
        User saved = User.builder()
                .id(1L)
                .name("Alice")
                .email("alice@marketgrid.com")
                .password("encoded")
                .role(Role.CUSTOMER)
                .build();

        when(userService.registerUser(any(User.class))).thenReturn(saved);

        mockMvc.perform(post("/api/users/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Alice\",\"email\":\"alice@marketgrid.com\",\"password\":\"secret\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.email").value("alice@marketgrid.com"));
    }

    @Test
    void getUsersEndpoint_WithoutAuth_Returns403Forbidden() throws Exception {
        mockMvc.perform(get("/api/users"))
                .andExpect(status().isForbidden());
    }

    @Test
    void getUsersEndpoint_WithValidBearerToken_Returns200() throws Exception {
        String token = jwtService.generateToken("alice@marketgrid.com");
        UserDetails userDetails = org.springframework.security.core.userdetails.User
                .withUsername("alice@marketgrid.com")
                .password("encoded")
                .roles("CUSTOMER")
                .build();

        when(customUserDetailsService.loadUserByUsername("alice@marketgrid.com")).thenReturn(userDetails);
        when(userService.getAllUsers()).thenReturn(List.of());

        mockMvc.perform(get("/api/users")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }
}
