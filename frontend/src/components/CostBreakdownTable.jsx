import React from 'react';
import { formatINR } from '../utils/formatters';

export const CostBreakdownTable = ({ recommended }) => {
  const breakdown = recommended.costBreakdown || {};
  const totalCost = recommended.monthlyCostINR || 1;

  return (
    <div className="card sc">
      <h2>Cost breakdown ({recommended.providerName})</h2>
      <table>
        <thead>
          <tr>
            <th>Resource Tier</th>
            <th>Monthly Cost</th>
            <th>Share of Budget</th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(breakdown).map(([tier, amount]) => {
            const pct = Math.min(100, (amount / totalCost) * 100);
            return (
              <tr key={tier}>
                <td>{tier}</td>
                <td>{formatINR(amount)}</td>
                <td>
                  <div className="bar" title={`${pct.toFixed(1)}%`}>
                    <i style={{ width: `${pct}%` }} />
                  </div>
                </td>
              </tr>
            );
          })}
          <tr>
            <th>Total</th>
            <th>{formatINR(totalCost)}</th>
            <th></th>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default CostBreakdownTable;
