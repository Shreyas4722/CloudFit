import React from 'react';

export const ArchitectureDiagram = ({ recommendation }) => {
  const { recommended, architectureFlow } = recommendation;
  const services = recommended.services || {};

  return (
    <div className="card">
      <h2>Recommended architecture</h2>
      <div className="arch">
        {(architectureFlow || []).map((step, idx) => (
          <React.Fragment key={step.step}>
            <span title={step.step}>
              <strong>{step.step}:</strong> {step.service}
            </span>
            {idx < architectureFlow.length - 1 && <em>→</em>}
          </React.Fragment>
        ))}
      </div>

      <div className="svc" style={{ marginTop: '16px' }}>
        {Object.entries(services).map(([key, name]) => (
          <div key={key}>
            <small>{key}</small>
            <b>{name}</b>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ArchitectureDiagram;
