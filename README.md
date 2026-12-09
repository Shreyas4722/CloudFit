# CloudFit – Enterprise Full-Stack AI Cloud Service Recommender

CloudFit is an enterprise-grade full-stack platform designed to analyze workload specifications and provide automated, mathematically grounded cloud architecture recommendations comparing **AWS**, **Microsoft Azure**, and **Google Cloud Platform (GCP)**.

It pairs a deterministic multi-dimensional cost/scoring engine with an **AI Solutions Architect** (powered by Google Gemini with heuristic fallback) to validate capacities, detect risks, generate optimized architectures, and interactively consult in real time.

---

## Features

- **Multi-Cloud Cost Modeling**: Evaluates compute (EC2/VM/GCE), managed relational databases (RDS/Azure SQL/Cloud SQL), object storage (S3/Blob/GCS), load balancing, and compliance security multipliers.
- **AI Natural Language Extraction**: Paste unstructured requirements (e.g. *"We run an online store with 10k users, 5x peak, 500GB DB, budget ₹20k/mo"*) and have the AI parse and populate capacity parameters automatically.
- **AI Solutions Architect Review**: Generates a 7-layer architecture blueprint, enterprise workload risks, and actionable cost-reduction strategies.
- **Interactive Advisor Q&A**: Real-time consultation with the AI architect on situational questions (*"What if traffic doubles?", "Why not Azure?"*).
- **Persistent Analysis History**: Saves all calculated evaluations into a database (SQLite embedded by default, PostgreSQL supported) with reload and delete capabilities.
- **Enterprise Aesthetics**: Clean dark/light theme, real-time KPI score cards, interactive weight sliders, PDF export, and clipboard sharing.

---

## Technology Stack

- **Frontend**: React 19, Vite, Lucide Icons, Vanilla CSS Design System with CSS variables and responsive glassmorphism.
- **Backend**: Node.js, Express, ES Modules, Morgan Logger, CORS.
- **Database**:
  - Embedded zero-config **SQLite** (via `better-sqlite3`) for instant out-of-the-box local development.
  - Production **PostgreSQL** (via `pg` and `docker-compose.yml`) for scalable deployments.
- **AI Module**:
  - Google Gemini API (`@google/generative-ai` with `gemini-1.5-flash`).
  - Built-in intelligent heuristic cloud architect engine for 100% reliable zero-configuration fallback if an API key is not yet set.

---

## Folder Structure

```
cloudfit/
├── .env.example                # Environment configuration template
├── .env                        # Local active environment variables
├── .gitignore                  # Git ignore rules
├── docker-compose.yml          # Container configuration for PostgreSQL & Backend
├── package.json                # Workspace runner (concurrently launches full stack)
├── README.md                   # Project documentation
│
├── frontend/                   # React 19 + Vite Frontend
│   ├── public/
│   │   └── favicon.svg         # SVG Cloud icon
│   ├── src/
│   │   ├── components/         # Modular UI Components
│   │   │   ├── Header.jsx
│   │   │   ├── RequirementsForm.jsx
│   │   │   ├── WeightSliders.jsx
│   │   │   ├── RecommendationHero.jsx
│   │   │   ├── ArchitectureDiagram.jsx
│   │   │   ├── ProviderComparisonTable.jsx
│   │   │   ├── CostBreakdownTable.jsx
│   │   │   ├── AIAdvisorCard.jsx
│   │   │   ├── HistoryDrawer.jsx
│   │   │   └── Toast.jsx
│   │   ├── pages/
│   │   │   └── DashboardPage.jsx
│   │   ├── services/
│   │   │   └── api.js          # REST client wrapper
│   │   ├── styles/
│   │   │   └── index.css       # Complete design system & responsive styling
│   │   ├── utils/
│   │   │   └── formatters.js   # INR currency and report generators
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── vite.config.js          # Vite config with backend API proxy
│   └── package.json
│
├── backend/                    # Express REST API Server
│   ├── src/
│   │   ├── config/             # DB configuration and pricing constants
│   │   ├── controllers/        # Recommendation, AI, and Provider controllers
│   │   ├── middleware/         # Error handling, request validation, logging
│   │   ├── models/             # Recommendation, Provider, and Template data models
│   │   ├── routes/             # REST endpoints (/api/*)
│   │   ├── services/           # Business logic services
│   │   ├── utils/              # Scoring engine, mathematical formulas
│   │   └── server.js           # Server bootstrap
│   ├── Dockerfile
│   └── package.json
│
├── ai/                         # AI & LLM Service Module
│   ├── models/
│   │   └── llmAdapter.js       # Google Gemini LLM adapter with fallback
│   ├── prompts/
│   │   └── promptTemplates.js  # Few-shot prompts for extraction and architecture
│   ├── services/
│   │   └── aiService.js        # High-level AI orchestrator
│   └── README.md
│
└── database/                   # Persistence Layer
    ├── schema/
    │   └── postgres.sql        # Production PostgreSQL schema
    └── seed/
        ├── seed_data.json      # AWS, Azure, GCP pricing catalog and templates
        └── seed.js             # Database seeding script
```

