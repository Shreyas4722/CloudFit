# CloudFit Backend (`backend/`)

Production Express & Node.js REST API service for CloudFit.

## Features

- **Multi-Cloud Scoring Engine**: Calculates compute, database, storage, bandwidth, and security costs across AWS, Microsoft Azure, and Google Cloud with workload affinity matrices.
- **Persistent Database Layer**: Supports embedded zero-configuration SQLite for instant local dev and production PostgreSQL with transaction isolation.
- **AI Orchestration**: Proxies and formats prompts to the AI module without exposing keys to the browser.
- **Clean Architecture**: Separation of routes, controllers, models, middleware, and services.

## Available Endpoints

### 1. Health & Status
- `GET /api/health`: Returns server status, database health, and AI provider status.

### 2. Recommendations
- `POST /api/recommendations/calculate`: Evaluates workload inputs against provider catalogs and persists record.
  ```json
  {
    "app": "ecom",
    "users": 10000,
    "peak": 5,
    "db": 500,
    "budget": 20000,
    "avail": "99.9",
    "sec": 1,
    "weights": { "cost": 5, "perf": 3, "scal": 4, "sec": 3, "av": 3 }
  }
  ```
- `GET /api/recommendations/history`: Retrieves saved historical recommendation runs.
- `GET /api/recommendations/:id`: Fetches detailed report by ID.
- `DELETE /api/recommendations/:id`: Removes saved report.

### 3. AI Services
- `POST /api/ai/parse-requirements`: Natural language prompt extractor.
  ```json
  { "prompt": "We run an online store with 15k users and 3x peaks..." }
  ```
- `POST /api/ai/advise`: Generates 7-tier architecture blueprint, enterprise risks, and cost savings.
- `POST /api/ai/ask`: Context-aware Q&A consultation with the AI architect.
  ```json
  { "question": "What if our traffic surges 10x?", "context": { ... } }
  ```

### 4. Provider Catalog
- `GET /api/providers/catalog`: Retrieves cloud baseline pricing formulas and starter workload benchmarks.

## Environment Variables

See `.env.example` in the project root:
- `PORT`: Server port (default 5001)
- `DATABASE_URL`: PostgreSQL connection string (optional)
- `GEMINI_API_KEY`: Google Gemini API key
- `GEMINI_MODEL`: Model name (default `gemini-1.5-flash`)
