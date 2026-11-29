package com.marketgrid.user.controller;

import static org.hamcrest.Matchers.hasSize;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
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
import com.marketgrid.user.entity.Role;
import com.marketgrid.user.entity.User;
import com.marketgrid.user.service.UserService;

@ExtendWith(MockitoExtension.class)
class UserControllerTest {

    private MockMvc mockMvc;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Mock
    private UserService userService;

    @InjectMocks
    private UserController userController;

    private User sampleUser;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(userController).build();
        sampleUser = User.builder()
                .id(1L)
                .name("Alice")
                .email("alice@marketgrid.com")
                .password("encodedPass")
                .phone("9876543210")
                .role(Role.CUSTOMER)
                .build();
    }

    @Test
    void registerUser_ReturnsCreatedUser() throws Exception {
        User request = User.builder()
                .name("Alice")
                .email("alice@marketgrid.com")
                .password("plainPass")
                .phone("9876543210")
                .build();

        when(userService.registerUser(any(User.class))).thenReturn(sampleUser);

        mockMvc.perform(post("/api/users/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(1L))
                .andExpect(jsonPath("$.email").value("alice@marketgrid.com"))
                .andExpect(jsonPath("$.role").value("CUSTOMER"));
    }

    @Test
    void getAllUsers_ReturnsUserResponseListWithoutPassword() throws Exception {
        User second = User.builder()
                .id(2L)
                .name("Bob")
                .email("bob@marketgrid.com")
                .password("encodedBob")
                .phone("1234567890")
                .role(Role.ADMIN)
                .build();

        when(userService.getAllUsers()).thenReturn(List.of(sampleUser, second));

        mockMvc.perform(get("/api/users"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].id").value(1L))
                .andExpect(jsonPath("$[0].email").value("alice@marketgrid.com"))
                .andExpect(jsonPath("$[0].password").doesNotExist())
                .andExpect(jsonPath("$[1].role").value("ADMIN"));
    }

    @Test
    void getUserByEmail_ReturnsUserResponse() throws Exception {
        when(userService.getUserByEmail("alice@marketgrid.com")).thenReturn(sampleUser);

        mockMvc.perform(get("/api/users/by-email")
                        .param("email", "alice@marketgrid.com"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1L))
                .andExpect(jsonPath("$.name").value("Alice"))
                .andExpect(jsonPath("$.email").value("alice@marketgrid.com"))
                .andExpect(jsonPath("$.phone").value("9876543210"))
                .andExpect(jsonPath("$.role").value("CUSTOMER"));
    }

    @Test
    void getUserById_ReturnsUserResponse() throws Exception {
        when(userService.getUserById(1L)).thenReturn(sampleUser);

        mockMvc.perform(get("/api/users/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1L))
                .andExpect(jsonPath("$.email").value("alice@marketgrid.com"))
                .andExpect(jsonPath("$.role").value("CUSTOMER"));
    }

    @Test
    void updateUserRole_ReturnsUpdatedUserResponse() throws Exception {
        User updated = User.builder()
                .id(1L)
                .name("Alice")
                .email("alice@marketgrid.com")
                .password("encodedPass")
                .phone("9876543210")
                .role(Role.VENDOR)
                .build();

        when(userService.updateUserRole(1L, Role.VENDOR)).thenReturn(updated);

        mockMvc.perform(put("/api/users/1/role")
                        .param("role", "VENDOR"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1L))
                .andExpect(jsonPath("$.role").value("VENDOR"));
    }
}
