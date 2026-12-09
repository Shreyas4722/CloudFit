import {
  APPLICATION_TYPES,
  APPLICATION_AFFINITY,
  AVAILABILITY_MULTIPLIER,
  EFFECTIVE_SLA,
  SECURITY_MULTIPLIER,
  SECURITY_NAMES,
  DEFAULT_WEIGHTS
} from '../config/constants.js';

export function calculateRecommendation(requirements, providerCatalog) {
  const v = {
    app: requirements.app || 'ecom',
    u: Math.max(100, Number(requirements.users) || 10000),
    pk: Math.max(1, Math.min(50, Number(requirements.peak) || 5)),
    db: Math.max(1, Number(requirements.db) || 500),
    bd: Math.max(1000, Number(requirements.budget) || 20000),
    av: String(requirements.avail || '99.9'),
    sc: Math.max(0, Math.min(2, Number(requirements.sec) || 1))
  };

  const weights = {
    cost: Number(requirements.weights?.cost ?? DEFAULT_WEIGHTS.cost),
    perf: Number(requirements.weights?.perf ?? DEFAULT_WEIGHTS.perf),
    scal: Number(requirements.weights?.scal ?? DEFAULT_WEIGHTS.scal),
    sec: Number(requirements.weights?.sec ?? DEFAULT_WEIGHTS.sec),
    av: Number(requirements.weights?.av ?? DEFAULT_WEIGHTS.av)
  };

  const need = Math.ceil((v.u * v.pk) / 20000);
  const base = Math.max(2, Math.ceil(v.u / 20000));
  const extra = Math.max(0, need - base);

  const am = AVAILABILITY_MULTIPLIER[v.av] || 1.0;
  const sm = SECURITY_MULTIPLIER[v.sc] || 1.05;
  const stGB = v.db * 0.5;

  const res = Object.entries(providerCatalog).map(([k, p]) => {
    const b = {
      Compute: Math.round(p.c.cpu * (base + extra * 0.2) * am),
      Database: Math.round((p.c.db + v.db * p.c.gb) * am),
      Storage: Math.round(stGB * p.c.st),
      'Load balancer': Math.round(p.c.lb * am)
    };
    const sub = Object.values(b).reduce((acc, x) => acc + x, 0);
    b.Security = Math.round(sub * (sm - 1));
    const cost = Math.round(sub * sm);

    return {
      k,
      p,
      b,
      cost
    };
  });

  const minCost = Math.min(...res.map(r => r.cost));
  const tw = Object.values(weights).reduce((a, x) => a + x, 0) || 1;

  res.forEach(r => {
    const s = r.p.s;
    const avs = Math.min(10, s.av);
    r.sc = {
      cost: Math.min(10, (10 * minCost) / r.cost) * (r.cost > v.bd ? 0.6 : 1),
      perf: s.perf,
      scal: s.scal + (v.pk >= 8 && r.k === 'aws' ? 0.3 : 0),
      sec: s.sec + (v.sc === 2 && r.k === 'azure' ? 0.4 : 0),
      av: avs
    };

    const raw =
      (weights.cost * r.sc.cost +
        weights.perf * r.sc.perf +
        weights.scal * r.sc.scal +
        weights.sec * r.sc.sec +
        weights.av * r.sc.av) /
      tw;

    const affinity = APPLICATION_AFFINITY[v.app]?.[r.k] ?? 0.2;
    r.total = Math.min(10, +(raw + affinity * 0.4).toFixed(2));
    r.eff = EFFECTIVE_SLA[v.av] || 99.95;
    r.fit = r.cost <= v.bd;
  });

  res.sort((a, b) => b.total - a.total);

  const recommended = res[0];
  const cheapest = [...res].sort((a, b) => a.cost - b.cost)[0];
  const budgetDelta = v.bd - recommended.cost;

  const appName = APPLICATION_TYPES[v.app] || v.app;
  const securityName = SECURITY_NAMES[v.sc] || 'Standard';

  const why = [
    `Best weighted score (${recommended.total.toFixed(1)}/10) for a ${appName.toLowerCase()} given your priorities.`,
    recommended.fit
      ? `Estimated ₹${recommended.cost.toLocaleString('en-IN')}/month fits your ₹${v.bd.toLocaleString('en-IN')} budget${budgetDelta > 0 ? ` with ₹${budgetDelta.toLocaleString('en-IN')} to spare` : ''}.`
      : `Estimated ₹${recommended.cost.toLocaleString('en-IN')}/month is above your ₹${v.bd.toLocaleString('en-IN')} budget — consider reducing peak capacity, adjusting availability SLA, or using 1-year reserved instances.`,
    `Handles ${v.u.toLocaleString('en-IN')} users/day with ${v.pk}× peaks: ${base} baseline instance(s) scaling dynamically up to ${Math.max(base, need)}.`,
    `Meets the ${v.av}% availability target using multi-zone deployment${v.av === '99.99' ? ' and a fully managed HA failover database' : ''}.`,
    `${securityName} security: ${v.sc === 2 ? 'encryption, private VPC networking, audit logging and compliance tooling included.' : v.sc === 1 ? 'managed encryption, IAM and WAF recommended.' : 'default IAM and encryption at rest.'}`
  ];

  if (cheapest.k !== recommended.k) {
    why.push(
      `${cheapest.p.n} is cheaper (₹${cheapest.cost.toLocaleString('en-IN')}/month) but scores lower on your weighted priorities.`
    );
  }

  const tips = [];
  if (v.pk >= 5) tips.push('Use auto-scaling and a global CDN to absorb flash sale spikes.');
  if (v.db >= 300) tips.push('Add read replicas and automated daily snapshots for the large database.');
  if (v.u >= 50000) tips.push('Consider container orchestration (Kubernetes) and an in-memory caching layer such as Redis.');
  if (!recommended.fit) tips.push('Use committed-use or reserved instances to cut compute costs by up to 30–40%.');
  tips.push('Pricing estimates are indicative; verify against the provider’s live pricing calculator.');

  const architectureFlow = [
    { step: 'Edge / DNS', service: recommended.p.svc.CDN },
    { step: 'Ingress / LB', service: recommended.p.svc['Load balancer'] },
    { step: 'Compute Tier', service: recommended.p.svc.Compute },
    { step: 'Primary Database', service: recommended.p.svc.Database },
    { step: 'Blob Storage', service: recommended.p.svc.Storage }
  ];

  return {
    requirements: {
      ...v,
      appName,
      securityName,
      weights
    },
    capacity: {
      baseInstances: base,
      peakInstances: Math.max(base, need),
      extraInstances: extra
    },
    recommended: {
      providerId: recommended.k,
      providerName: recommended.p.n,
      score: recommended.total,
      monthlyCostINR: recommended.cost,
      withinBudget: recommended.fit,
      budgetSavingsINR: Math.max(0, budgetDelta),
      services: recommended.p.svc,
      costBreakdown: recommended.b,
      scores: recommended.sc,
      effectiveSla: recommended.eff
    },
    providerComparison: res.map(r => ({
      providerId: r.k,
      providerName: r.p.n,
      score: r.total,
      monthlyCostINR: r.cost,
      withinBudget: r.fit,
      scores: r.sc,
      costBreakdown: r.b
    })),
    why,
    tips,
    architectureFlow
  };
}
