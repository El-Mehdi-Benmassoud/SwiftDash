# SwiftDash Feature Research (Phase 0)

Platform: DoorDash-style food & local delivery platform ("SwiftDash")
Panels: Customer, Merchant, Driver, Admin
Status: MVP scope defined (Phase-2 items flagged separately)

## Sources consulted
- https://developer.doordash.com/ — DoorDash Drive / marketplace API surface (orders, deliveries, webhooks)
- https://www.uber.com/developers/ — Uber Eats API (orders, deliveries, order status webhooks)
- Grubhub driver logistics (batching / order pooling / real-time GPS matching)
- https://deliveroo.co.uk/ and https://glovoapp.com/ — public product pages (order tracking, driver PIN / photo POD, admin dashboards)

> Note: These are general platform references describing public feature sets. They are not an implementation contract; the authoritative contracts live in `contracts/openapi/*.yaml` and `contracts/asyncapi/kafka-events.yaml` (produced in Phase 1).

---

## 1. Executive summary

SwiftDash is a four-panel marketplace:
- **Customer**: discover restaurants, browse menus, build cart, checkout, pay, track order live, rate, reorder, cancel.
- **Merchant**: manage restaurant, menu availability, accept/reject/prepare orders, dispatch handoff to driver, out-of-stock sync.
- **Driver**: accept/reject offers, navigate to merchant/customer, mark picked-up/delivered, proof of delivery (PIN or photo), earnings.
- **Admin**: live-ops dashboard, zones, promotions, user/driver/merchant moderation, throttling, heat maps.

Shared cross-cutting concerns: ETAs, out-of-stock sync, throttling/rate limiting, substitutions, PIN verification, proof of delivery, heat maps, order batching, real-time GPS location stream, cancellation handling.

---

## 2. Per-panel feature inventories

### Customer
| Feature | Description | MVP | Phase 2 |
|---|---|---|---|
| Restaurant discovery | Search/browse restaurants, filters, ratings, delivery fee/ETA | ✅ | |
| Menu browsing | Categories, items, modifiers, options, prices, descriptions | ✅ | |
| Cart | Add/remove/update qty, modifiers, price roll-up, persist across sessions | ✅ | |
| Checkout | Delivery address, payment method, tip, promo code, order total | ✅ | |
| Payment | Card/digital wallet via payment-service, saved methods, receipt | ✅ | |
| Order tracking | Live status (FSM) + driver location stream (WebSocket/SSE) | ✅ | |
| ETA | Dynamic ETA updated on dispatch/driver events | ✅ | |
| Ratings & reviews | Rate order & driver after delivery | ✅ | |
| Reorder | Reorder from order history | | ✅ |
| Substitutions | Choose/accept substitute item when out of stock | | ✅ |
| Order scheduling | Schedule for future time | | ✅ |
| Loyalty / credits | Wallet credits, loyalty points | | ✅ |

### Merchant (restaurant)
| Feature | Description | MVP | Phase 2 |
|---|---|---|---|
| Restaurant profile | Name, cuisine, hours, delivery zone, coverage radius | ✅ | |
| Menu management | CRUD categories/items/modifiers, prices, descriptions, images | ✅ | |
| Availability toggle | Online/offline, pause orders, mark item out of stock | ✅ | |
| Order inbox | New orders, accept/reject with reason, prep time confirmation | ✅ | |
| Order status | Mark preparing → ready for pickup → handed to driver | ✅ | |
| Out-of-stock sync | Push item unavailability to customer cart/menu in real time | ✅ | |
| Order history & analytics | Daily/weekly sales, top items | | ✅ |

### Driver
| Feature | Description | MVP | Phase 2 |
|---|---|---|---|
| Online/offline toggle | Set availability for dispatch | ✅ | |
| Offer screen | Accept/reject delivery offer with payout + ETA | ✅ | |
| Navigation | Route to merchant pickup, then to customer dropoff | ✅ | |
| Live GPS stream | Publish location to dispatch-location-service (Kafka) | ✅ | |
| Order handoff | Mark arrived at merchant, picked up, out for delivery | ✅ | |
| Proof of delivery | 4-digit customer PIN or photo POD to mark delivered | ✅ | |
| Earnings | Per-trip payout, daily/weekly summary | ✅ | |
| Heat map | View high-demand zones | | ✅ |
| Order batching | Accept multiple orders on one trip | | ✅ |

