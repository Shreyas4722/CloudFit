# CloudFit AI Module (`ai/`)

The CloudFit AI module provides enterprise cloud architecture analysis, natural language requirement extraction, and interactive cloud consulting.

## Architecture

```
Frontend (React + Vite)
    ↓
Backend API (/api/ai/*)
    ↓
AI Service Layer (`ai/services/aiService.js`)
    ↓
AI Model Adapter (`ai/models/llmAdapter.js`)
    ↓
Google Gemini LLM (`gemini-1.5-flash`) OR Heuristic Cloud Architect Engine
```

## Features

1. **Natural Language Requirement Extraction (`/api/ai/parse-requirements`)**:
   - Takes unstructured business/product specifications (e.g. *"We run an online fashion store, ~10k visitors a day, big spikes during sales, 500 GB database, need 99.9% uptime, budget ₹20,000/month"*).
   - Extracts structured parameters: `app`, `users`, `peak`, `db`, `budget`, `avail`, `sec`.

2. **Enterprise Cloud Architect Review (`/api/ai/advise`)**:
   - Synthesizes workload parameters and deterministic multi-cloud cost benchmarks.
   - Evaluates whether to agree or deviate from the mathematical scoring engine.
   - Recommends an end-to-end 7-tier cloud architecture (CDN, ALB, Compute, Managed DB, Object Store, Cache, Security).
   - Flags workload-specific technical, operational, and financial risks.
   - Recommends concrete cost optimization actions (Savings Plans, lifecycle policies, caching).

3. **Interactive Architectural Q&A (`/api/ai/ask`)**:
   - Allows users to ask situational questions (*"What if traffic doubles?", "Why not Azure?", "How can we cut costs?"*).
   - Returns concise, professional, architectural guidance contextualized with the active calculation.

## Configuration

To activate live Google Gemini models, provide an API key in your `.env`:

```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-1.5-flash
```

If no API key is configured, CloudFit's built-in intelligent heuristic engine transparently takes over, ensuring 100% operational reliability without crashes or mock placeholders.
