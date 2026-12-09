/**
 * CloudFit Core Configuration Constants
 */

export const APPLICATION_TYPES = {
  ecom: 'E-commerce',
  saas: 'SaaS / web platform',
  mobile: 'Mobile app backend',
  erp: 'Enterprise ERP / internal tools',
  data: 'Data analytics',
  ml: 'AI / ML workloads',
  media: 'Video / media streaming'
};

// Workload affinities per cloud provider
export const APPLICATION_AFFINITY = {
  ecom: { aws: 0.5, azure: 0.2, gcp: 0.2 },
  saas: { aws: 0.4, azure: 0.3, gcp: 0.3 },
  mobile: { aws: 0.3, azure: 0.1, gcp: 0.5 },
  erp: { aws: 0.2, azure: 0.7, gcp: 0.0 },
  data: { aws: 0.2, azure: 0.2, gcp: 0.7 },
  ml: { aws: 0.3, azure: 0.2, gcp: 0.7 },
  media: { aws: 0.6, azure: 0.3, gcp: 0.2 }
};

// Availability multipliers
export const AVAILABILITY_MULTIPLIER = {
  '99.9': 1.0,
  '99.95': 1.3,
  '99.99': 1.7
};

// Effective SLA display
export const EFFECTIVE_SLA = {
  '99.9': 99.95,
  '99.95': 99.97,
  '99.99': 99.99
};

// Security multipliers (0: Basic, 1: Standard, 2: High)
export const SECURITY_MULTIPLIER = [1.0, 1.05, 1.15];
export const SECURITY_NAMES = ['Basic', 'Standard', 'High (Compliance)'];

// Default criteria weights
export const DEFAULT_WEIGHTS = {
  cost: 5,
  perf: 3,
  scal: 4,
  sec: 3,
  av: 3
};
