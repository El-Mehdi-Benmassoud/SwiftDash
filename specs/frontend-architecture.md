# SwiftDash — Frontend Architecture (Frozen)

**Platform:** SwiftDash (DoorDash-style food & local delivery)
**Panels:** Customer, Merchant, Driver, Admin
**Scope:** MVP (per `specs/00-feature-research.md`, `specs/01-domain-requirements.json`)
**Consumed contracts:** `contracts/openapi/*.yaml` (7 OpenAPI 3.1 specs), `contracts/asyncapi/kafka-events.yaml`, `contracts/frontend-api-needs.json` (derived per-screen API needs)

---

## 0. Contract alignment & coverage status

All frontend REST calls derive from `contracts/frontend-api-needs.json`, which maps each screen to the frozen backend contracts:

| Service | Spec | Port | Frontend relevance |
|---|---|---|---|
| auth-user-service | `auth-user-service.yaml` | 8081 | login/register/refresh/me, role/suspend (ADMIN), roles list |
| restaurant-menu-service | `restaurant-menu-service.yaml` | 8082 | restaurant list/detail, menu categories/items, availability toggles |
| order-service | `order-service.yaml` | 8083 | cart, checkout, orders, cancel, FSM transitions, order status |
| dispatch-location-service | `dispatch-location-service.yaml` | 8085 | driver location, nearby drivers, offers, respond, tracking state |
| notification-service | `notification-service.yaml` | 8086 | notifications, preferences, read receipts |
| api-gateway | `api-gateway.yaml` | 8080 | edge ingress for all calls; route introspection (ADMIN) |
| discovery-server | `discovery-server.yaml` | 8761 | Eureka only (no frontend endpoints) |

Real-time event types consumed over the gateway WebSocket bridge are drawn from
`contracts/asyncapi/kafka-events.yaml` (topics: `orders.events`, `dispatch.events`,
`driver.location`, `notifications.dispatch`, outbox topics).

**Coverage status:** all customer/merchant/driver screen endpoints are now
frozen in `contracts/openapi/*.yaml` (auth-user-service, restaurant-menu-service,
order-service, payment-service, dispatch-location-service) and
`contracts/openapi/admin-service.yaml` (zones, promotions, throttling). The only
genuinely unfrozen screen endpoint is the admin user-list (`GET /admin/users`);
no OpenAPI spec exposes it, so the Admin Moderation screen ships as an
offline-capable stub that switches to the live endpoint when the contract lands.
Promo validation at checkout is admin-scoped (`POST /admin/promotions/validate`);
the customer checkout applies promo via `CheckoutRequest.promoCode` and degrades
gracefully. All other screens reference frozen `operationId`s in
`contracts/frontend-api-needs.json`.

---

## 1. Workspace layout

Monorepo (React Native + TypeScript). Paths relative to repo root
`/data/deliveryApp`.

```
.
├── apps/
│   └── mobile/              # React Native (Expo SDK, TypeScript) — all 4 panels
│       ├── app/             # Expo Router file-based routes
│       │   ├── _layout.tsx  # Root layout + auth provider wrapper
│       │   ├── (auth)/      # login, register
│       │   ├── (customer)/  # discovery, restaurants/[id], menu, cart, checkout, tracking/[id], orders, rate/[id], profile
│       │   ├── (merchant)/  # dashboard, menu, orders/[id], profile
│       │   ├── (driver)/    # dashboard, offers, dispatch/[id], handoff, pod/[id], earnings
│       │   └── (admin)/     # dashboard, zones, promotions, moderation, throttling (RN Web)
│       ├── components/      # ui/, navigation/, discovery/, menu/, cart/, checkout/, map/, driver/, merchant/, admin/, auth/
│       ├── hooks/           # useAuth, useOrders, useRestaurants, useCart, useCheckout, useDispatch, useWebSocket, useNotifications
│       ├── lib/             # api (axios instance + query client), auth (SecureStore wrapper), ws (connection manager)
│       ├── store/           # Zustand slices: auth, cart
│       └── tsconfig.json
├── packages/
│   ├── shared/
│   │   ├── api-client/      # handwritten wrapper + generated client (read-only after Wave 0)
│   │   │   └── generated/   # @openapitools/openapi-generator-cli output from contracts/openapi/*.yaml
│   │   ├── events/          # TS types for WebSocket/AsyncAPI event payloads (hand-maintained from kafka-events.yaml)
│   │   ├── auth/            # SecureStore wrapper, token helpers, refresh-on-401 interceptor
│   │   └── types/           # Shared enums/constants: Role, OrderStatus, PaymentStatus, OfferStatus
│   └── ui-kit/              # Shared presentational UI kit (theme, Button, Input, Card, ListItem, Badge, MapMarker, PinEntry, PhotoUpload, Loading/Error/Empty states)
├── contracts/               # Frozen contracts: openapi/*.yaml, asyncapi/kafka-events.yaml, frontend-api-needs.json
├── .agent-state/            # plans/, handoffs/, evals/
├── infra/docker-compose.yml # local Eureka, Kafka, Postgres, Redis
└── scripts/
    └── codegen/             # openapi-generator-cli invocation scripts
```

