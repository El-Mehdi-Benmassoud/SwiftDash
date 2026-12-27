package com.swiftdash.auth.service;

import com.swiftdash.auth.entity.User;
import com.swiftdash.auth.repository.UserRepository;
import com.swiftdash.shared.exception.BadRequestException;
import com.swiftdash.shared.exception.ConflictException;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.util.UUID;

@Service
@Configuration
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Transactional(readOnly = true)
    public Optional<User> findById(java.util.UUID id) {
        return userRepository.findById(id);
    }

    @Transactional(readOnly = true)
    public Optional<User> findByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    @Transactional(readOnly = true)
    public boolean existsByEmail(String email) {
        return userRepository.existsByEmail(email);
    }

    @Transactional
    public User authenticate(String email, String rawPassword) {
        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isEmpty()) {
            return null;
        }
        User user = userOpt.get();
        if (!passwordEncoder.matches(rawPassword, user.getPasswordHash())) {
            return null;
        }
        return user;
    }

    @Transactional
    public User createUser(String email, String rawPassword, String firstName, String lastName, String phone, String roleStr) {
        if (userRepository.existsByEmail(email)) {
            throw new ConflictException("EMAIL_EXISTS", "Email already registered");
        }

        User.Role role;
        try {
            role = User.Role.valueOf(roleStr.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("INVALID_ROLE", "Invalid role: " + roleStr);
        }

        User user = User.builder()
            .email(email)
            .passwordHash(passwordEncoder.encode(rawPassword))
            .firstName(firstName)
            .lastName(lastName)
            .phone(phone)
            .role(role)
            .active(true)
            .build();

        return userRepository.save(user);
    }

    @Transactional
    public User updateUserRole(UUID userId, User.Role newRole) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new com.swiftdash.shared.exception.NotFoundException("USER_NOT_FOUND", "User not found"));
        user.setRole(newRole);
        return userRepository.save(user);
    }

    @Transactional
    public User suspendUser(UUID userId, boolean active) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new com.swiftdash.shared.exception.NotFoundException("USER_NOT_FOUND", "User not found"));
        user.setActive(active);
        return userRepository.save(user);
    }
}
