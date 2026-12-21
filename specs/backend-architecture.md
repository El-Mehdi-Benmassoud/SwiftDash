# SwiftDash Backend Architecture

**Version:** 1.0.0-mvp  
**Status:** Frozen contract (Phase 1)  
**Platform:** DoorDash-style food & local delivery platform  
**Panels:** Customer, Merchant, Driver, Admin  
**Roles:** CUSTOMER, MERCHANT, DRIVER, ADMIN  

---

## 1. Service boundaries & responsibilities

| Service | Module path | Database | Responsibilities |
|---------|-------------|----------|------------------|
| discovery-server | `services/discovery-server/` | none (in-memory registry) | Eureka service registry; health heartbeat for all microservices; single source of truth for service instance locations used by Spring Cloud LoadBalancer. |
| api-gateway | `services/api-gateway/` | none | Edge ingress: path-prefix routing to backend services, Spring Security OAuth2 Resource Server JWT validation, Token Relay (forwarding user JWT to downstream), per-role/client rate limiting, Resilience4j circuit breakers, global CORS. |
| auth-user-service | `services/auth-user-service/` | Postgres (auth_user_service) | User registration, login, JWT access+refresh token issuance, token refresh, `/me` profile, role/permission management, account activate/suspend. Publishes `auth-user.service` outbox events. |
| restaurant-menu-service | `services/restaurant-menu-service/` | Postgres (restaurant_menu_service) | Restaurant CRUD, menu categories/items/modifiers CRUD, online/offline toggle, item out-of-stock toggle, availability publication to Kafka (`outbox.restaurant-menu-service`). |
| order-service | `services/order-service/` | Postgres (order_service) | Cart lifecycle, order creation/checkout, Order FSM enforcement, valid-transition validation, cancellation/refund rules, outbox event publishing, Saga orchestration (commands/replies), payment reservation coordination. |
| payment-service | `services/payment-service/` | Postgres (payment_service) | Payment intent/capture, refunds, payment webhooks from providers, payment state machine, emits `payments.events`. |
| dispatch-location-service | `services/dispatch-location-service/` | Postgres (dispatch_service) + Redis (Geo index + hot tracking) | Driver online/offline, live GPS location stream to Kafka (`driver.location`), Redis Geo nearest-driver matching, delivery offer lifecycle (offer/accept/expire), driver location tracking stream for consumers. |
| notification-service | `services/notification-service/` | Postgres (notification_service) | Notification creation/CRUD, user preferences, consumption of `notifications.dispatch` topic, email/push/in-app delivery (MVP: in-app + email stub). |
| admin-service | `services/admin-service/` | Postgres (admin_service) | Zone management, promotions, user/driver/merchant moderation (suspend/activate, role changes), throttling/rate-limit tuning, live-ops dashboard; composes cross-service data via RestClient + Token Relay through the gateway (no direct SQL to other service DBs). |

Database-per-service: each service owns a dedicated PostgreSQL schema/database; cross-service reads happen only via synchronous RestClient calls through the gateway (Token Relay) or via Kafka events — never direct SQL access to another service's database.

## 2. Eureka topology

- discovery-server runs as a single Eureka server (one instance for MVP; multi-zone peer replication is a Phase-2 concern).
- Every other microservice is a Eureka client (`spring-cloud-starter-netflix-eureka-client`) registering on startup, sending heartbeats every 30s, with lease expiration 90s.
- Services resolve downstream instance locations via Spring Cloud LoadBalancer (`RestClient` with `LoadBalancerExchangeFilterFunction`); direct IP/hostname calls are forbidden.
- The api-gateway discovers service instances via Eureka and routes with `lb://` URIs.
- Health: Eureka status page `/actuator/health`; instance metadata includes `management.port`, `service.version`, `zone`.

## 3. Spring Cloud Gateway routes

