package com.marketgrid.user.security;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;

import com.marketgrid.user.entity.Role;
import com.marketgrid.user.entity.User;
import com.marketgrid.user.repository.UserRepository;

@ExtendWith(MockitoExtension.class)
class CustomUserDetailsServiceTest {

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private CustomUserDetailsService customUserDetailsService;

    @Test
    void loadUserByUsername_Found_ReturnsUserDetailsWithRole() {
        User user = User.builder()
                .id(1L)
                .name("Alice")
                .email("alice@marketgrid.com")
                .password("encodedPass")
                .role(Role.VENDOR)
                .build();

        when(userRepository.findByEmail("alice@marketgrid.com")).thenReturn(Optional.of(user));

        UserDetails details = customUserDetailsService.loadUserByUsername("alice@marketgrid.com");

        assertThat(details.getUsername()).isEqualTo("alice@marketgrid.com");
        assertThat(details.getPassword()).isEqualTo("encodedPass");
        assertThat(details.getAuthorities())
                .extracting(a -> a.getAuthority())
                .containsExactly("ROLE_VENDOR");
    }

    @Test
    void loadUserByUsername_NotFound_ThrowsUsernameNotFoundException() {
        when(userRepository.findByEmail("missing@marketgrid.com")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> customUserDetailsService.loadUserByUsername("missing@marketgrid.com"))
                .isInstanceOf(UsernameNotFoundException.class)
                .hasMessage("User not found");
    }
}