**Generated client location:** `packages/shared/api-client/generated/` — produced by
`@openapitools/openapi-generator-cli` (generator `typescript-axios`) from
`contracts/openapi/*.yaml`. Regenerated in Wave 0; treated as read-only by all
later waves — screen tasks consume it, never modify it.

**Admin panel:** RN Web-compatible screens inside `apps/mobile/app/(admin)/`
(single codebase, Expo web build). A dedicated admin web app later reuses
`packages/ui-kit` + `packages/shared/api-client`.

---

## 2. Navigation flows per panel

Router: **Expo Router** (file-based). Adding a route = adding a file under a
panel directory. Shared `_layout.tsx` files (owned by the Wave 1 shell task)
register tabs/stacks, so Wave 2–4 screen tasks never edit shared navigation
files.

### Auth (shared) — `(auth)/`
- `login` → `register` → on success redirect by role to panel root.
- Unauthenticated users hitting any panel route → `(auth)/login`.

### Customer — `(customer)/`
Tabs: Home, Cart, Orders, Profile.
1. `index` → Home: restaurant discovery (search, cuisine/online filters, ratings).
2. `restaurants/[id]` → Restaurant detail (hours, fee, min order, avg prep, online badge).
3. `restaurants/[id]/menu` → Menu browsing (categories, items, out-of-stock badges, add to cart).
4. `cart` → Cart (qty +/- , notes, remove, price roll-up, persisted across sessions).
5. `checkout` → Checkout (delivery address, payment method, tip, promo, total, place order).
6. `tracking/[orderId]` → Live order tracking (status FSM + driver map + dynamic ETA).
7. `orders` → Order history with status filter; cancel within valid FSM states.
8. `orders/[id]/rate` → Rate order & driver after delivery (pending contract).
9. `profile` → Account settings, logout.

### Merchant — `(merchant)/`
Tabs: Dashboard, Menu, Orders, Profile.
1. `dashboard` → Online/offline toggle, active order count, today's summary.
2. `menu` → CRUD categories/items, availability toggle, out-of-stock marking.
3. `orders` → Order inbox (created/confirmed); `orders/[id]` detail (confirm prep, preparing → ready_for_pickup, merchant cancel).
4. `profile` → Restaurant profile.

### Driver — `(driver)/`
Tabs: Dashboard, Offers, Active Dispatch, Earnings.
1. `dashboard` → Online/offline toggle for dispatch.
2. `offers` → Incoming offer (accept/reject, payout + ETA, 60s countdown).
3. `dispatch/[id]` → Navigation (merchant pickup → customer dropoff), GPS publish while on trip.
4. `dispatch/[id]/handoff` → Arrived at merchant, picked up, out for delivery.
5. `pod/[id]` → Proof of delivery: 4-digit PIN or photo upload.
6. `earnings` → Per-trip payout, daily/weekly summary.

### Admin — `(admin)/` (RN Web)
1. `dashboard` → Live-ops: active orders, drivers online, alerts.
2. `zones` → Zone management (coverage polygons, base delivery fee).
3. `promotions` → Promo codes (create/edit, validity, usage limits).
4. `moderation` → Suspend/activate accounts, role changes.
5. `throttling` → Rate-limit config per role/client.

