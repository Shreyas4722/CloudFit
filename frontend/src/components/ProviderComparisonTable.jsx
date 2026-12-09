import React from 'react';
import { formatINR } from '../utils/formatters';

const ScoreBar = ({ val }) => (
  <div className="bar" title={`${Number(val).toFixed(1)} / 10`}>
    <i style={{ width: `${Math.min(100, Math.max(0, val * 10))}%` }} />
  </div>
);

export const ProviderComparisonTable = ({ comparison, recommendedId }) => {
  return (
    <div className="card sc">
      <h2>Provider comparison</h2>
      <table>
        <thead>
          <tr>
            <th>Provider</th>
            <th>Score</th>
            <th>Monthly Cost</th>
            <th>Cost Fit</th>
            <th>Perf.</th>
            <th>Scale</th>
            <th>Security</th>
            <th>Avail.</th>
          </tr>
        </thead>
        <tbody>
          {comparison.map((item) => {
            const isBest = item.providerId === recommendedId;
            return (
              <tr key={item.providerId}>
                <td>
                  <b>{item.providerName}</b>
                  {isBest && <span className="tag">Best</span>}
                </td>
                <td>
                  <strong>{Number(item.score).toFixed(1)}</strong>
                </td>
                <td className={item.withinBudget ? 'ok' : 'bad'}>
                  {formatINR(item.monthlyCostINR)}
                </td>
                <td><ScoreBar val={item.scores?.cost || 0} /></td>
                <td><ScoreBar val={item.scores?.perf || 0} /></td>
                <td><ScoreBar val={item.scores?.scal || 0} /></td>
                <td><ScoreBar val={item.scores?.sec || 0} /></td>
                <td><ScoreBar val={item.scores?.av || 0} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default ProviderComparisonTable;
