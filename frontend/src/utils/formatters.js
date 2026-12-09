/**
 * Formatting and Helper Utilities
 */

export const formatINR = (value) => {
  if (value === null || value === undefined || isNaN(value)) return '₹0';
  return '₹' + Math.round(Number(value)).toLocaleString('en-IN');
};

export const getScoreLevel = (score) => {
  if (score >= 9.0) return 'Very high';
  if (score >= 8.5) return 'High';
  return 'Good';
};

export const generateReportText = (recommendation, aiVerdict) => {
  const { requirements, recommended, why } = recommendation;
  const app = requirements.appName || requirements.app;
  const users = Number(requirements.u).toLocaleString('en-IN');
  const db = requirements.db;
  const avail = requirements.av;
  const budget = formatINR(requirements.bd);
  const cost = formatINR(recommended.monthlyCostINR);

  let text = `CloudFit Enterprise Cloud Recommendation
Workload: ${app} | ${users} users/day | ${db} GB DB | ${avail}% SLA | Budget ${budget}
Recommended Provider: ${recommended.providerName} (Match Score: ${recommended.score}/10)
Estimated Monthly Cost: ${cost} (${recommended.withinBudget ? 'Within Budget' : 'Exceeds Budget'})

Configured Architecture Stack:
${Object.entries(recommended.services || {})
  .map(([k, v]) => `• ${k}: ${v}`)
  .join('\n')}

Key Reasons:
${(why || []).map(w => `• ${w}`).join('\n')}
`;

  if (aiVerdict) {
    text += `\nAI Architect Verdict: ${aiVerdict.pick} (${aiVerdict.confidence}% confidence)\n${aiVerdict.summary}\n`;
    if (aiVerdict.architecture && aiVerdict.architecture.length > 0) {
      text += '\nAI Recommended Layers:\n' + aiVerdict.architecture.map(a => `• ${a.layer}: ${a.service} (${a.why})`).join('\n') + '\n';
    }
  }

  return text;
};
