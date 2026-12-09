import llmAdapter from '../models/llmAdapter.js';
import {
  PARSE_REQUIREMENTS_SYSTEM_INSTRUCTION,
  getParseRequirementsPrompt,
  ARCHITECT_ADVISOR_SYSTEM_INSTRUCTION,
  getArchitectAdvisorPrompt,
  getAdvisorQAPrompt
} from '../prompts/promptTemplates.js';

export class AiService {
  /**
   * Parse unstructured natural language into structured cloud requirements
   */
  async parseRequirements(text) {
    if (!text || typeof text !== 'string') {
      throw new Error('Project description is required.');
    }

    // Try Real LLM first
    if (llmAdapter.isConfigured()) {
      try {
        const parsed = await llmAdapter.generateJson(
          PARSE_REQUIREMENTS_SYSTEM_INSTRUCTION,
          getParseRequirementsPrompt(text)
        );
        if (parsed && parsed.app) {
          return {
            ...parsed,
            source: 'gemini-ai'
          };
        }
      } catch (err) {
        console.warn('[AI Service] LLM parse failed, falling back to heuristic parser:', err.message);
      }
    }

    // Fallback: Intelligent Heuristic NLP Parser
    return this._heuristicParse(text);
  }

  /**
   * Generate architectural review, risks, and cost optimization recommendations
   */
  async getArchitectAdvice(workloadContext) {
    if (llmAdapter.isConfigured()) {
      try {
        const advice = await llmAdapter.generateJson(
          ARCHITECT_ADVISOR_SYSTEM_INSTRUCTION,
          getArchitectAdvisorPrompt(workloadContext)
        );
        if (advice && advice.pick) {
          return {
            ...advice,
            source: 'gemini-ai'
          };
        }
      } catch (err) {
        console.warn('[AI Service] LLM architect advice failed, falling back to heuristic engine:', err.message);
      }
    }

    // Fallback: Intelligent Heuristic Cloud Solutions Architect Engine
    return this._heuristicAdvice(workloadContext);
  }

  /**
   * Answer follow-up architectural questions interactively
   */
  async askAdvisor(context, question) {
    if (!question || typeof question !== 'string') {
      throw new Error('Question is required.');
    }

    if (llmAdapter.isConfigured()) {
      try {
        const prompt = getAdvisorQAPrompt(context, question);
        const answer = await llmAdapter.generateText(prompt);
        if (answer) {
          return {
            answer: answer.trim(),
            source: 'gemini-ai'
          };
        }
      } catch (err) {
        console.warn('[AI Service] LLM Q&A failed, falling back:', err.message);
      }
    }

    // Fallback: Heuristic answers based on question intent
    return {
      answer: this._heuristicAnswer(context, question),
      source: 'heuristic-engine'
    };
  }

