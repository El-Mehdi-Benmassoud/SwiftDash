# SwiftDash Feature Blueprint

**Platform:** SwiftDash — DoorDash-style food & local delivery platform  
**Version:** 1.0.0-MVP  
**Status:** MVP scope defined  
**Panels:** Customer, Merchant, Driver, Admin

## 1. Executive Summary

SwiftDash is a four-panel marketplace marketplace platform:

- **Customer**: discover restaurants, browse menus, build cart, checkout, pay, track order live, rate, reorder, cancel
- **Merchant**: manage restaurant, menu availability, accept/reject/prepare orders, dispatch handoff to driver, out-of-stock sync
- **Driver**: accept/reject offers, navigate to merchant/customer, mark picked-up/delivered, proof of delivery (PIN or photo), earnings
- **Admin**: live-ops dashboard, zones, promotions, user/driver/merchant moderation, throttling, heat maps

Shared cross-cutting concerns: ETAs, out-of-stock sync, throttling/rate limiting, substitutions, PIN verification, proof of delivery, heat maps, order batching, real-time GPS location stream, cancellation handling, fraud detection basics.

## 2. Backend Services (8 microservices + shared)

| Service | Responsibility | Database | Events Produced | Events Consumed |
|---------|---------------|----------|-----------------|-----------------|
| discovery-server | Eureka service discovery | discovery_server | - | - |
| api-gateway | Edge routing, Token Relay, JWT, rate limiting | - | - | - |
| auth-user-service | Register/login/refresh/me/roles, JWT issuance | auth_user_service | outbox.auth-user-service | - |
| restaurant-menu-service | Restaurants, menu items, categories, availability | restaurant_menu_service | outbox.restaurant-menu-service | - |
| order-service | Order FSM, cart/checkout, Saga orchestration | order_service | outbox.order-service, saga.commands/saga.replies | payments.events, dispatch.events |
| payment-service | Payments, refunds, provider webhooks | payment_service | payments.events | saga.commands |
| dispatch-location-service | Driver location, Redis Geo matching, offers, tracking | - | driver.location | orders.events |
| notification-service | Notifications, preferences | notification_service | - | notifications.dispatch |
| admin-service | Zone CRUD, promotion CRUD, moderation, throttling | admin_service | - | - |

## 3. Frontend Panels (12 screens)

| Panel | Screen | Route | Waves |
|-------|--------|-------|-------|
| Shared | Login | (auth)/login | W1-04 |
| Shared | Register | (auth)/register | W1-04 |
| Customer | Restaurant Discovery | (customer)/discovery | W2-01 |
| Customer | Restaurant Detail + Menu | (customer)/restaurants | W2-02 |
| Customer | Cart | (customer)/cart | W2-03 |
| Customer | Checkout | (customer)/checkout | W2-04 |
| Customer | Order History | (customer)/orders | W2-05 |
| Customer | Live Tracking | (customer)/tracking | W3-01 |
| Customer | Ratings & Reviews | (customer)/rate | W3-08 |
| Merchant | Dashboard | (merchant)/dashboard | W2-06 |
| Merchant | Menu Management | (merchant)/menu | W2-07 |
| Merchant | Order Inbox | (merchant)/orders | W2-08 |
| Driver | Dashboard | (driver)/dashboard | W3-02 |
| Driver | Offers | (driver)/offers | W3-03 |
| Driver | Navigation + GPS | (driver)/dispatch/navigation | W3-04 |
| Driver | Handoff Events | (driver)/dispatch/handoff | W3-05 |
| Driver | Proof of Delivery | (driver)/pod | W3-06 |
| Driver | Earnings | (driver)/earnings | W3-07 |
| Admin | Live-ops Dashboard | (admin)/dashboard | W4-01 |
| Admin | Zone Management | (admin)/zones | W4-02 |
| Admin | Promotions | (admin)/promotions | W4-03 |
| Admin | Moderation | (admin)/moderation | W4-04 |
| Admin | Throttling | (admin)/throttling | W4-05 |

## 4. Wave Schedule

| Wave | Name | Backend Tasks | Frontend Tasks | Infra Tasks |
|------|------|---------------|----------------|-------------|
| 0 | Foundation | T001-T005 | W0-01 to W0-04 | - |
| 1 | Core Services & App Shell | T006-T007 | W1-01 to W1-05 | - |
| 2 | Order & Payment | T008-T009 | W2-01 to W2-08 | - |
| 3 | Real-Time Logistics | T010-T011 | W3-01 to W3-08 | - |
| 4 | Ops, Hardening & AWS | T012-T014 | W4-01 to W4-05 | I001-I003 |

## 5. Phase-0 Gate (per task)

Before any task is considered MERGED:
- [ ] `permitAll()` authentication bypass removed (RBAC enforced)
- [ ] Docker/Eureka boot verified (service registration + health)
- [ ] MockMvc/Testcontainers tests pass (or compile verified if Docker unavailable)
- [ ] Jest open handles resolved (no hanging test processes)
- [ ] Frozen design tokens used (zero raw hex/spacing/font values in production)

## 6. Contracts (FROZEN)

- `contracts/openapi/*.yaml` — 9 OpenAPI 3.1 specs (authoritative, never modified by generators)
- `contracts/asyncapi/kafka-events.yaml` — Kafka topics, partition keys, schemas, consumer groups, DLQ policy
- `contracts/frontend-api-needs.json` — Frontend API needs (screen endpoints, WebSocket events, payload shapes)

## 7. Forbidden Libraries

Ribbon, Hystrix, Zuul, Spring Cloud Sleuth, RestTemplate — zero tolerance, build fails on match.

## 8. Evaluation Gates

- Each task has `.agent-state/evals/<task-id>.json` with `verdict: "PASS" | "FAIL"`
- Max 3 evaluator retries per task; 3rd FAIL → BLOCKED + `.agent-state/BLOCKERS.md`
- Wave gate: integration-evaluator PASS required before next wave fans out
- Integration evaluator: cross-service builds, Docker Compose boot/healthchecks, Eureka/Gateway/Kafka/Redis flows, Postgres state, Terraform fmt/validate, end-to-end UI flows
