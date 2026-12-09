import db from '../config/database.js';

export const fallbackProviders = {
  aws: {
    n: 'AWS',
    c: { cpu: 3200, db: 4500, gb: 9.5, st: 1.9, lb: 1500 },
    s: { perf: 9, scal: 9.5, sec: 9, av: 9 },
    sla: { '99.9': 1, '99.95': 1, '99.99': 1 },
    svc: {
      Compute: 'Amazon EC2 + Auto Scaling',
      Database: 'Amazon RDS (Multi-AZ)',
      Storage: 'Amazon S3',
      'Load balancer': 'Elastic Load Balancer',
      Container: 'Amazon ECS / Fargate',
      CDN: 'CloudFront'
    }
  },
  azure: {
    n: 'Microsoft Azure',
    c: { cpu: 3300, db: 4700, gb: 10.0, st: 1.8, lb: 1400 },
    s: { perf: 8, scal: 8.5, sec: 9.5, av: 9 },
    sla: { '99.9': 1, '99.95': 1, '99.99': 1 },
    svc: {
      Compute: 'Azure Virtual Machines + VMSS',
      Database: 'Azure SQL Database',
      Storage: 'Azure Blob Storage',
      'Load balancer': 'Azure Load Balancer / App Gateway',
      Container: 'Azure Container Apps',
      CDN: 'Azure Front Door'
    }
  },
  gcp: {
    n: 'Google Cloud',
    c: { cpu: 2900, db: 4300, gb: 9.0, st: 1.7, lb: 1300 },
    s: { perf: 8.5, scal: 9, sec: 8.5, av: 8.5 },
    sla: { '99.9': 1, '99.95': 1, '99.99': 1 },
    svc: {
      Compute: 'Google Compute Engine + MIG',
      Database: 'Cloud SQL (HA)',
      Storage: 'Google Cloud Storage',
      'Load balancer': 'Cloud Load Balancing',
      Container: 'Cloud Run / GKE',
      CDN: 'Cloud CDN'
    }
  }
};

export class ProviderModel {
  static async getAll() {
    try {
      const rows = await db.query('SELECT * FROM cloud_providers ORDER BY id ASC');
      if (!rows || rows.length === 0) {
        return fallbackProviders;
      }

      const catalog = {};
      for (const row of rows) {
        const pricing = typeof row.pricing === 'string' ? JSON.parse(row.pricing) : row.pricing;
        const scores = typeof row.scores === 'string' ? JSON.parse(row.scores) : row.scores;
        const sla = typeof row.sla === 'string' ? JSON.parse(row.sla) : row.sla;
        const services = typeof row.services === 'string' ? JSON.parse(row.services) : row.services;

        catalog[row.id] = {
          n: row.name,
          c: pricing,
          s: scores,
          sla,
          svc: services
        };
      }
      return catalog;
    } catch (err) {
      console.warn('[ProviderModel] Error reading from DB, using fallback providers:', err.message);
      return fallbackProviders;
    }
  }

  static async getTemplates() {
    try {
      const rows = await db.query('SELECT * FROM workload_templates ORDER BY id ASC');
      return rows.map(r => ({
        ...r,
        weights: typeof r.weights === 'string' ? JSON.parse(r.weights) : r.weights
      }));
    } catch (err) {
      console.warn('[ProviderModel] Error reading templates:', err.message);
      return [];
    }
  }
}
