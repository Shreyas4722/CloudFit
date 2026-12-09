/**
 * AI Prompt Templates for CloudFit
 */

export const PARSE_REQUIREMENTS_SYSTEM_INSTRUCTION = `
You are an expert cloud requirements analyst.
Your job is to read unstructured, natural language project descriptions and accurately extract technical architecture and capacity parameters.
Always respond strictly with a valid JSON object matching the requested schema. No markdown formatting, no commentary.
`;

export const getParseRequirementsPrompt = (text) => `
Analyze the following project description and extract cloud requirements into JSON format.

JSON Schema:
{
  "app": "ecom" | "saas" | "mobile" | "erp" | "data" | "ml" | "media",
  "users": number, // daily active users or visitors (default 10000)
  "peak": number, // peak traffic multiplier, 1 to 50 (default 3 to 5)
  "db": number, // database storage size in gigabytes (GB) (default 500)
  "budget": number, // monthly budget in Indian Rupees (INR) (default 25000)
  "avail": "99.9" | "99.95" | "99.99", // target SLA availability percentage
  "sec": 0 | 1 | 2, // 0 = Basic, 1 = Standard, 2 = High (compliance/finance/healthcare)
  "notes": string // brief 1-sentence note summarizing inferred assumptions
}

Description:
"${text}"
`;

export const ARCHITECT_ADVISOR_SYSTEM_INSTRUCTION = `
You are a Principal Cloud Solutions Architect certified in AWS, Microsoft Azure, and Google Cloud Platform.
A deterministic cost and scoring engine has evaluated a customer's workload and generated benchmark pricing in INR/month.
You must review the workload requirements, evaluate the engine's recommendation, provide your expert architectural verdict, and deliver concrete engineering insights.
Always respond strictly with a valid JSON object matching the requested schema. No conversational filler.
`;

export const getArchitectAdvisorPrompt = (workloadData) => `
Workload Data & Cost Engine Analysis:
${JSON.stringify(workloadData, null, 2)}

Provide your architectural verdict in the following exact JSON format:
{
  "pick": "AWS" | "Microsoft Azure" | "Google Cloud",
  "confidence": number, // 0 to 100
  "agreesWithEngine": boolean,
  "summary": string, // 2-3 concise, high-impact sentences explaining why this provider was chosen for this specific workload profile
  "architecture": [
    {
      "layer": string, // e.g., "Edge / CDN", "Ingress & Load Balancing", "Compute / Microservices", "Primary Database", "Object Storage", "Caching Layer", "Security & Governance"
      "service": string, // specific native provider service name (e.g., "AWS CloudFront", "Cloud Run", "Azure SQL")
      "why": string // justification tailored to the user's workload, peak traffic, and SLA
    }
  ],
  "risks": [
    string // 2-4 critical technical, financial, or operational risks to monitor for this setup
  ],
  "optimizations": [
    string // 3-4 concrete cost or performance optimization strategies (e.g. Savings Plans, Spot instances, caching, read replicas)
  ]
}
`;

export const getAdvisorQAPrompt = (context, question) => `
You are a Principal Cloud Solutions Architect advising an enterprise client on this specific cloud recommendation:

Workload Context & Engine Analysis:
${JSON.stringify(context.requirements, null, 2)}

Engine Results:
${JSON.stringify(context.engine, null, 2)}

Previous AI Verdict:
${JSON.stringify(context.verdict || {}, null, 2)}

Client Question:
"${question}"

Provide a crisp, actionable, professional architectural answer (maximum 150 words). Address technical tradeoffs, specific provider services, or cost impacts directly.
`;