All routes sit behind `https://api.swiftdash.local` (local: `http://localhost:8080`). Gateway listens on port 8080. Every route enforces JWT validation (OAuth2 Resource Server) except explicitly public paths, applies Token Relay (forwards the incoming `Authorization: Bearer <jwt>` header downstream), rate limiting (Redis-backed `RequestRateLimiter`), and Resilience4j circuit breakers.

| Route path prefix | Service | Auth | Rate limit key | Notes |
|-------------------|---------|------|----------------|-------|
| `/eureka/**` | discovery-server | ADMIN (internal) | ip | Registry/health only; not exposed to mobile clients. |
| `/auth/**` | auth-user-service | Public (register/login/refresh); JWT for /me, /roles | ip + user_id | Register/login are anonymous. |
| `/restaurants/**` | restaurant-menu-service | JWT (role-scoped) | user_id | Public read for discovery; writes MERCHANT/ADMIN. |
| `/menu/**` | restaurant-menu-service | JWT | user_id | Categories/items/modifiers. |
| `/orders/**` | order-service | JWT (role-scoped) | user_id | Cart, checkout, FSM transitions. |
| `/payments/**` | payment-service | JWT | user_id | Payments, refunds, webhooks (provider webhook path is public, signature-verified). |
| `/dispatch/**` | dispatch-location-service | JWT (DRIVER for location publish) | user_id / driver_id | Location updates, nearby drivers, tracking stream. |
| `/notifications/**` | notification-service | JWT | user_id | Notifications, preferences. |
| `/admin/**` | admin-service | JWT (ADMIN only) | user_id | Zones, promotions, moderation, throttling, live-ops dashboard. |
| `/actuator/health` | api-gateway | Public | ip | Gateway liveness. |

**Token Relay:** Gateway extracts the `Authorization` header from the client request and forwards it unchanged to the downstream service via `GatewayFilter` `TokenRelayGatewayFilterFactory` (Spring Cloud Gateway). Downstream services validate the JWT themselves (OAuth2 Resource Server) and enforce RBAC.

**Rate limiting:** `spring-cloud-starter-gateway` `RequestRateLimiter` backed by Redis; default 100 req/min per `user_id` (authenticated) or `ip` (anonymous), tunable per route and role via ADMIN throttling config. Burst handled by Redis Lua token bucket.

**Resilience4j:** Circuit breaker per downstream service on the gateway; open circuit returns 503 with a static fallback response. Retry (3 attempts, exponential backoff) on idempotent GETs only.

## 4. Spring Security JWT / RBAC matrix

All services are OAuth2 Resource Servers validating JWTs signed by auth-user-service (JWKS endpoint `/.well-known/jwks.json`, issuer `https://auth.swiftdash.local`). JWT claims: `sub` (user UUID), `email`, `role` (one of CUSTOMER/MERCHANT/DRIVER/ADMIN), `permissions` (string array), `iat`, `exp`, `jti`.

RBAC matrix (endpoint → allowed roles):

