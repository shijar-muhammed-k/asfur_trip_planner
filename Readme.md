# Asfur Trip Planner

This initial setup runs the trip planner API, PostgreSQL and Redis locally with Docker Compose.

| Service | Technology | Purpose |
| --- | --- | --- |
| `api` | Python 3.14 and FastAPI (`fastapi[standard]`) | Serves the API with automatic reload during development |
| `db` | PostgreSQL 17 with pgvector (`pgvector/pgvector:pg17`) | Stores application data and supports vector columns |
| `redis` | Redis | Provides a cache for frequently requested data |

## Run locally

Build the API image and start all three services.

```bash
docker compose up --build -d
```

Open [Swagger UI](http://localhost:8000/docs) to explore the API. Use these commands to check container status and follow the API logs.

```bash
docker compose ps
docker compose logs -f web
```

To stop the services and keep the named volumes, run `docker compose down`.

## Vector support

When the PostgreSQL container initializes an empty data volume, it runs `init.sql` to enable pgvector in the application database.

```sql
CREATE EXTENSION IF NOT EXISTS vector;
```

The `vector` type can store embeddings alongside destination records. A planned recommendation feature will use similarity search to match destinations to travelers’ preferences. This initial setup only enables vector storage.