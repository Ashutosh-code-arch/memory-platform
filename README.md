# Memory Platform

A production-grade AI infrastructure system for persistent memory, semantic retrieval, and evolving user context. Built as a reusable "context operating layer" for AI applications — not a chatbot, but the infrastructure a smart AI application sits on top of.

---

## What This Is

Most AI systems are stateless. Every conversation starts from zero. This platform solves that by providing:

- **Persistent memory** — store experiences, notes, and events that survive across sessions
- **Semantic retrieval** — find relevant memories by meaning, not keywords
- **Episodic memory** — track what happened and when, with temporal awareness
- **Multimodal input** — store and retrieve text and image memories
- **Provider-agnostic AI** — swap embedding providers via a single environment variable

The API is the product. Any AI application can call it to give its users a persistent, searchable memory layer.

---

## Project Roadmap

| Project | Status | Description |
|---|---|---|
| 1 — Retrieval Foundation | 🔨 In progress | Semantic memory storage and retrieval API |
| 2 — Context Orchestration | Planned | Hybrid retrieval, temporal ranking, experience graphs |
| 3 — Platform Layer | Planned | Multi-tenant infrastructure, cognitive APIs, SDK |

---

## Architecture

```
memory-platform/
  packages/
    api/      — Node.js + TypeScript backend
    web/      — React + TypeScript frontend (Project 2)
    shared/   — Types shared across packages
```

### Backend layers

```
HTTP Request
    ↓
Controller        — validates input, calls service, formats response
    ↓
Service           — business logic, orchestrates repositories
    ↓
Repository        — all SQL lives here, returns typed domain objects
    ↓
PostgreSQL + pgvector
```

### Embedding pipeline

