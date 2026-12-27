package com.swiftdash.auth;

import com.swiftdash.auth.dto.AuthRequest;
import com.swiftdash.auth.dto.RegisterRequest;
import com.swiftdash.auth.dto.AuthResponse;
import com.swiftdash.auth.dto.UserDto;
import org.junit.jupiter.api.Test;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class AuthUserServiceApplicationTests {

    @Test
    void authRequestHoldsCredentials() {
        AuthRequest req = new AuthRequest();
        req.setEmail("user@example.com");
        req.setPassword("secret123");

        assertThat(req.getEmail()).isEqualTo("user@example.com");
        assertThat(req.getPassword()).isEqualTo("secret123");
    }

    @Test
    void registerRequestHoldsAllFields() {
        RegisterRequest req = new RegisterRequest();
        req.setEmail("new@example.com");
        req.setPassword("password");
        req.setFirstName("Jane");
        req.setLastName("Doe");
        req.setPhone("555-0199");
        req.setRole("CUSTOMER");

        assertThat(req.getEmail()).isEqualTo("new@example.com");
        assertThat(req.getFirstName()).isEqualTo("Jane");
        assertThat(req.getRole()).isEqualTo("CUSTOMER");
    }

    @Test
    void authResponseCarriesTokenAndRole() {
        UserDto user = new UserDto();
        user.setId(UUID.randomUUID());
        user.setEmail("merchant@example.com");
        user.setRole("MERCHANT");
        user.setPhone("555-0100");
        user.setActive(true);

        AuthResponse resp = new AuthResponse();
        resp.setAccessToken("access-token-123");
        resp.setRefreshToken("refresh-token-456");
        resp.setTokenType("Bearer");
        resp.setExpiresIn(3600);
        resp.setUser(user);

        assertThat(resp.getAccessToken()).isEqualTo("access-token-123");
        assertThat(resp.getRefreshToken()).isEqualTo("refresh-token-456");
        assertThat(resp.getUser().getRole()).isEqualTo("MERCHANT");
    }

    @Test
    void userDtoExposesRoleAndActiveState() {
        UserDto dto = new UserDto();
        dto.setId(UUID.randomUUID());
        dto.setEmail("user@example.com");
        dto.setRole("DRIVER");
        dto.setPhone("555-0100");
        dto.setActive(true);

        assertThat(dto.getEmail()).isEqualTo("user@example.com");
        assertThat(dto.getRole()).isEqualTo("DRIVER");
        assertThat(dto.isActive()).isTrue();
    }

    @Test
    void userRoleValuesCoverAllPanels() {
        assertThat(com.swiftdash.auth.entity.User.Role.values())
            .containsExactly(
                com.swiftdash.auth.entity.User.Role.CUSTOMER,
                com.swiftdash.auth.entity.User.Role.MERCHANT,
                com.swiftdash.auth.entity.User.Role.DRIVER,
                com.swiftdash.auth.entity.User.Role.ADMIN
            );
    }
}
