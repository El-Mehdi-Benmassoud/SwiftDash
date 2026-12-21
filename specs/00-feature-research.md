# SwiftDash Feature Research (Phase 0)

Platform: DoorDash-style food & local delivery platform ("SwiftDash")
Panels: Customer, Merchant, Driver, Admin
Status: MVP scope defined (Phase-2 items flagged separately)

## Sources consulted

- https://developer.doordash.com/ — DoorDash Developer Services (Drive / marketplace API surface: orders, deliveries, webhooks)
- https://merchant.doordash.com/ — DoorDash Merchant Portal (menu management, order status, payouts, promotions)
- https://help.doordash.com/dashers/ — DoorDash Dasher Help Center (accept/complete deliveries, earn & get paid, Dasher app)
- https://www.uber.com/developers/ — Uber Developers (Uber Eats API surface)
- https://deliveroo.co.uk/ — Deliveroo customer product page (postcode search, restaurants/takeaways/supermarkets/shops, Deliveroo Plus, tracking)
- https://merchants.deliveroo.com/ — Deliveroo merchant/partner portal (menu upload, opening hours, order acceptance, weekly payouts)
- https://developers.deliveroo.com/ — Deliveroo Developer Portal (Partner Platform, Retail Platform, Signature suites; sandbox)
- https://glovoapp.com/ — Glovo public product page

> Note: These are general platform references describing public feature sets. They are not an implementation contract; the authoritative contracts live in `contracts/openapi/*.yaml` and `contracts/asyncapi/kafka-events.yaml` (produced in Phase 1).

---

## 1. Executive summary

SwiftDash is a four-panel marketplace:

- **Customer**: discover restaurants, browse menus, build cart, checkout, pay, track order live, rate, reorder, cancel.
- **Merchant**: manage restaurant, menu availability, accept/reject/prepare orders, dispatch handoff to driver, out-of-stock sync.
- **Driver**: accept/reject offers, navigate to merchant/customer, mark picked-up/delivered, proof of delivery (PIN or photo), earnings.
- **Admin**: live-ops dashboard, zones, promotions, user/driver/merchant moderation, throttling, heat maps.

Shared cross-cutting concerns: ETAs, out-of-stock sync, throttling/rate limiting, substitutions, PIN verification, proof of delivery, heat maps, order batching, real-time GPS location stream, cancellation handling, fraud detection basics.