```
Text or image input
    ↓
EmbeddingService  — retry, cache, cost tracking
    ↓
EmbeddingProvider — Gemini / OpenAI / Ollama (swappable via env var)
    ↓
vector[1536] stored in pgvector
    ↓
HNSW index for sub-100ms similarity search
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 20+ |
| Language | TypeScript 5.7 (strict mode) |
| Framework | Express |
| Database | PostgreSQL 16 + pgvector |
| Cache | Redis 7 |
| AI — embeddings | Gemini `text-embedding-004` (default) |
| AI — vision | Gemini Vision (image description) |
| Package manager | pnpm 9 workspaces |
| Process runner | tsx (development), compiled JS (production) |
| Logging | Pino (structured JSON) |
| Validation | Zod |
| Containerization | Docker + Docker Compose |

---

## Prerequisites

- Node.js 20+
- pnpm 9+ — `npm install -g pnpm@9`
- Docker + Docker Compose
- A Gemini API key from [Google AI Studio](https://aistudio.google.com) (free tier works)

---

## Quick Start

```bash
# 1. Clone and install
git clone [memory-platform](https://github.com/Ashutosh-code-arch/memory-platform.git)
cd memory-platform
pnpm install

# 2. Start PostgreSQL (with pgvector) + Redis
docker compose up -d

# 3. Verify both services are healthy
docker compose ps

# 4. Configure environment
cp packages/api/.env.example packages/api/.env
# Open packages/api/.env and add your GEMINI_API_KEY

# 5. Start the API
pnpm dev:api
```

The API starts at `http://localhost:3000`.

---

## Environment Variables

Full reference for `packages/api/.env`. Copy from `.env.example` to get started.

### Application

| Variable | Default | Description |
|---|---|---|
| `NODE_ENV` | `development` | `development` · `test` · `production` |
| `PORT` | `3000` | HTTP port the API listens on |
| `LOG_LEVEL` | `info` | `trace` · `debug` · `info` · `warn` · `error` |

### Database

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | Yes | Full PostgreSQL connection string |
| `DATABASE_POOL_MIN` | No (default `2`) | Minimum pool connections kept warm |
| `DATABASE_POOL_MAX` | No (default `10`) | Maximum pool connections |

Local Docker value: `postgresql://memory_user:memory_pass@localhost:5432/memory_platform`

### Redis

| Variable | Required | Description |
|---|---|---|
| `REDIS_URL` | Yes | Redis connection string |

Local Docker value: `redis://localhost:6379`

### AI Providers

Set `EMBEDDING_PROVIDER` to one of `gemini`, `openai`, or `ollama`. Only the matching API key is required.

| Variable | Required | Description |
|---|---|---|
| `EMBEDDING_PROVIDER` | No (default `gemini`) | Which provider to use |
| `GEMINI_API_KEY` | If using Gemini | From [Google AI Studio](https://aistudio.google.com) |
| `OPENAI_API_KEY` | If using OpenAI | From [OpenAI Platform](https://platform.openai.com) |
| `OLLAMA_BASE_URL` | If using Ollama | Default `http://localhost:11434` |

Switching providers is a one-line change — no code changes required.

### Security

| Variable | Required | Description |
|---|---|---|
| `API_KEY_SECRET` | Yes | Min 32 chars. Generate: `openssl rand -hex 32` |

---

## Development Commands

```bash
# Start API in watch mode (restarts on file changes)
pnpm dev:api

# Type-check all packages
pnpm typecheck

# Lint all packages (zero warnings policy)
pnpm lint

# Run API tests
pnpm test:api

# Run tests in watch mode
pnpm --filter @memory/api test:watch
```

### Docker

```bash
# Start infrastructure
docker compose up -d

# View logs
docker compose logs -f

# View logs for a specific service
docker compose logs -f postgres
docker compose logs -f redis

# Stop without losing data
docker compose stop

# Stop and destroy all data (clean slate)
docker compose down -v

# Restart a single service
docker compose restart postgres
```

### Database

```bash
# Open a psql shell against the local database
docker exec -it memory_postgres psql -U memory_user -d memory_platform

# Useful queries inside psql:
# \dt                          — list all tables
# \d memories                  — describe the memories table
# SELECT extname, extversion FROM pg_extension;   — verify pgvector loaded
# SELECT COUNT(*) FROM memories WHERE embedding IS NOT NULL;
```

---

## Project Structure

```
memory-platform/
  ├── docker-compose.yml         # PostgreSQL + Redis local infrastructure
  ├── package.json               # Workspace root — shared scripts
  ├── pnpm-workspace.yaml        # Declares packages/* as workspace members
  ├── tsconfig.base.json         # Shared TypeScript config (strict, NodeNext)
  ├── eslint.config.mjs          # ESLint flat config (TypeScript-aware)
  ├── .prettierrc                # Prettier formatting rules
  ├── .gitignore
  └── README.md
  
  packages/
    shared/                      # Types shared between api and web
    │ ├── package.json           # name: @memory/shared
    │ └── src/
    │     ├── index.ts
    │     └── types/
    │         ├── api.types.ts   # ApiSuccess, ApiError, ApiResponse
    │         └── memory.types.ts # Memory, CreateMemoryRequest, etc.
    │
    api/                         # Backend — the core platform
    │ ├── package.json           # name: @memory/api
    │ ├── tsconfig.json          # Extends base, adds path aliases
    │ ├── tsconfig.build.json    # Excludes test files from compilation
    │ ├── .env.example           # Documents all required env vars
    │ └── src/
    │     ├── index.ts           # Entry point — bootstrap + graceful shutdown
    │     ├── config/
    │     │   ├── env.ts         # Zod-validated environment (fails fast)
    │     │   └── ai.config.ts   # AI provider configuration
    │     ├── lib/
    │     │   └── logger.ts      # Pino logger + createLogger()
    │     ├── db/
    │     │   ├── client.ts      # pg Pool — connection, healthcheck, shutdown
    │     │   ├── base.repository.ts  # query(), transaction(), error normalization
    │     │   └── init/
    │     │       ├── 001_extensions.sql  # uuid-ossp + pgvector
    │     │       └── 002_schema.sql      # All tables + indexes
    │     ├── memory/
    │     │   ├── memory.types.ts         # Zod schemas + domain types
    │     │   ├── memory.repository.ts    # All SQL — create, embed, retrieve, delete
    │     │   └── memory.service.ts       # Ingest pipeline, retrieval orchestration
    │     └── providers/
    │         └── ai/
    │             └── embedding/
    │                 ├── types.ts              # EmbeddingProvider interface
    │                 ├── embedding.service.ts  # Retry, cache, cost tracking
    │                 ├── factory.ts            # Creates provider from env config
    │                 └── providers/
    │                     ├── gemini.provider.ts
    │                     ├── openai.provider.ts
    │                     └── ollama.provider.ts
    │
    web/                         # Frontend — React (Project 2)
```

---

## Key Architectural Decisions

**Why pgvector instead of a dedicated vector database?**
All relational and vector data stays in one database. Joins between memories and their embeddings are free — same transaction, no network hop. Sufficient for millions of vectors. Migration path to Qdrant is clean when needed (repository interface stays the same).

**Why embeddings are stored with their model name**
Embeddings from different models live in incompatible vector spaces. The `embedding_model` column tracks which model produced each vector. When you upgrade models, you can query exactly which rows need re-embedding without guessing.

**Why soft delete (`is_deleted`) instead of `DELETE`**
Hard deletes are irreversible. Soft delete gives you recovery, auditing, and the ability to understand what the system knew at any point in time. A partial index (`WHERE is_deleted = false`) means deleted rows have zero query cost.

**Why `occurred_at` separate from `created_at`**
`created_at` is when the database row was written. `occurred_at` is when the experience happened. They diverge during historical imports and offline sync. All temporal queries use `occurred_at`.

**Why the embedding service has a caching layer**
Identical text produces identical embeddings for a given model. Redis caches embeddings keyed by `sha256(model + taskType + text)`. Re-ingesting the same content costs zero API calls. TTL is 7 days — long enough to be useful, short enough to expire if models change.

**Why `void` on background embedding in `MemoryService.ingest()`**
The user gets a response as soon as the record is written (~5ms). Embedding computation (~200-500ms) happens asynchronously. The memory exists briefly without an embedding — it won't appear in similarity search during that window. This is the correct tradeoff for an ingestion API.

---

## Database Schema

Five tables. Every design decision has a reason — see the [schema SQL](packages/api/src/db/init/002_schema.sql) for inline comments.

| Table | Purpose |
|---|---|
| `users` | Identity — decoupled from auth via `external_id` |
| `memories` | Core table — content + `vector(1536)` embedding co-located for query efficiency |
| `memory_tags` | Separate table — optional, variable-length, only needed post-retrieval |
| `memory_images` | Separate table — image metadata only exists for image-type memories |
| `retrieval_logs` | Observability — every retrieval recorded for future quality analysis |

Critical indexes:

| Index | Type | Serves |
|---|---|---|
| `(user_id, occurred_at DESC)` | B-tree, partial | Timeline queries — most common read pattern |
| `embedding` (cosine) | HNSW | Similarity search — the hot path |
| `embedding_model` | B-tree, partial | Model migration queries |
| `memory_tags(name)` | B-tree | Tag-based filtering |

---

## Embedding Providers

The embedding service is fully provider-agnostic. Switch by changing one env var — no code changes.

| Provider | Model | Dimensions | Notes |
|---|---|---|---|
| `gemini` (default) | `text-embedding-004` | 1536 | Best quality, task-type aware |
| `openai` | `text-embedding-3-small` | 1536 | Good quality, native batch API |
| `ollama` | `nomic-embed-text` | 768 | Free, local, no API calls |

> **Note:** Ollama produces 768-dim vectors. If you start with Gemini (1536-dim) and switch to Ollama, you need a schema migration and full re-embedding. Standardize on one provider before ingesting significant data.

---

## License

MIT
