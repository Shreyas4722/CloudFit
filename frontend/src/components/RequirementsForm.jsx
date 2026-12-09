import React, { useState } from 'react';
import WeightSliders from './WeightSliders';
import { Sparkles, RotateCcw, Play } from 'lucide-react';

export const RequirementsForm = ({
  formData,
  templates,
  onChange,
  onWeightChange,
  onSubmit,
  onReset,
  onAiParse,
  isAiParsing,
  isSubmitting
}) => {
  const [nlText, setNlText] = useState('');

  const handleAiParseClick = async () => {
    if (!nlText.trim()) return;
    await onAiParse(nlText);
  };

  const handleTemplateSelect = (e) => {
    const templateId = e.target.value;
    if (!templateId) return;
    const t = templates.find((item) => item.id === templateId);
    if (t) {
      onChange({
        app: t.application_type,
        users: t.users_per_day,
        peak: t.peak_multiplier,
        db: t.database_gb,
        budget: t.budget_inr,
        avail: t.availability,
        sec: t.security_level,
        weights: t.weights || formData.weights
      });
    }
  };

  return (
    <form className="card" id="f" onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>
      <h2>Describe your project</h2>
      <label htmlFor="nl">Write it in plain English — the AI fills the form and analyses it</label>
      <textarea
        id="nl"
        rows="3"
        value={nlText}
        onChange={(e) => setNlText(e.target.value)}
        placeholder="e.g. We run an online fashion store, ~10k visitors a day, big spikes during sales, 500 GB database, need 99.9% uptime, budget ₹20,000/month"
      />
      <div className="btns">
        <button
          type="button"
          id="nlb"
          onClick={handleAiParseClick}
          disabled={isAiParsing || !nlText.trim()}
        >
          {isAiParsing ? (
            <>
              <div className="spinner" />
              <span>Analyzing description…</span>
            </>
          ) : (
            <>
              <Sparkles size={15} />
              <span>Analyse with AI</span>
            </>
          )}
        </button>
      </div>

      <div style={{ marginTop: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Requirements</h2>
        {templates && templates.length > 0 && (
          <select
            style={{ width: 'auto', padding: '4px 8px', fontSize: '12px' }}
            onChange={handleTemplateSelect}
            defaultValue=""
          >
            <option value="" disabled>Load preset...</option>
            {templates.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        )}
      </div>

      <label htmlFor="app">Application type</label>
      <select
        id="app"
        value={formData.app}
        onChange={(e) => onChange({ ...formData, app: e.target.value })}
      >
        <option value="ecom">E-commerce</option>
        <option value="saas">SaaS / web platform</option>
        <option value="mobile">Mobile app backend</option>
        <option value="erp">Enterprise ERP / internal tools</option>
        <option value="data">Data analytics</option>
        <option value="ml">AI / ML workloads</option>
        <option value="media">Video / media streaming</option>
      </select>

      <div className="row">
        <div>
          <label htmlFor="users">Users per day</label>
          <input
            id="users"
            type="number"
            min="100"
            value={formData.users}
            onChange={(e) => onChange({ ...formData, users: Number(e.target.value) })}
          />
        </div>
        <div>
          <label htmlFor="peak">Peak traffic (×)</label>
          <input
            id="peak"
            type="number"
            min="1"
            max="50"
            value={formData.peak}
            onChange={(e) => onChange({ ...formData, peak: Number(e.target.value) })}
          />
        </div>
      </div>

      <div className="row">
        <div>
          <label htmlFor="db">Database (GB)</label>
          <input
            id="db"
            type="number"
            min="1"
            value={formData.db}
            onChange={(e) => onChange({ ...formData, db: Number(e.target.value) })}
          />
        </div>
        <div>
          <label htmlFor="budget">Budget (₹/month)</label>
          <input
            id="budget"
            type="number"
            min="1000"
            value={formData.budget}
            onChange={(e) => onChange({ ...formData, budget: Number(e.target.value) })}
          />
        </div>
      </div>

      <div className="row">
        <div>
          <label htmlFor="avail">Availability</label>
          <select
            id="avail"
            value={formData.avail}
            onChange={(e) => onChange({ ...formData, avail: e.target.value })}
          >
            <option value="99.9">99.9%</option>
            <option value="99.95">99.95%</option>
            <option value="99.99">99.99%</option>
          </select>
        </div>
        <div>
          <label htmlFor="sec">Security level</label>
          <select
            id="sec"
            value={formData.sec}
            onChange={(e) => onChange({ ...formData, sec: Number(e.target.value) })}
          >
            <option value={0}>Basic</option>
            <option value={1}>Standard</option>
            <option value={2}>High (compliance)</option>
          </select>
        </div>
      </div>

      <h2 style={{ marginTop: '18px' }}>What matters most?</h2>
      <WeightSliders weights={formData.weights} onChange={onWeightChange} />

      <div className="btns">
        <button id="go" type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <div className="spinner" />
              <span>Calculating…</span>
            </>
          ) : (
            <>
              <Play size={15} />
              <span>Get recommendation</span>
            </>
          )}
        </button>
        <button className="g" type="button" id="ex" onClick={onReset}>
          <RotateCcw size={14} />
          <span>Reset example</span>
        </button>
      </div>
    </form>
  );
};

export default RequirementsForm;