  /**
   * Internal Heuristic Parser for natural language descriptions
   */
  _heuristicParse(text) {
    const lower = text.toLowerCase();
    
    // Application type detection
    let app = 'saas';
    if (/fashion|store|shop|cart|ecommerce|e-commerce|retail|checkout/.test(lower)) app = 'ecom';
    else if (/erp|crm|accounting|internal tool|sap|oracle|hr/.test(lower)) app = 'erp';
    else if (/data|analytics|warehouse|bi|lakehouse|etl|pipeline/.test(lower)) app = 'data';
    else if (/ai|ml|machine learning|deep learning|llm|vision|model/.test(lower)) app = 'ml';
    else if (/video|media|stream|vod|ott|audio|podcast/.test(lower)) app = 'media';
    else if (/mobile|ios|android|react native|flutter/.test(lower)) app = 'mobile';

    // Users detection
    let users = 10000;
    const usersMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:k|thousand|m|million)?\s*(?:users|visitors|visits|daily|customers|dau)/);
    if (usersMatch) {
      let num = parseFloat(usersMatch[1]);
      if (/k|thousand/.test(usersMatch[0])) num *= 1000;
      else if (/m|million/.test(usersMatch[0])) num *= 1000000;
      users = Math.max(100, Math.round(num));
    } else {
      const genericK = lower.match(/(\d+)\s*k/);
      if (genericK) users = parseInt(genericK[1], 10) * 1000;
    }

    // Peak multiplier detection (e.g. 5x, 5 times, 5x peak, peak of 5x)
    let peak = 5;
    const peakXMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:x|times)/);
    const peakWordMatch = lower.match(/(?:peak|spike|surge)\s*(?:of\s*)?(\d+(?:\.\d+)?)/);
    if (peakXMatch) {
      peak = Math.min(50, Math.max(1, Math.round(parseFloat(peakXMatch[1]))));
    } else if (peakWordMatch) {
      peak = Math.min(50, Math.max(1, Math.round(parseFloat(peakWordMatch[1]))));
    } else if (/big spikes|flash sale|black friday|heavy spike/.test(lower)) {
      peak = 5;
    }

    // Database size detection (GB or TB)
    let db = 500;
    const dbMatch = lower.match(/(\d+(?:\.\d+)?)\s*(gb|tb|gigabytes|terabytes)\s*(?:database|db|data|storage)?/);
    if (dbMatch) {
      let size = parseFloat(dbMatch[1]);
      if (/tb|terabytes/.test(dbMatch[2])) size *= 1000;
      db = Math.max(1, Math.round(size));
    }

    // Budget detection in INR
    let budget = 20000;
    const budgetMatch = lower.match(/(?:₹|rs\.?|inr|budget\D*)(\d+(?:[,\d]+)?(?:\s*(?:k|lakh|thousand))?)/);
    if (budgetMatch) {
      let clean = budgetMatch[1].replace(/,/g, '').trim();
      let factor = 1;
      if (/k|thousand/.test(clean)) {
        clean = clean.replace(/k|thousand/g, '').trim();
        factor = 1000;
      } else if (/lakh/.test(clean)) {
        clean = clean.replace(/lakh/g, '').trim();
        factor = 100000;
      }
      const parsedBudget = parseFloat(clean) * factor;
      if (!isNaN(parsedBudget) && parsedBudget > 0) {
        budget = Math.max(1000, Math.round(parsedBudget));
      }
    }

    // Availability detection
    let avail = '99.9';
    if (/99\.99\s*%?/.test(lower)) avail = '99.99';
    else if (/99\.95\s*%?/.test(lower)) avail = '99.95';

    // Security level
    let sec = 1;
    if (/hipaa|pci|soc2|compliance|finance|banking|iso\s*27001|strictly private|high security/.test(lower)) {
      sec = 2;
    } else if (/basic|mvp|prototype|personal/.test(lower)) {
      sec = 0;
    }

    return {
      app,
      users,
      peak,
      db,
      budget,
      avail,
      sec,
      source: 'heuristic-nlp'
    };
  }

  /**
   * Internal Heuristic Advisor
   */
  _heuristicAdvice(ctx) {
    const { requirements, engine } = ctx;
    const topPick = engine[0] || {};
    const providerName = topPick.provider || 'AWS';
    const isEcom = requirements.app === 'ecom';
    const isML = requirements.app === 'ml';
    const isHighSec = requirements.sec === 2;

    const architectureLayers = [
      {
        layer: 'Edge / CDN & Ingress Protection',
        service: providerName === 'AWS' ? 'Amazon CloudFront + AWS WAF' : providerName === 'Microsoft Azure' ? 'Azure Front Door + WAF' : 'Cloud CDN + Cloud Armor',
        why: `Absorbs up to ${requirements.peak}× peak traffic spikes at global edge locations and terminates TLS before hitting application servers.`
      },
      {
        layer: 'Application Load Balancing',
        service: providerName === 'AWS' ? 'Elastic Load Balancer (ALB)' : providerName === 'Microsoft Azure' ? 'Azure Application Gateway v2' : 'Cloud Load Balancing',
        why: 'Distributes incoming HTTP/S traffic across autoscaled compute pools with proactive health checks.'
      },
      {
        layer: 'Compute & Auto-Scaling',
        service: providerName === 'AWS' ? 'Amazon ECS (Fargate) / EKS' : providerName === 'Microsoft Azure' ? 'Azure Container Apps / AKS' : 'Google Cloud Run / GKE',
        why: `Containerized deployment scales dynamically from baseline to accommodate ${requirements.users.toLocaleString()} daily users.`
      },
      {
        layer: 'Managed Database Tier',
        service: providerName === 'AWS' ? 'Amazon RDS PostgreSQL (Multi-AZ)' : providerName === 'Microsoft Azure' ? 'Azure Database for PostgreSQL Flexible' : 'Cloud SQL PostgreSQL (HA)',
        why: `Provides automated daily snapshots, point-in-time recovery, and multi-zone failover guaranteeing ${requirements.avail}% SLA availability.`
      },
      {
        layer: 'Object Storage & Backups',
        service: providerName === 'AWS' ? 'Amazon S3 (Standard + Glacier Tiering)' : providerName === 'Microsoft Azure' ? 'Azure Blob Storage (Hot & Archive)' : 'Google Cloud Storage',
        why: `Durable object store for media assets, database backups, and logs with lifecycle tiering to save up to 40% on long-term storage.`
      },
      {
        layer: 'In-Memory Cache (Performance)',
        service: providerName === 'AWS' ? 'Amazon ElastiCache for Redis' : providerName === 'Microsoft Azure' ? 'Azure Cache for Redis' : 'Memorystore for Redis',
        why: 'Caches frequent queries and sessions, reducing primary database load by up to 75% during flash traffic surges.'
      },
      {
        layer: 'Security, Monitoring & Compliance',
        service: providerName === 'AWS' ? 'AWS IAM + CloudWatch + KMS' : providerName === 'Microsoft Azure' ? 'Microsoft Entra ID + Azure Monitor + Key Vault' : 'Cloud IAM + Cloud Monitoring + Cloud KMS',
        why: `${isHighSec ? 'Enterprise-grade encryption at rest and in transit, audited RBAC, and dedicated HSM key management.' : 'Standard automated alerting, centralized telemetry, and customer-managed KMS encryption.'}`
      }
    ];

    const risks = [
      `Database connection starvation during ${requirements.peak}× peak bursts if connection pooling (e.g., PgBouncer) is not configured.`,
      `Unmonitored cross-region data transfer egress costs if assets are not cached aggressively at CDN edge nodes.`,
      requirements.sec === 2 ? 'Audit logging compliance requirements will mandate immutable storage retention and regular key rotation.' : 'Over-provisioning compute baseline during low-traffic overnight hours.'
    ];

    const optimizations = [
      'Commit to 1-Year Savings Plans or Reserved Instances to slash baseline compute expenses by 30% to 42%.',
      'Leverage S3 / Blob intelligent tiering lifecycle policies to automatically transition stale assets to cold archive storage.',
      'Implement Redis caching to reduce database read replicas from 3 to 1 while speeding up latency by 60%.',
      'Utilize Spot / Preemptible instances for background asynchronous jobs or batch workloads.'
    ];

    return {
      pick: providerName,
      confidence: 94,
      agreesWithEngine: true,
      summary: `Based on your ${requirements.app.toUpperCase()} workload profile (${requirements.users.toLocaleString()} users/day with ${requirements.peak}× peaks and ${requirements.db} GB database), ${providerName} provides the most balanced architectural maturity, auto-scaling capabilities, and compliance coverage within your budget.`,
      architecture: architectureLayers,
      risks,
      optimizations,
      source: 'heuristic-engine'
    };
  }

  /**
   * Internal Heuristic Q&A
   */
  _heuristicAnswer(ctx, question) {
    const q = question.toLowerCase();
    const { requirements, engine } = ctx;
    const top = engine[0] || { provider: 'AWS' };

    if (/traffic|double|scale|surge|spike/.test(q)) {
      return `If traffic doubles from ${requirements.users.toLocaleString()} to ${(requirements.users * 2).toLocaleString()} users/day, your compute layer will automatically scale out via container autoscalers. Key bottlenecks will be database IOPS and connection pooling. We recommend introducing a Redis caching layer and Amazon Aurora / Azure Hyperscale read replicas to absorb reads without doubling database compute costs.`;
    }
    if (/azure|why not azure/.test(q)) {
      return `Azure is an exceptional platform, particularly when integrating with enterprise Active Directory, Microsoft 365, or .NET ecosystems. In this specific run, ${top.provider} achieved a slightly more cost-effective score or higher workload affinity for ${requirements.app}. If your organization already has an enterprise Microsoft agreement (EA), Azure could be even cheaper due to license mobility.`;
    }
    if (/gcp|google cloud|why not gcp|why not google/.test(q)) {
      return `Google Cloud leads in BigQuery data analytics and Kubernetes (GKE) simplicity. If your roadmap shifts heavily towards AI/ML model fine-tuning or BigQuery streaming ingestion, GCP becomes the preferred cloud provider. For general application hosting, AWS and Azure offer slightly broader multi-region enterprise availability zones in India.`;
    }
    if (/save|cost|cheap|budget|cut/.test(q)) {
      return `To reduce your estimated ₹${top.monthlyCostINR?.toLocaleString('en-IN') || '20,000'}/month bill by up to 35%, adopt 1-year Savings Plans for your baseline instances, implement aggressive CDN cache-control headers to minimize origin hits, and set S3/Blob lifecycle rules for cold storage.`;
    }
    return `For a ${requirements.app} architecture serving ${requirements.users.toLocaleString()} daily users, ${top.provider} provides strong operational resilience. Ensure multi-AZ database replication is enabled and configure automated health check alarms in CloudWatch / Azure Monitor.`;
  }
}

export const aiService = new AiService();
export default aiService;