Platform corroboration: DoorDash exposes orders/deliveries/webhooks via its developer services [https://developer.doordash.com/]; Deliveroo customers enter a postcode to see restaurants/takeaways/supermarkets/shops, browse by brand/cuisine/deals/city, and track orders, with a Deliveroo Plus subscription [https://deliveroo.co.uk/]; Deliveroo merchants upload menus, set opening hours, accept orders, and receive weekly payouts [https://merchants.deliveroo.com/].

---

## 2. Per-panel feature inventories

### Customer

| Feature | Description | MVP | Phase 2 | Source |
|---|---|---|---|---|
| Restaurant discovery | Search/browse restaurants, filters (cuisine, price, delivery time), ratings | ✅ | | https://deliveroo.co.uk/, https://developer.doordash.com/ |
| Menu browsing | Categories, items, modifiers/options, prices, descriptions, images | ✅ | | https://developer.doordash.com/, https://merchants.deliveroo.com/ |
| Cart | Add/remove/update qty, modifiers, price roll-up, persist across sessions | ✅ | | https://developer.doordash.com/ |
| Checkout | Delivery address, payment method, tip, promo code, order total | ✅ | | https://developer.doordash.com/ |
| Payment | Card/digital wallet via payment-service, saved methods, receipt | ✅ | | https://developer.doordash.com/ |
| Order tracking | Live status (FSM) + driver location stream (WebSocket/SSE) | ✅ | | https://deliveroo.co.uk/, https://developer.doordash.com/ |
| Dynamic ETA | Prep + travel time, updated on dispatch/driver GPS events | ✅ | | https://developer.doordash.com/ |
| Ratings & reviews | Rate order & driver after delivery | ✅ | | https://developer.doordash.com/ |
| Proof of delivery | PIN shown to customer; driver enters it (or photo POD) to complete delivery | ✅ | | https://help.doordash.com/dashers/ |
| Cancellation & refund | Cancel within valid FSM states; refund per payment state | ✅ | | https://developer.doordash.com/ |
| Reorder | Reorder from order history | | ✅ | https://developer.doordash.com/ |
| Substitutions | Choose/accept substitute item when out of stock | | ✅ | https://developer.doordash.com/ |
| Order scheduling | Schedule for future date/time | | ✅ | https://developer.doordash.com/ |
| Loyalty / credits | Wallet credits, loyalty points | | ✅ | https://developer.doordash.com/ |

### Merchant (restaurant)

| Feature | Description | MVP | Phase 2 | Source |
|---|---|---|---|---|
| Restaurant profile | Name, cuisine, hours, delivery zone, coverage radius | ✅ | | https://merchants.deliveroo.com/ |
| Menu management | CRUD categories/items/modifiers, prices, descriptions, images, availability | ✅ | | https://merchants.deliveroo.com/, https://developer.doordash.com/ |
| Availability toggle | Online/offline, pause orders, mark item out of stock | ✅ | | https://merchants.deliveroo.com/ |
| Out-of-stock sync | Push item unavailability to customer cart/menus in real time | ✅ | | https://developer.doordash.com/ |
| Order inbox | New orders, accept/reject with reason, confirm prep time | ✅ | | https://merchants.deliveroo.com/, https://developer.doordash.com/ |
| Order status updates | Mark preparing → ready for pickup → handed to driver | ✅ | | https://merchants.deliveroo.com/, https://developer.doordash.com/ |
| Payouts | Earnings info, payment schedules, weekly payout | ✅ | | https://merchants.deliveroo.com/ |
| Promotions | Create/manage discount campaigns and promo codes | ✅ | | https://merchant.doordash.com/, https://developer.doordash.com/ |
| Order history & analytics | Daily/weekly sales, top items | | ✅ | https://merchant.doordash.com/ |

### Driver

| Feature | Description | MVP | Phase 2 | Source |
|---|---|---|---|---|
| Online/offline toggle | Set availability for dispatch | ✅ | | https://help.doordash.com/dashers/ |
| Offer screen | Accept/reject delivery offer with payout + ETA | ✅ | | https://help.doordash.com/dashers/, https://developer.doordash.com/ |
| Navigation | Route to merchant pickup, then to customer dropoff | ✅ | | https://help.doordash.com/dashers/ |
| Live GPS stream | Publish location to dispatch-location-service (Kafka) while on a trip | ✅ | | https://developer.doordash.com/ |
| Order handoff | Mark arrived at merchant, picked up, out for delivery | ✅ | | https://help.doordash.com/dashers/ |
| Proof of delivery | Enter 4-digit customer PIN or upload photo to mark delivered | ✅ | | https://help.doordash.com/dashers/ |
| Earnings | Per-trip payout, daily/weekly summary, Fast Pay-style instant pay | ✅ | | https://help.doordash.com/dashers/ |
| Heat map | View high-demand zones | | ✅ | https://developer.doordash.com/ |
| Order batching | Accept multiple orders on one trip (multi-order run) | | ✅ | https://developer.doordash.com/ |

### Admin (live ops)

| Feature | Description | MVP | Phase 2 | Source |
|---|---|---|---|---|
| Live-ops dashboard | Active orders, drivers online, alerts | ✅ | | https://developer.doordash.com/ |
| Zone management | Create/edit delivery zones, coverage polygons | ✅ | | https://developer.doordash.com/ |
| Promotions | Create/edit promo codes, discounts, validity windows | ✅ | | https://merchant.doordash.com/, https://developer.doordash.com/ |
| User/driver/merchant moderation | Suspend/activate accounts, role changes | ✅ | | https://developer.doordash.com/ |
| Throttling / rate limiting | API gateway rate limits per role/client; circuit-breaker tuning | ✅ | | https://developer.doordash.com/ |
| Heat maps (aggregated) | Demand heat map across zones for ops | | ✅ | https://developer.doordash.com/ |
| Dispute / refund management | Review and approve refunds | | ✅ | https://developer.doordash.com/ |

---

## 3. Operational safeguards & edge cases

| Safeguard | Behavior | MVP | Phase 2 |
|---|---|---|---|
| Dynamic ETAs | ETA per stage (confirm → prep → pickup → delivery), recomputed from store avg prep time + driver travel time, updated on dispatch/GPS events | ✅ | |
| Out-of-stock sync | Merchant marks item unavailable → removed from customer carts/menus within seconds; checkout rejects out-of-stock items (409) | ✅ | |
| Throttling / rate limiting | Gateway rate limits per role + client; Resilience4j circuit breakers on downstream calls | ✅ | |
| PIN verification | 4-digit PIN shown to customer; driver enters it to mark delivered | ✅ | |
| Proof of delivery (POD) | PIN or photo uploaded by driver as delivery evidence; stored with the order | ✅ | |
| Substitutions | When item unavailable, offer substitute; customer accepts/rejects | | ✅ |
| Order batching | Multiple orders assigned to one driver on a single route | | ✅ |
| Heat maps | Aggregated demand density shown to drivers/admin | | ✅ |
| Cancellation & refunds | Customer/driver/merchant cancel within valid FSM states; refund per payment state; partial/full policy by timing | ✅ | |
| Idempotency | Kafka events deduplicated by event-id; transactional outbox exactly-once semantics | ✅ | |
| Fraud detection basics | Anomalous order velocity, high-risk payment flags, new-account velocity checks | | ✅ |
| GPS drift / lost connectivity | Last-known location retained in Redis with TTL; tracking shows stale indicator | ✅ | |

**Real-time logistics edge cases:**

- Driver goes offline mid-trip → reassign order to next nearest driver; customer notified.
- Merchant rejects order after acceptance → Saga compensation: cancel order, refund payment, notify customer.
- Driver arrives but customer unreachable → PIN/POD timeout → mark "customer unreachable" → return order to merchant.
- Duplicate delivery events → idempotent by event-id; second delivery ignored.
- Concurrent cart edits (multiple devices) → last-write-wins with versioning; out-of-stock race → 409 conflict at checkout.
- Payment fails after order accepted → order → `payment_failed`; merchant notified; auto-cancel after TTL.
- Peak demand overload → gateway rate limiting + Resilience4j circuit breakers; queue orders, honor ETAs where possible.

---

## 4. Order FSM (concise; full detail in backend-architecture.md)

```
created → confirmed → preparing → ready_for_pickup → picked_up
   ↓                                                      ↓
cancelled                                      out_for_delivery → delivered → completed
   ↓                                                      ↓
payment_failed ←───────────────────────────────────────────┘
```

Valid transitions only; invalid transitions → 409. Cancellation allowed in `created`, `confirmed`, `preparing` (refund per payment state).

---

## 5. MVP vs Phase-2 prioritization

| Scope | Features |
|---|---|
| **MVP** (all 4 panels) | Discovery, menu, cart, checkout, payment, order tracking with dynamic ETA, PIN/POD, ratings, merchant online/offline + order inbox + status updates + out-of-stock sync + payouts + promotions, driver accept/navigate/deliver + earnings + PIN/POD, admin dashboard + zones + promotions + moderation + throttling, out-of-stock sync, cancellation with refund, Kafka outbox + idempotency, Docker Compose local stack, Spring Security JWT/RBAC (CUSTOMER, MERCHANT, DRIVER, ADMIN) |
| **Phase 2** | Substitutions, reorder, scheduling, loyalty/credits, merchant analytics, driver heat map, order batching, admin heat maps, dispute/refund management, fraud detection, AWS Terraform (ECS/EKS, MSK, RDS, ElastiCache, S3+CloudFront, Secrets Manager) |

**Cancellation-killer features** (must work to avoid cancellations): accurate dynamic ETA, live driver map, PIN/POD delivery confirmation, out-of-stock sync before checkout, fast payment failure recovery, driver offline re-assignment.

---

## 6. Domain entities (summary; full in specs/01-domain-requirements.json)

User, Role, Restaurant, MenuCategory, MenuItem, Modifier, Cart, CartItem, Order, OrderItem, Payment, Refund, Dispatch, Offer, DriverLocation, Notification, Zone, Promotion, Event (Kafka).

Roles: CUSTOMER, MERCHANT, DRIVER, ADMIN.

---

## 7. Open research gaps

- Exact promo/discount stacking rules (single vs stackable).
- Refund partial-vs-full policy per cancellation timing.
- Driver earnings split formula.
- Photo POD storage (S3) vs PIN-only for MVP.