### Role-based screen gating
- `RequireAuth` wrapper reads session from the Zustand auth store (SecureStore-backed).
- Panel routes gated by `role` (CUSTOMER/MERCHANT/DRIVER/ADMIN); mismatched role → 403 → unauthorized screen.
- Unauthenticated access to any panel route redirects to `(auth)/login`.
- JWT expiry → silent refresh via refresh token; refresh failure → logout + redirect to `(auth)/login`.

---

## 3. State & caching strategy

| Concern | Tool | Details |
|---|---|---|
| Server state | TanStack Query (`@tanstack/react-query`) | All REST via generated client + custom hooks (`useOrders`, `useRestaurants`, `useCart`…). `stale-while-revalidate`, `refetchOnReconnect`, retry = 2 with exponential backoff. Per-query `select` transforms camelCase DTOs to screen models. |
| Client state — auth | Zustand slice `auth` | `user`, `accessToken` (memory), `isAuthenticated`, `login()`, `logout()`, `refreshSession()`. |
| Client state — cart | Zustand slice `cart` + SecureStore persistence | Optimistic cart: add/remove/qty applied locally immediately, versioned, synced to `/cart/items` in background; persisted across sessions. |
| Auth tokens | SecureStore (Keychain iOS / EncryptedSharedPreferences Android) | `refresh_token` in SecureStore; `access_token` in memory only. |
| WebSocket state | `useWebSocket` hook + connection manager | Single WS connection, auto-reconnect with backoff, per-channel subscriptions (`order:{id}`, `driver:{id}`, `offers:driver:{id}`, `user:{id}`), message queue while offline. |

**Data flow:** Screen → hook → TanStack Query (server) or Zustand (client) → generated
API client (axios, Bearer token injected by interceptor) → API Gateway
(`http://localhost:8080` local / `https://api.swiftdash.local` prod) → services.
Optimistic mutations roll back on error and show error toast + inline error state.

---

## 4. Real-time map / WebSocket architecture

**Transport:** WebSocket (primary) terminated at the API Gateway and bridged to
`dispatch-location-service` / `order-service` / `notification-service` per the
Kafka topics in `contracts/asyncapi/kafka-events.yaml`. SSE is the fallback when
WS is unavailable (`GET /orders/{id}/status` poll fallback).

**Connection manager (`apps/mobile/lib/ws/`):**
- One WS connection per app session; Bearer JWT passed on connect, refreshed
  transparently before expiry.
- Auto-reconnect (exponential backoff, cap ~30s); pending messages queued and
  replayed on reconnect.
- Channels:
  - `order:{orderId}` → `order.status.changed` (customer tracking, merchant detail, driver dispatch).
  - `driver:{driverId}` → `driver.location.updated` (customer tracking map, admin dashboard).
  - `offers:driver:{driverId}` → `dispatch.offer.created / responded / expired` (driver offer screen).
  - `user:{userId}` → `notification.created` (all panels).

**Live driver location (driver app):**
- Publish `POST /dispatch/location` (+ WS `driver.location.publish`) every ~4s while online/trip active.
- Payload `{driver_user_id, latitude, longitude, accuracy_m, heading?, speed_mps?}`; server acks `{updated_at, ttl_seconds}` (Redis TTL 30s, hot tracking TTL 300s).

**Customer tracking map (`apps/mobile/components/map/`):**
- `react-native-maps` (Expo-compatible). Markers: restaurant, customer dropoff, driver (animated to last-known location).
- Polyline route merchant → customer once `out_for_delivery`.
- Stale indicator when driver location older than TTL (graceful degradation: last-known location retained, "stale" badge shown).
- ETA recomputed on `order.status.changed` / `driver.location.updated` (dynamic ETA per FSM stage).

**WS event definitions:** see `contracts/frontend-api-needs.json` per-screen
`websocket_events` plus the AsyncAPI event catalog
(`order.created/confirmed/preparing/ready_for_pickup/picked_up/out_for_delivery/delivered/completed/cancelled/payment_failed`,
`dispatch.offer.created/accepted/rejected/expired`, `dispatch.driver_offline`,
`driver.location.updated`, `payment.failed/paid/refunded`,
`notification.created`).

---

## 5. Auth token storage & refresh rotation

