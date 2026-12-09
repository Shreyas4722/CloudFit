# CloudFit Frontend (`frontend/`)

Modern React 19 + Vite frontend interface for the CloudFit Enterprise Cloud Service Recommender.

## Key Features

- **Dynamic Interactive Dashboard**: Real-time multi-cloud cost modeling with instant updates across AWS, Azure, and Google Cloud.
- **AI Architect Card**: Natural language requirement parser and LLM cloud solutions architect review with 7-layer design, risk analysis, and interactive Q&A.
- **Enterprise Design System**: Clean typography, glassmorphism card elevation, dark/light theme switching, and responsive mobile/desktop layouts.
- **Persistent Saved History**: Slide-over drawer to browse, reload, and manage past workload analyses stored in the backend database.
- **Print & PDF Export**: Clean, paper-optimized print styles for enterprise cloud proposals.

## Running Locally

```bash
cd frontend
npm install
npm run dev
```

The frontend will run on `http://localhost:5173` and proxy requests to `http://localhost:5001`.
