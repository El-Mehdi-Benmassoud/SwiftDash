package com.swiftdash.gateway.config;

import org.springframework.cloud.gateway.filter.ratelimit.RedisRateLimiter;
import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.reactive.EnableWebFluxSecurity;
import org.springframework.security.config.web.server.ServerHttpSecurity;
import org.springframework.security.web.server.SecurityWebFilterChain;

@Configuration
@EnableWebFluxSecurity
public class GatewayConfig {

    @Bean
    public SecurityWebFilterChain securityWebFilterChain(ServerHttpSecurity http) {
        return http
            .csrf(csrf -> csrf.disable())
            .authorizeExchange(exchanges -> exchanges
                .pathMatchers(HttpMethod.OPTIONS).permitAll()
                .pathMatchers("/actuator/health", "/actuator/info", "/.well-known/jwks.json", "/auth/register", "/auth/login").permitAll()
                .pathMatchers("/payments/webhooks/**").permitAll()
                .pathMatchers(HttpMethod.GET, "/restaurants", "/restaurants/**", "/menu", "/menu/**").permitAll()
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
                .filters(f -> f.circuitBreaker(cb -> cb.setName("auth-user-service")))
                .uri("http://auth-user-service:8081"))
            .route("restaurant-menu-service", r -> r.path("/restaurants/**", "/menu/**")
                .filters(f -> f.circuitBreaker(cb -> cb.setName("restaurant-menu-service")))
                .uri("http://restaurant-menu-service:8082"))
            .route("order-service", r -> r.path("/cart/**", "/orders/**")
                .filters(f -> f.circuitBreaker(cb -> cb.setName("order-service")))
                .uri("http://order-service:8083"))
            .route("payment-service", r -> r.path("/payments/**", "/refunds/**", "/promotions/validate")
                .filters(f -> f.circuitBreaker(cb -> cb.setName("payment-service")))
                .uri("http://payment-service:8084"))
            .route("dispatch-location-service", r -> r.path("/dispatch/**")
                .filters(f -> f.circuitBreaker(cb -> cb.setName("dispatch-location-service")))
                .uri("http://dispatch-location-service:8085"))
            .route("notification-service", r -> r.path("/notifications/**")
                .filters(f -> f.circuitBreaker(cb -> cb.setName("notification-service")))
                .uri("http://notification-service:8086"))
            .route("admin-service", r -> r.path("/admin/**")
                .filters(f -> f.circuitBreaker(cb -> cb.setName("admin-service")))
                .uri("http://admin-service:8086"))
            .build();
    }

    @Bean
    public RedisRateLimiter redisRateLimiter() {
        // Constructor: RedisRateLimiter(replenishRate, burstCapacity)
        // burstCapacity must be >= replenishRate
        return new RedisRateLimiter(20, 100);
    }
}