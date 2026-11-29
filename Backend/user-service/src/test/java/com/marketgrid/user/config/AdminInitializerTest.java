package com.marketgrid.user.config;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.marketgrid.user.entity.Role;
import com.marketgrid.user.entity.User;
import com.marketgrid.user.repository.UserRepository;

@ExtendWith(MockitoExtension.class)
class AdminInitializerTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    private AdminInitializer adminInitializer;

    @BeforeEach
    void setUp() {
        adminInitializer = new AdminInitializer(
                userRepository,
                passwordEncoder,
                "MarketGrid Admin",
                "admin@marketgrid.com",
                "Admin@123",
                "9000000000"
        );
    }

    @Test
    void run_WhenAdminMissing_CreatesAdminWithEncodedPassword() {
        when(userRepository.existsByEmail("admin@marketgrid.com")).thenReturn(false);
        when(passwordEncoder.encode("Admin@123")).thenReturn("encodedAdminPass");

        adminInitializer.run();

        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(captor.capture());
        User saved = captor.getValue();
        assertThat(saved.getName()).isEqualTo("MarketGrid Admin");
        assertThat(saved.getEmail()).isEqualTo("admin@marketgrid.com");
        assertThat(saved.getPassword()).isEqualTo("encodedAdminPass");
        assertThat(saved.getPhone()).isEqualTo("9000000000");
        assertThat(saved.getRole()).isEqualTo(Role.ADMIN);
    }

    @Test
    void run_WhenAdminExists_DoesNotCreateDuplicate() {
        when(userRepository.existsByEmail("admin@marketgrid.com")).thenReturn(true);

        adminInitializer.run();

        verify(passwordEncoder, never()).encode(any());
        verify(userRepository, never()).save(any());
    }
}