| Endpoint pattern | CUSTOMER | MERCHANT | DRIVER | ADMIN |
|------------------|----------|----------|--------|-------|
| POST /auth/register | ✅ | ❌ | ❌ | ❌ |
| POST /auth/login | ✅ | ✅ | ✅ | ✅ |
| POST /auth/refresh | ✅ | ✅ | ✅ | ✅ |
| GET /auth/me | ✅ | ✅ | ✅ | ✅ |
| GET/PATCH /auth/roles | ❌ | ❌ | ❌ | ✅ |
| GET /restaurants, GET /restaurants/{id} | ✅ | ✅ | ✅ | ✅ |
| POST /restaurants | ❌ | ✅ | ❌ | ✅ |
| PATCH/DELETE /restaurants/{id} | ❌ | owner only | ❌ | ✅ |
| GET /menu/** | ✅ | ✅ | ✅ | ✅ |
| POST/PATCH/DELETE /menu/** | ❌ | owner's restaurant | ❌ | ✅ |
| POST /menu/availability | ❌ | owner's restaurant | ❌ | ✅ |
| GET /cart, POST /cart/checkout | ✅ | ❌ | ❌ | ❌ |
| GET /orders, GET /orders/{id} | own only | own restaurant's | own dispatches | ✅ |
| POST /orders/{id}/cancel | own only | own restaurant's | ❌ | ✅ |
| POST /orders/{id}/fsm-transition | ❌ | own restaurant's (preparing→ready etc.) | own dispatch (picked_up→out_for_delivery etc.) | ✅ |
| POST /payments, POST /payments/{id}/refund | own only | ❌ | ❌ | ✅ (approve) |
| POST /payments/webhooks | public (signature) | ❌ | ❌ | ❌ |
| POST /dispatch/location | ❌ | ❌ | ✅ (own driver_id) | ❌ |
| GET /dispatch/nearby | ✅ | ✅ | ✅ | ✅ |
| GET /dispatch/tracking/{orderId} | own order | own restaurant's order | own dispatch | ✅ |
| GET /notifications, PATCH /notifications/{id}/read | own only | ❌ | ❌ | ✅ |
| GET/PATCH /notifications/preferences | own only | ❌ | ❌ | ✅ |
| GET /actuator/health | ❌ | ❌ | ❌ | ✅ |
| GET/PATCH /admin/zones, GET/PATCH/DELETE /admin/promotions | ❌ | ❌ | ❌ | ✅ |
| PATCH /admin/users/{id}, /admin/drivers/{id}, /admin/merchants/{id} | ❌ | ❌ | ❌ | ✅ |
| PATCH /admin/throttling | ❌ | ❌ | ❌ | ✅ |
| GET /admin/live-ops | ❌ | ❌ | ❌ | ✅ |

Denied requests return 403; unauthenticated requests to protected endpoints return 401.

## 5. Order FSM states & valid transitions

States: `created`, `confirmed`, `preparing`, `ready_for_pickup`, `picked_up`, `out_for_delivery`, `delivered`, `completed`, `cancelled`, `payment_failed`.  
Initial state: `created`. Terminal states: `completed`, `cancelled`, `payment_failed`.

Valid transitions (any other transition → HTTP 409):

| From → To | Trigger | Actor |
|-----------|---------|-------|
| created → confirmed | payment confirmed + restaurant confirms | system / restaurant |
| created → cancelled | customer cancels before confirmation | customer |
| created → payment_failed | payment declined | payment-service |
| confirmed → preparing | restaurant starts prep | merchant |
| confirmed → cancelled | cancel (refund if paid) | customer / merchant |
| preparing → ready_for_pickup | order ready | merchant |
| preparing → cancelled | cancel (refund if paid) | customer / merchant |
| ready_for_pickup → picked_up | driver picks up | driver |
| ready_for_pickup → cancelled | merchant/driver cancel | merchant |
| picked_up → out_for_delivery | driver departs | driver |
| out_for_delivery → delivered | delivery complete (PIN/POD) | driver |
| delivered → completed | auto-complete after TTL | system |

Cancellation allowed in `created`, `confirmed`, `preparing`. Refund rule: full refund if `payment_status == paid`; partial/none after `preparing` per merchant policy (see `saga_compensation` in `specs/01-domain-requirements.json`).

Invalid FSM transitions (e.g. `delivered → preparing`, `cancelled → confirmed`) are rejected with 409 and a `transition_invalid` error code.

## 6. Saga & compensation (order placement)

Order placement Saga orchestrated by order-service over `saga.commands` / `saga.replies` (partition key = saga_id):

1. `reserve_payment` (payment-service) → compensation: `refund_payment`
2. `assign_driver` (dispatch-location-service) → compensation: `release_driver`
3. `confirm_order` (order-service) → compensation: `cancel_order`

Compensation is triggered on any step failure or timeout; compensating actions are published as inverse commands on `saga.commands` and are idempotent (deduped by `event_id` + `saga_id`).

## 7. Redis Geo dispatch algorithm

- Driver publishes location to Kafka `driver.location` (partition key `driver_id`) on location change (max 1 Hz) and on online/offline toggle.
- dispatch-location-service writes each driver's position to Redis GEO index key `driver:location:<driver_id>` (lon/lat) with TTL `driver_location_ttl_seconds` (30s) and stores hot tracking state with TTL `hot_tracking_ttl_seconds` (300s).
- On order creation (order-service dispatches via `dispatch.events`), dispatch-location-service runs `GEORADIUS`/`GEOSEARCH` on the order's restaurant coordinates within the coverage zone radius, filtering to online drivers only, scoring by `distance + wait_time + driver_rating`, and selects the nearest available driver.
- Offer published with `offer_ttl_seconds` (60s). If the driver rejects or the offer expires, the next nearest driver is offered (max 1 concurrent offer per driver).
- Driver goes offline mid-trip → order reassigned to next nearest driver; customer notified via `notifications.dispatch`.
- GPS drift / lost connectivity → last-known location retained in Redis with TTL; tracking shows a `stale` indicator.

## 8. AWS Terraform modules (`infra/terraform/`)

Modules (each under `infra/terraform/modules/<name>`, with examples under `infra/terraform/envs/<stage>`):

| Module | Resources | Purpose |
|--------|-----------|---------|
| vpc | VPC, public/private subnets (3 AZs), IGW, NAT GWs, route tables, security groups | Cluster networking; services in private subnets. |
| eks | EKS cluster (managed node groups), IAM OIDC, k8s add-ons | Compute for Spring Boot microservices (Fargate profile as alternative; ECS module is the MVP target per CLAUDE.md — see note). |
| ecs | ECS cluster, Fargate task definitions/services per microservice, service discovery (Cloud Map) | Primary MVP compute (per CLAUDE.md `infra/` layout references ECS Fargate/EKS). |
| alb | ALB, target groups, listeners (80→443 redirect, 443 TLS via ACM), WAF | Edge load balancing in front of api-gateway. |
| msk | MSK cluster (Kubernetes or self-managed), topics, client security groups | Managed Kafka for events, outbox, GPS stream. |
| rds | RDS Aurora PostgreSQL (Serverless v2), one database per service, parameter groups | Database-per-service persistence. |
| elasticache | ElastiCache Redis (cluster mode enabled) | Gateway rate limiting + dispatch Geo index + hot tracking state. |
| s3-cloudfront | S3 buckets (images, POD photos), CloudFront distribution, OAC | Static media & proof-of-delivery photo storage (Phase 2). |
| secrets-manager | Secrets for DB passwords, JWT signing keys, API keys, provider webhook secrets | Secret storage; services inject via Secrets Manager / env. |
| iam | IAM roles/policies for ECS tasks, MSK access, RDS access, S3 access | Least-privilege service roles. |

> Note: CLAUDE.md lists `infra/terraform/` as AWS modules (VPC, ECS Fargate/EKS, ALB, MSK, RDS, ElastiCache, S3+CloudFront, Secrets Manager, IAM). The architecture above includes both ECS and EKS modules; ECS/Fargate is the default MVP target.

## 9. Observability

- Micrometer metrics + OpenTelemetry tracing on every service; traces propagated via `traceparent` header across gateway → downstream (RestClient) and Kafka message headers.
- `/actuator/health` and `/actuator/metrics` on every service.
- Centralized log correlation by `trace_id` and `saga_id`.

## 10. Forbidden libraries

Ribbon, Hystrix, Zuul, Spring Cloud Sleuth, RestTemplate are strictly forbidden. Synchronous inter-service calls use `RestClient` (with Spring Cloud LoadBalancer `LoadBalancerExchangeFilterFunction`) or `@HttpExchange`; async uses Spring Kafka.
