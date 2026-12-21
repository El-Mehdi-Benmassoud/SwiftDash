# SwiftDash — CLAUDE.md

Production-grade DoorDash-style food & local delivery platform. Multi-agent orchestration per `docs/BUILD-SPEC.md`.

## Repo layout
```
.
├── .claude/agents/          # Project-scoped subagent definitions (9 agents)
├── CLAUDE.md                # This file
├── docs/BUILD-SPEC.md       # Execution protocol (source of truth for orchestration)
├── specs/                   # Feature research + domain requirements
│   ├── 00-feature-research.md
│   ├── 01-domain-requirements.json
│   ├── backend-architecture.md
│   └── frontend-architecture.md
├── contracts/               # Frozen contracts (committed before generators run)
│   ├── openapi/*.yaml       # OpenAPI 3.1 per microservice
│   ├── asyncapi/kafka-events.yaml
│   └── frontend-api-needs.json
├── infra/                   # Infrastructure
│   ├── docker-compose.yml   # Eureka, Kafka, Postgres, Redis + services
│   ├── Dockerfiles.*        # per-service Dockerfiles
│   └── terraform/           # AWS modules (VPC, ECS/EKS, ALB, MSK, RDS, ElastiCache, S3+CloudFront, Secrets Manager, IAM)
├── apps/mobile/             # React Native (TypeScript) customer/driver/merchant/admin
├── services/                # Java 21+ Spring Boot microservices
│   ├── discovery-server/    # Eureka
│   ├── api-gateway/         # Spring Cloud Gateway (Token Relay, rate limiting)
│   ├── auth-user-service/
│   ├── restaurant-menu-service/
│   ├── order-service/       # Order FSM + Kafka Outbox
│   ├── payment-service/
│   ├── dispatch-location-service/  # Redis Geo + Kafka tracking
│   └── notification-service/
├── .agent-state/            # Orchestrator state (NOT hand-edited)
│   ├── plans/
│   │   ├── backend-tasks.json
│   │   └── frontend-tasks.json
│   ├── task-graph.json      # Merged wave DAG (source of truth for wave execution)
│   ├── handoffs/<task-id>.json   # Generator output contracts
│   ├── evals/<task-id>.json      # Evaluator verdicts (PASS/FAIL)
│   ├── BLOCKERS.md          # Tasks blocked after 3 failed retries
│   └── merged-branches/     # Record of merged branches per task
├── .github/workflows/       # CI/CD
└── main                     # default branch (all frozen contracts + merged work committed here)
```

## Tech stack & non-negotiable rules (from docs/BUILD-SPEC.md)
- **Frontend:** React Native (TypeScript, Expo Router/React Navigation, TanStack Query, WebSocket/SSE live tracking, OpenAPI-generated typed API clients). Customer, Driver, Merchant, Admin panels.
- **Backend:** Java 21+, Spring Boot 3.4+, Spring Security (OAuth2 Resource Server + JWT + RBAC: CUSTOMER, MERCHANT, DRIVER, ADMIN), Spring Cloud Netflix Eureka, Spring Cloud Gateway (edge routing + Token Relay + rate limiting), Spring Cloud LoadBalancer, Resilience4j, Apache Kafka (Saga + Transactional Outbox + live GPS stream), PostgreSQL (database-per-service + Flyway), Redis (Geo index + hot tracking state), Micrometer/OpenTelemetry.
- **STRICTLY FORBIDDEN:** deprecated Netflix OSS (Ribbon, Hystrix, Zuul, Spring Cloud Sleuth) or `RestTemplate`. Use `RestClient` / `@HttpExchange` for sync calls; Spring Kafka for async events.
- **Infrastructure:** AWS via Terraform (`infra/terraform/`) + Docker Compose (`infra/docker-compose.yml`).

## Execution protocol phases (strict order)
1. Phase 0 — Feature research → `specs/00-feature-research.md` + `specs/01-domain-requirements.json`.
2. Phase 1 — Parallel planning → `specs/backend-architecture.md`, `specs/frontend-architecture.md`, `contracts/openapi/*.yaml`, `contracts/asyncapi/kafka-events.yaml`, `contracts/frontend-api-needs.json`. Reconcile contracts (zero mismatches). Merge into `.agent-state/task-graph.json` grouped into Waves 0–4. Commit frozen contracts + task-graph.json to `main` BEFORE spawning generators.
3. Phase 2/3 — Wave-based generator fan-out + evaluator closed-loop (max 3 retries). Only merge on evaluator `PASS`. Update task-graph status to `MERGED`. Wave gate: integration-evaluator before next wave.

## Git & commit conventions
- Default branch: `main`.
- All feature work branches off `main` (worktree isolation).
- Commit messages: conventional style, end with attribution line:
  ```
  Co-Authored-By: Claude Code <noreply@anthropic.com>
  ```
- Pull request descriptions end with:
  ```
  🤖 Generated with [Claude Code](https://claude.com/claude-code)
  ```
- Never commit secrets (.env, credentials.json, .claude/settings.local.json).
- `git status --short` on `main` must be completely clean at goal completion.

## Handoff JSON schema (`.agent-state/handoffs/<task-id>.json`)
```json
{
  "task_id": "...",
  "branch": "...",
  "changed_files": ["..."],
  "implemented_endpoints": ["..."],
  "kafka_topics_produced": ["..."],
  "kafka_topics_consumed": ["..."],
  "verification_commands": ["..."],
  "notes_for_downstream_agents": "..."
}
```
Frontend/infra variants replace endpoint/Kafka fields with screen/API/WebSocket or Docker/Terraform equivalents respectively.

## Eval JSON schema (`.agent-state/evals/<task-id>.json`)
```json
{
  "task_id": "...",
  "verdict": "PASS" | "FAIL",
  "blocking_issues": [
    { "file": "...", "line": 0, "issue": "...", "required_fix": "..." }
  ],
  "tests_run": ["..."],
  "summary": "..."
}
```
Integration eval: `.agent-state/evals/integration-wave-<N>.json` with per-check results.

## Forbidden libraries (backend)
Ribbon, Hystrix, Zuul, Spring Cloud Sleuth, RestTemplate. Violations are eval-blocking.

## Evaluator mandate
- Evaluators NEVER edit source code.
- Never weaken or delete tests to pass.
- If a task fails 3 evaluator rounds, log in `.agent-state/BLOCKERS.md` and report; do not merge broken code.

## Goal completion (all must hold)
1. `specs/00-feature-research.md`, `specs/backend-architecture.md`, `specs/frontend-architecture.md`, frozen OpenAPI/AsyncAPI contracts under `contracts/`, and `.agent-state/task-graph.json` exist and are committed to `main`.
2. Every task in `task-graph.json` has status `MERGED` with a handoff JSON and a PASS eval (zero skipped, zero unmerged worktrees).
3. Backend tests pass across all microservices (exit 0, zero forbidden imports).
4. React Native frontend passes `npx tsc --noEmit`, ESLint, and Jest (exit 0).
5. `docker compose -f infra/docker-compose.yml config` and `terraform -chdir=infra/terraform validate` exit 0.
6. `git status --short` on `main` is completely clean.