1. **Login:** `POST /auth/login {email, password}` → `{accessToken, refreshToken, user, role}`. Access token in memory (Zustand `auth` slice); refresh token in SecureStore. Role-based redirect to panel root.
2. **Requests:** Axios request interceptor injects `Authorization: Bearer <access_token>` from memory.
3. **Refresh:** On 401 → pause request in a retry queue → `POST /auth/refresh {refreshToken}` → new access token (memory) + new refresh token (SecureStore) → replay queued requests. Concurrent 401s collapse to a single refresh call.
4. **Refresh failure / expired refresh:** `logout()` → clear memory + SecureStore → redirect to `(auth)/login`.
5. **App launch:** Splash checks SecureStore `refresh_token` + validates via `GET /auth/me`; valid → panel root, else `(auth)/login`.
6. **Logout:** available from every profile screen; clears tokens, cart, WS connection.

---

## 6. Offline & error handling

- **Optimistic cart:** cart mutations applied locally first (Zustand + SecureStore), background-synced to REST; conflicts (out-of-stock race → 409 at checkout) surface an inline error with replace/remove options.
- **Retry:** TanStack Query retry policy (2×, exponential backoff) on idempotent GETs; mutation retries only for safe idempotent actions.
- **Loading/error/empty states:** every screen renders `LoadingState`, `ErrorState` (with retry), `EmptyState` from `packages/ui-kit`; WS-disconnected screens show a "connection lost" banner with reconnect button.
- **Order FSM invalid transitions → 409:** handled with user-visible message (e.g., "order already cancelled").
- **Driver offline mid-trip:** `driver.offline` WS event → reassign flow, customer notified, map shows stale indicator.
- **Payment failure:** `payment.failed` WS event + order `payment_failed` status → customer offered to retry payment; order auto-cancels after TTL per backend saga.
- **Network off:** mutations queued (best-effort, persisted in Zustand + AsyncStorage fallback) and flushed on reconnect; read queries show stale data with an "offline" banner rather than crashing.

---

## 7. Component hierarchy

```
packages/ui-kit/                          # design atoms (theme, typography, colors, dark mode)
  Button, Input, Text, Card, ListItem, Badge, Avatar,
  LoadingState, ErrorState, EmptyState, MapMarker, PinEntry, PhotoUpload
apps/mobile/components/
  ui/                                     # re-exports of ui-kit customized per panel theme
  navigation/                             # tab bars, headers, role guards
  discovery/                              # restaurant card, filters, search bar (customer home)
  menu/                                   # category list, item row, modifier selector, add-to-cart
  cart/                                   # cart list, qty stepper, price roll-up
  checkout/                               # address selector, payment method, tip, promo, total
  map/                                    # tracking map, driver marker, route polyline, stale badge
  driver/                                 # offer card, dispatch navigation, handoff buttons, POD PIN/photo, earnings card
  merchant/                               # order card, accept/reject buttons, status stepper, availability toggle
  admin/                                  # stats cards, zone polygon editor, promotion form, user table, throttle config
  auth/                                   # login form, register form
apps/mobile/app/(<panel>)/                # screen-level route files (screen = view + data binding)
  _layout.tsx                             # panel tabs/stack (owned by W1-02)
  <screen>/index.tsx                      # one screen per route
apps/mobile/hooks/                        # useOrders, useRestaurants, useCart, useCheckout, useDispatch, useWebSocket, useAuth
apps/mobile/lib/api/                      # axios instance, query client, generated client wrapper
packages/shared/api-client/generated/     # OpenAPI-generated typed client (read-only after Wave 0)
packages/shared/events/                   # TS types for WS/AsyncAPI events
```

---

## 8. Directory path prefixes used by task ownership

Frontend task `owned_paths` are strict directory path prefixes under:
- `apps/mobile/` (all RN code)
- `packages/shared/` (api-client, events, auth, types)
- `packages/ui-kit/`
- `scripts/codegen/`

No frontend task may touch `services/`, `infra/`, `contracts/`, or another
task's owned prefixes. Wave N frontend tasks depend only on Wave < N frontend
tasks (see `.agent-state/plans/frontend-tasks.json`). Backend alignment
(which backend wave must be live) is documented per task via
`backend_depends_on`.
