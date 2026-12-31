package com.swiftdash.auth.controller;

import com.swiftdash.auth.dto.AuthRequest;
import com.swiftdash.auth.dto.AuthResponse;
import com.swiftdash.auth.dto.RegisterRequest;
import com.swiftdash.auth.dto.UserDto;
import com.swiftdash.auth.security.JwtService;
import com.swiftdash.auth.service.UserService;
import com.swiftdash.shared.exception.BadRequestException;
import com.swiftdash.shared.exception.ConflictException;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final UserService userService;
    private final JwtService jwtService;

    public AuthController(UserService userService, JwtService jwtService) {
        this.userService = userService;
        this.jwtService = jwtService;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        if (userService.existsByEmail(request.getEmail())) {
            throw new ConflictException("EMAIL_EXISTS", "Email already registered");
        }

        var user = userService.createUser(
            request.getEmail(),
            request.getPassword(),
            request.getFirstName(),
            request.getLastName(),
            request.getPhone(),
            "CUSTOMER" // default role; ADMIN can change later
        );

        String accessToken = jwtService.generateAccessToken(
            user.getId().toString(),
            user.getEmail(),
            user.getRole().name(),
            user.getPermissions()
        );
        String refreshToken = jwtService.generateRefreshToken(user.getId().toString());

        return ResponseEntity.status(HttpStatus.CREATED).body(
            new AuthResponse(accessToken, refreshToken, "Bearer", 900, toUserDto(user))
        );
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody AuthRequest request) {
        var user = userService.authenticate(request.getEmail(), request.getPassword());
        if (user == null) {
            throw new BadRequestException("INVALID_CREDENTIALS", "Invalid email or password");
        }
        if (!user.isActive()) {
            throw new BadRequestException("ACCOUNT_SUSPENDED", "Account is suspended");
        }

        String accessToken = jwtService.generateAccessToken(
            user.getId().toString(),
            user.getEmail(),
            user.getRole().name(),
            user.getPermissions()
        );
        String refreshToken = jwtService.generateRefreshToken(user.getId().toString());

        return ResponseEntity.ok(
            new AuthResponse(accessToken, refreshToken, "Bearer", 900, toUserDto(user))
        );
    }

    @PostMapping("/refresh")
    public ResponseEntity<AuthResponse> refresh(@RequestBody Map<String, String> request) {
        String refreshToken = request.get("refresh_token");
        if (refreshToken == null || refreshToken.isBlank()) {
            throw new BadRequestException("MISSING_REFRESH_TOKEN", "Refresh token is required");
        }

        try {
            // Validate refresh token (simple validation - in production would check against secure store)
            Jwt parsedRefresh = NimbusJwtDecoder.withJwkSetUri("http://localhost:8081/.well-known/jwks.json")
                .build()
                .decode(refreshToken);

            String subject = parsedRefresh.getSubject();
            String type = parsedRefresh.getClaimAsString("type");
            if (!"refresh".equals(type)) {
                throw new BadRequestException("INVALID_TOKEN_TYPE", "Token is not a refresh token");
            }

            var user = userService.findById(java.util.UUID.fromString(subject))
                .orElseThrow(() -> new BadRequestException("USER_NOT_FOUND", "User not found"));

            if (!user.isActive()) {
                throw new BadRequestException("ACCOUNT_SUSPENDED", "Account is suspended");
            }

            // Generate new access token
            String accessToken = jwtService.generateAccessToken(
                user.getId().toString(),
                user.getEmail(),
                user.getRole().name(),
                user.getPermissions()
            );

            // Optionally generate new refresh token (rotation)
            String newRefreshToken = jwtService.generateRefreshToken(user.getId().toString());

            return ResponseEntity.ok(new AuthResponse(accessToken, newRefreshToken, "Bearer", 900, toUserDto(user)));
        } catch (Exception e) {
            throw new BadRequestException("INVALID_REFRESH_TOKEN", "Invalid or expired refresh token");
        }
    }

    @GetMapping("/me")
    public ResponseEntity<UserDto> me(@AuthenticationPrincipal Jwt jwt) {
        String userId = jwt.getSubject();
        var user = userService.findById(java.util.UUID.fromString(userId))
            .orElseThrow(() -> new com.swiftdash.shared.exception.NotFoundException("USER_NOT_FOUND", "User not found"));
        return ResponseEntity.ok(toUserDto(user));
    }

    private UserDto toUserDto(com.swiftdash.auth.entity.User user) {
        return new UserDto(
            user.getId(),
            user.getEmail(),
            user.getFirstName(),
            user.getLastName(),
            user.getPhone(),
            user.getRole().name(),
            user.isActive(),
            user.getCreatedAt(),
            user.getUpdatedAt()
        );
    }
}
