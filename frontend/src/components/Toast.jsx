import React from 'react';

export const Toast = ({ message, type = 'info', onClose }) => {
  if (!message) return null;

  return (
    <div className="toast-container">
      <div className={`toast ${type === 'error' ? 'error' : ''}`} onClick={onClose}>
        <span>{message}</span>
      </div>
    </div>
  );
};

export default Toast;