### Admin (live ops)
| Feature | Description | MVP | Phase 2 |
|---|---|---|---|
| Live-ops dashboard | Active orders, drivers online, alerts | ✅ | |
| Zone management | Create/edit delivery zones, coverage polygons | ✅ | |
| Promotions | Create/edit promo codes, discounts, validity | ✅ | |
| User/driver/merchant moderation | Suspend/activate accounts, role changes | ✅ | |
| Throttling | Rate-limit API per role/client, circuit-breaker tuning | ✅ | |
| Heat maps (aggregated) | Demand heat map across zones | | ✅ |
| Dispute / refund management | Review and approve refunds | | ✅ |

---

## 3. Operational safeguards

| Safeguard | Behavior | MVP | Phase 2 |
|---|---|---|---|
| ETAs | Dynamic ETA per stage (confirm → prep → pickup → delivery), updated on dispatch/driver GPS events | ✅ | |
| Out-of-stock sync | Merchant marks item unavailable → removed from customer carts/menus within seconds | ✅ | |
| Throttling / rate limiting | API gateway rate limits per role + client; Resilience4j circuit breakers on downstream calls | ✅ | |
| Substitutions | When item unavailable, offer substitute; customer accepts/rejects before checkout | | ✅ |
| PIN verification | 4-digit PIN shown to customer, driver enters it to mark delivered | ✅ | |
| Proof of delivery (POD) | PIN or photo uploaded by driver as delivery evidence | ✅ | |
| Heat maps | Aggregated demand density shown to drivers/admin | | ✅ |
| Order batching | Multiple orders assigned to one driver on a single route | | ✅ |
| Cancellation | Customer/driver/merchant can cancel within valid FSM states; refund per payment state | ✅ | |
| Idempotency | Kafka events deduplicated by event-id; outbox exactly-once semantics | ✅ | |

---

## 4. Real-time logistics edge cases

- Driver goes offline mid-trip → reassign order to next nearest driver; customer notified.
- Merchant rejects order after acceptance (rare) → Saga compensation: cancel order, refund payment, notify customer.
- Driver arrival but customer unreachable → PIN/POD timeout → mark "customer unreachable" → return order to merchant.
- GPS drift / lost connectivity → last-known location retained in Redis with TTL; tracking shows stale indicator.
- Duplicate delivery events → idempotent by event-id; second delivery ignored.
- Concurrent cart edits (multiple devices) → last-write-wins with versioning; out-of-stock race → 409 conflict at checkout.
- Payment fails after order accepted → order transitions to payment_failed; merchant notified; auto-cancel after TTL.
- Peak demand overload → gateway rate limiting + Resilience4j circuit breakers; queue orders, honor ETAs where possible.

---

## 5. Order FSM (concise; full detail in backend-architecture.md)

```
created → confirmed → preparing → ready_for_pickup → picked_up
   ↓                                                      ↓
cancelled                                      out_for_delivery → delivered → completed
   ↓                                                      ↓
payment_failed ←───────────────────────────────────────────┘
```
Valid transitions only; invalid transitions → 409. Cancellation allowed in `created`, `confirmed`, `preparing` (with refund per payment state).

---

## 6. MVP vs Phase-2 prioritization

**MVP** (all 4 panels): discovery, menu, cart, checkout, payment, order tracking with ETA, PIN/POD, merchant online/offline + order inbox, driver accept/navigate/deliver, admin dashboard + zones + promotions + moderation + throttling, out-of-stock sync, cancellation with refund, Kafka outbox + idempotency, Docker Compose local stack, Spring Security JWT/RBAC.

**Phase 2**: substitutions, reorder, scheduling, loyalty/credits, merchant analytics, driver heat map, order batching, admin heat maps, dispute/refund management, AWS Terraform (ECS/EKS, MSK, RDS, ElastiCache, S3+CloudFront, Secrets Manager).

**Cancellation-killer features** (must work to avoid cancellations): accurate dynamic ETA, live driver map, PIN/POD delivery confirmation, out-of-stock sync before checkout, fast payment failure recovery, driver offline re-assignment.

---

## 7. Domain entities (summary; full in specs/01-domain-requirements.json)

User, Restaurant, MenuCategory, MenuItem, Modifier, Cart, CartItem, Order, OrderItem, Payment, Refund, Dispatch, DriverLocation, Offer, Notification, Zone, Promotion, Role, Event (Kafka).

Roles: CUSTOMER, MERCHANT, DRIVER, ADMIN.

---

## 8. Open research gaps

- Exact promo/discount stacking rules (single vs stackable).
- Refund partial-vs-full policy per cancellation timing.
- Driver earnings split formula.
- Photo POD storage (S3) vs PIN-only for MVP.
