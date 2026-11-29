package com.marketgrid.user.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.marketgrid.user.entity.Role;
import com.marketgrid.user.entity.User;
import com.marketgrid.user.repository.UserRepository;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private UserService userService;

    private User sampleUser;

    @BeforeEach
    void setUp() {
        sampleUser = User.builder()
                .id(1L)
                .name("Alice")
                .email("alice@marketgrid.com")
                .password("plainPassword")
                .phone("9876543210")
                .role(Role.CUSTOMER)
                .build();
    }

    @Test
    void registerUser_Success_EncodesPasswordAndForcesCustomerRole() {
        User input = User.builder()
                .name("Alice")
                .email("alice@marketgrid.com")
                .password("plainPassword")
                .phone("9876543210")
                .role(Role.ADMIN)
                .build();

        when(userRepository.existsByEmail("alice@marketgrid.com")).thenReturn(false);
        when(passwordEncoder.encode("plainPassword")).thenReturn("encodedPassword");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        User saved = userService.registerUser(input);

        assertThat(saved.getRole()).isEqualTo(Role.CUSTOMER);
        assertThat(saved.getPassword()).isEqualTo("encodedPassword");
        assertThat(saved.getEmail()).isEqualTo("alice@marketgrid.com");
        verify(passwordEncoder).encode("plainPassword");
        verify(userRepository).save(input);
    }

    @Test
    void registerUser_DuplicateEmail_ThrowsException() {
        when(userRepository.existsByEmail("alice@marketgrid.com")).thenReturn(true);

        assertThatThrownBy(() -> userService.registerUser(sampleUser))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Email already registered");

        verify(passwordEncoder, never()).encode(any());
        verify(userRepository, never()).save(any());
    }

    @Test
    void getAllUsers_ReturnsAllUsers() {
        User secondUser = User.builder()
                .id(2L)
                .name("Bob")
                .email("bob@marketgrid.com")
                .password("secret")
                .role(Role.VENDOR)
                .build();

        when(userRepository.findAll()).thenReturn(List.of(sampleUser, secondUser));

        List<User> result = userService.getAllUsers();

        assertThat(result).hasSize(2);
        assertThat(result).extracting(User::getEmail)
                .containsExactly("alice@marketgrid.com", "bob@marketgrid.com");
    }

    @Test
    void getUserById_Found_ReturnsUser() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(sampleUser));

        User result = userService.getUserById(1L);

        assertThat(result.getId()).isEqualTo(1L);
        assertThat(result.getEmail()).isEqualTo("alice@marketgrid.com");
    }

    @Test
    void getUserById_NotFound_ThrowsException() {
        when(userRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> userService.getUserById(99L))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("User not found");
    }

    @Test
    void getUserByEmail_Found_ReturnsUser() {
        when(userRepository.findByEmail("alice@marketgrid.com")).thenReturn(Optional.of(sampleUser));

        User result = userService.getUserByEmail("alice@marketgrid.com");

        assertThat(result.getName()).isEqualTo("Alice");
        assertThat(result.getRole()).isEqualTo(Role.CUSTOMER);
    }

    @Test
    void getUserByEmail_NotFound_ThrowsException() {
        when(userRepository.findByEmail("missing@marketgrid.com")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> userService.getUserByEmail("missing@marketgrid.com"))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("User not found");
    }

    @Test
    void updateUserRole_Success_UpdatesAndSavesRole() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(sampleUser));
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        User updated = userService.updateUserRole(1L, Role.VENDOR);

        assertThat(updated.getRole()).isEqualTo(Role.VENDOR);
        verify(userRepository).save(sampleUser);
    }

    @Test
    void updateUserRole_UserNotFound_ThrowsException() {
        when(userRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> userService.updateUserRole(99L, Role.VENDOR))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("User not found");

        verify(userRepository, never()).save(any());
    }
}
