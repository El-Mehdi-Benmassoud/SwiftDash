package com.swiftdash.gateway.config;

import org.springframework.cloud.gateway.filter.ratelimit.RedisRateLimiter;
import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.reactive.EnableWebFluxSecurity;
import org.springframework.security.config.web.server.ServerHttpSecurity;
import org.springframework.security.oauth2.jwt.ReactiveJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusReactiveJwtDecoder;
import org.springframework.security.web.server.SecurityWebFilterChain;

@Configuration
@EnableWebFluxSecurity
public class GatewayConfig {

    @Bean
    public ReactiveJwtDecoder jwtDecoder() {
        return NimbusReactiveJwtDecoder.withJwkSetUri("http://auth-user-service:8081/.well-known/jwks.json").build();
    }

    @Bean
    public SecurityWebFilterChain securityWebFilterChain(ServerHttpSecurity http) {
        return http
            .csrf(csrf -> csrf.disable())
            .authorizeExchange(exchanges -> exchanges
                .pathMatchers(HttpMethod.OPTIONS).permitAll()
                .pathMatchers("/actuator/health", "/actuator/info", "/.well-known/jwks.json", "/auth/register", "/auth/login").permitAll()
                .pathMatchers("/payments/webhooks/**").permitAll()
                .pathMatchers("/actuator/gateway/routes").hasRole("ADMIN")
                .anyExchange().authenticated()
            )
            .oauth2ResourceServer(oauth2 -> oauth2.jwt(jwt -> {}))
            .build();
    }

    @Bean
    public RouteLocator customRouteLocator(RouteLocatorBuilder builder) {
        return builder.routes()
            .route("auth-user-service", r -> r.path("/auth/**")
                .filters(f -> f.tokenRelay().circuitBreaker(cb -> cb.setName("auth-user-service")))
                .uri("lb://auth-user-service"))
            .route("restaurant-menu-service", r -> r.path("/restaurants/**", "/menu/**")
                .filters(f -> f.tokenRelay().circuitBreaker(cb -> cb.setName("restaurant-menu-service")))
                .uri("lb://restaurant-menu-service"))
            .route("order-service", r -> r.path("/cart/**", "/orders/**")
                .filters(f -> f.tokenRelay().circuitBreaker(cb -> cb.setName("order-service")))
                .uri("lb://order-service"))
            .route("payment-service", r -> r.path("/payments/**", "/refunds/**", "/promotions/validate")
                .filters(f -> f.tokenRelay().circuitBreaker(cb -> cb.setName("payment-service")))
                .uri("lb://payment-service"))
            .route("dispatch-location-service", r -> r.path("/dispatch/**")
                .filters(f -> f.tokenRelay().circuitBreaker(cb -> cb.setName("dispatch-location-service")))
                .uri("lb://dispatch-location-service"))
            .route("notification-service", r -> r.path("/notifications/**")
                .filters(f -> f.tokenRelay().circuitBreaker(cb -> cb.setName("notification-service")))
                .uri("lb://notification-service"))
            .route("admin-service", r -> r.path("/admin/**")
                .filters(f -> f.tokenRelay().circuitBreaker(cb -> cb.setName("admin-service")))
                .uri("lb://admin-service"))
            .build();
    }

    @Bean
    public RedisRateLimiter redisRateLimiter() {
        return new RedisRateLimiter(100, 20);
    }
}
