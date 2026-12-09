import React from 'react';

const WEIGHT_CONFIG = [
  { key: 'cost', label: 'Cost' },
  { key: 'perf', label: 'Performance' },
  { key: 'scal', label: 'Scalability' },
  { key: 'sec', label: 'Security' },
  { key: 'av', label: 'Availability' }
];

export const WeightSliders = ({ weights, onChange }) => {
  return (
    <div className="weights-container">
      {WEIGHT_CONFIG.map(({ key, label }) => {
        const val = weights[key] ?? 3;
        return (
          <div key={key} style={{ marginBottom: '8px' }}>
            <label htmlFor={`w_${key}`}>
              {label}: <b id={`v_${key}`}>{val}</b>/5
            </label>
            <input
              type="range"
              id={`w_${key}`}
              min="1"
              max="5"
              value={val}
              onChange={(e) => onChange(key, parseInt(e.target.value, 10))}
            />
          </div>
        );
      })}
    </div>
  );
};

export default WeightSliders;
