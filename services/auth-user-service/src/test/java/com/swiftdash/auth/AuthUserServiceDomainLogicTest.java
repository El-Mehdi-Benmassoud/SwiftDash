package com.swiftdash.auth;

import com.swiftdash.auth.entity.User;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class AuthUserServiceDomainLogicTest {

    @Test
    void adminRoleGrantsFullPermissions() {
        User user = new User();
        user.setId(UUID.randomUUID());
        user.setEmail("admin@example.com");
        user.setRole(User.Role.ADMIN);

        String perms = user.getPermissions();
        assertThat(perms).contains("users:read", "users:write", "users:delete", "orders:read", "orders:write",
                "orders:cancel", "promotions:write", "throttling:write");
    }

    @Test
    void merchantRoleGrantsRestaurantAndMenuPermissions() {
        User user = new User();
        user.setRole(User.Role.MERCHANT);

        String perms = user.getPermissions();
        assertThat(perms).contains("restaurants:read", "restaurants:write", "menu:read", "menu:write",
                "orders:read", "orders:update");
        assertThat(perms).doesNotContain("users:delete");
    }

    @Test
    void driverRoleGrantsDispatchAndLocationPermissions() {
        User user = new User();
        user.setRole(User.Role.DRIVER);

        String perms = user.getPermissions();
        assertThat(perms).contains("dispatch:read", "dispatch:write", "location:write");
    }

    @Test
    void customerRoleGrantsCartAndProfilePermissions() {
        User user = new User();
        user.setRole(User.Role.CUSTOMER);

        String perms = user.getPermissions();
        assertThat(perms).contains("orders:read", "orders:write", "cart:read", "cart:write", "profile:read");
        assertThat(perms).doesNotContain("restaurants:write");
    }

    @Test
    void userDetailsMethodsReflectActiveState() {
        User user = new User();
        user.setEmail("user@example.com");
        user.setPasswordHash("hash");
        user.setFirstName("John");
        user.setLastName("Doe");
        user.setPhone("555-0100");
        user.setRole(User.Role.CUSTOMER);
        user.setActive(true);

        assertThat(user.getUsername()).isEqualTo("user@example.com");
        assertThat(user.getPassword()).isEqualTo("hash");
        assertThat(user.isEnabled()).isTrue();
        assertThat(user.isAccountNonLocked()).isTrue();
        assertThat(user.isAccountNonExpired()).isTrue();
        assertThat(user.isCredentialsNonExpired()).isTrue();
        assertThat(user.getAuthorities())
            .extracting(org.springframework.security.core.GrantedAuthority::getAuthority)
            .containsExactly("ROLE_CUSTOMER");
    }

    @Test
    void inactiveUserIsNotEnabledNorAccountNonLocked() {
        User user = new User();
        user.setActive(false);

        assertThat(user.isEnabled()).isFalse();
        assertThat(user.isAccountNonLocked()).isFalse();
    }
}