---

## Installation

### Prerequisites
- Node.js >= 18 (Tested on v24.14.0)
- npm >= 9 (Tested on v11.9.0)

### 1. Clone & Install Dependencies
Run the unified installer from the project root:
```bash
npm run install:all
```

Or install individually:
```bash
# In project root
npm install

# In backend
cd backend && npm install && cd ..

# In frontend
cd frontend && npm install && cd ..
```

---

## Environment Variables

Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

| Variable | Description | Default |
|---|---|---|
| `PORT` | Backend server port | `5001` |
| `NODE_ENV` | Runtime environment (`development` / `production`) | `development` |
| `DATABASE_TYPE` | Database driver (`sqlite` or `postgres`) | `sqlite` |
| `DATABASE_URL` | PostgreSQL connection URL (when using postgres) | - |
| `GEMINI_API_KEY` | Google Gemini API key (optional, fallback active if blank) | - |
| `GEMINI_MODEL` | Gemini model variant | `gemini-1.5-flash` |
| `VITE_API_URL` | Backend URL accessed by frontend | `http://localhost:5001/api` |

---

## Database Setup

Initialize the embedded SQLite database and seed cloud provider pricing & sample workloads:

```bash
npm run seed
```

This generates `database/cloudfit.db` and loads the pricing catalog for AWS, Azure, and GCP.

*(Optional)* If using Docker PostgreSQL:
```bash
docker-compose up -d postgres
```

---

## AI Setup

CloudFit works immediately without any external API keys using its built-in heuristic architect engine.

To activate Google Gemini 1.5 Flash:
1. Obtain an API key from [Google AI Studio](https://aistudio.google.com/).
2. Add your key to `.env`:
   ```env
   GEMINI_API_KEY=AIzaSy...
   ```
3. Restart the server. The AI module will automatically detect the key and switch to live Gemini inference.

---

## Running the Project

### Option A: Start Both Frontend and Backend Concurrently (Recommended)
From the project root:
```bash
npm run dev
```

This launches:
- **Backend API Server**: `http://localhost:5001`
- **Frontend Web Application**: `http://localhost:5173`

### Option B: Start Services Individually
Terminal 1 (Backend):
```bash
cd backend
npm run dev
```

Terminal 2 (Frontend):
```bash
cd frontend
npm run dev
```

---

## Testing & Verification

1. **Verify Backend Health**:
   ```bash
   curl http://localhost:5001/api/health
   ```
2. **Test Scoring Calculation API**:
   ```bash
   curl -X POST http://localhost:5001/api/recommendations/calculate \
     -H "Content-Type: application/json" \
     -d '{"app":"ecom","users":10000,"peak":5,"db":500,"budget":20000,"avail":"99.9","sec":1}'
   ```
3. **Test AI Natural Language Parsing API**:
   ```bash
   curl -X POST http://localhost:5001/api/ai/parse-requirements \
     -H "Content-Type: application/json" \
     -d '{"prompt":"We run an online fashion store, 10k users, 5x peak, 500GB DB, budget ₹20k"}'
   ```
4. **Test Frontend UI**:
   Open `http://localhost:5173` in your browser. Verify interactive sliders, real-time calculations, natural language AI parsing, AI advisor verdicts, history drawer, and PDF export.

---

## Troubleshooting

- **Port 5000 in use**: On macOS, AirPlay Receiver frequently listens on port 5000. CloudFit is configured by default to use port `5001` to prevent this conflict.
- **AI responses using heuristic fallback**: If you haven't set `GEMINI_API_KEY` in `.env`, this is normal and expected. CloudFit will continue working normally.
- **Database resets**: To reset the database, delete `database/cloudfit.db` and run `npm run seed`.
