import React from 'react';
import { Moon, Sun, History, Cpu } from 'lucide-react';

export const Header = ({ theme, onToggleTheme, onOpenHistory, historyCount }) => {
  return (
    <header>
      <div className="brand">
        <div className="brand-icon">CF</div>
        <div>
          <h1>CloudFit</h1>
          <small>AI-based cloud service recommendation for enterprise applications</small>
        </div>
      </div>

      <div className="header-actions">
        <button
          type="button"
          className="g secondary"
          onClick={onOpenHistory}
          title="View saved recommendation history"
          aria-label="Saved recommendations"
        >
          <History size={16} />
          <span>History ({historyCount})</span>
        </button>

        <button
          type="button"
          className="g"
          id="theme"
          onClick={onToggleTheme}
          aria-label="Toggle theme"
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
        </button>
      </div>
    </header>
  );
};

export default Header;
