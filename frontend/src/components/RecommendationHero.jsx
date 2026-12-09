import React, { useState } from 'react';
import { formatINR, getScoreLevel } from '../utils/formatters';
import { Copy, Printer, Check } from 'lucide-react';

export const RecommendationHero = ({
  recommendation,
  onCopyReport
}) => {
  const [copied, setCopied] = useState(false);
  const { recommended } = recommendation;

  const handleCopy = async () => {
    await onCopyReport();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="card hero">
      <h2>Recommended: {recommended.providerName}</h2>
      <div className="big">
        <b>
          {formatINR(recommended.monthlyCostINR)}
          <small style={{ fontSize: '14px', fontWeight: 400, marginLeft: '4px' }}>/month</small>
        </b>
        <span className={recommended.withinBudget ? 'ok' : 'bad'}>
          {recommended.withinBudget
            ? `✔ Within budget (${formatINR(recommended.budgetSavingsINR)} saved)`
            : '✘ Over budget'}
        </span>
      </div>

      <div className="kpis">
        <div className="kpi">
          <span>Scalability</span>
          <b>{getScoreLevel(recommended.scores?.scal || 9)}</b>
        </div>
        <div className="kpi">
          <span>Availability</span>
          <b>{recommended.effectiveSla}%</b>
        </div>
        <div className="kpi">
          <span>Performance</span>
          <b>{getScoreLevel(recommended.scores?.perf || 9)}</b>
        </div>
        <div className="kpi">
          <span>Security</span>
          <b>{getScoreLevel(recommended.scores?.sec || 9)}</b>
        </div>
        <div className="kpi">
          <span>Match score</span>
          <b>{Number(recommended.score).toFixed(1)} / 10</b>
        </div>
      </div>

      <div className="btns">
        <button className="g" id="cp" onClick={handleCopy} type="button">
          {copied ? <Check size={14} /> : <Copy size={14} />}
          <span>{copied ? 'Copied to clipboard' : 'Copy report'}</span>
        </button>
        <button className="g" onClick={handlePrint} type="button">
          <Printer size={14} />
          <span>Print / save PDF</span>
        </button>
      </div>
    </div>
  );
};

export default RecommendationHero;
