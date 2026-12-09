import React from 'react';
import { formatINR } from '../utils/formatters';
import { X, Trash2, ArrowUpRight } from 'lucide-react';

export const HistoryDrawer = ({
  isOpen,
  onClose,
  history,
  onSelectHistory,
  onDeleteHistory
}) => {
  if (!isOpen) return null;

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <h2>Saved Analysis History</h2>
          <button type="button" className="g" onClick={onClose} style={{ padding: '4px' }}>
            <X size={18} />
          </button>
        </div>

        {(!history || history.length === 0) ? (
          <div style={{ padding: '20px 0', textAlign: 'center', color: 'var(--mut)' }}>
            No saved analyses found in the database yet. Run a recommendation to store history!
          </div>
        ) : (
          <div>
            {history.map((item) => (
              <div key={item.id} className="history-item">
                <div className="history-item-top">
                  <strong>{item.title}</strong>
                  <span className={`tag ${item.isWithinBudget ? 'ok' : 'bad'}`}>
                    {item.recommendedProvider}
                  </span>
                </div>
                <div style={{ fontSize: '12px', color: 'var(--mut)', marginBottom: '8px' }}>
                  {new Date(item.createdAt).toLocaleString()} • {item.usersPerDay.toLocaleString()} users • {formatINR(item.estimatedCostInr)}/mo
                </div>
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    className="g secondary"
                    style={{ fontSize: '11px', padding: '4px 8px' }}
                    onClick={() => onSelectHistory(item)}
                  >
                    <ArrowUpRight size={12} />
                    <span>Load</span>
                  </button>
                  <button
                    type="button"
                    className="g secondary"
                    style={{ fontSize: '11px', padding: '4px 8px', color: 'var(--bad)' }}
                    onClick={() => onDeleteHistory(item.id)}
                  >
                    <Trash2 size={12} />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default HistoryDrawer;
