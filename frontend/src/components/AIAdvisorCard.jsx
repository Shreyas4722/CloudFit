import React, { useState } from 'react';
import { Send, Bot, AlertTriangle, TrendingDown, Layers, HelpCircle } from 'lucide-react';

export const AIAdvisorCard = ({
  aiVerdict,
  isLoadingAdvice,
  onAskQuestion,
  isAsking
}) => {
  const [question, setQuestion] = useState('');
  const [advisorAnswer, setAdvisorAnswer] = useState('');
  const [lastQuestion, setLastQuestion] = useState('');

  const quickQuestions = [
    'What if traffic doubles?',
    'Why not Azure?',
    'How can we cut costs?'
  ];

  const handleAsk = async (qText) => {
    const query = qText || question;
    if (!query.trim()) return;

    setLastQuestion(query);
    try {
      const response = await onAskQuestion(query);
      setAdvisorAnswer(response.answer || 'No response received.');
    } catch (err) {
      setAdvisorAnswer('Error: Could not reach the AI advisor. ' + err.message);
    }
  };

  if (isLoadingAdvice) {
    return (
      <div className="card ai" id="ai">
        <h2>
          <Bot size={18} />
          <span>AI Cloud Solutions Architect</span>
        </h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 0' }}>
          <div className="spinner" style={{ borderColor: 'var(--ac) transparent var(--ac) transparent' }} />
          <span>Analysing workload parameters, SLA matrices and cost models…</span>
        </div>
      </div>
    );
  }

  if (!aiVerdict) {
    return (
      <div className="card ai" id="ai">
        <h2>
          <Bot size={18} />
          <span>AI Cloud Solutions Architect</span>
        </h2>
        <p style={{ color: 'var(--mut)' }}>
          Click "Get recommendation" or use the natural language box above to have the AI architect review these numbers, flag enterprise risks, and generate tailored cost savings.
        </p>
      </div>
    );
  }

  return (
    <div className="card ai" id="ai">
      <h2>
        <Bot size={18} />
        <span>
          AI Advisor’s Verdict: <strong>{aiVerdict.pick}</strong>
        </span>
        <span className="tag ok">{aiVerdict.confidence}% confident</span>
        {aiVerdict.source === 'gemini-ai' && (
          <span className="tag" style={{ background: '#7928ca22', color: '#a855f7' }}>
            Gemini LLM
          </span>
        )}
      </h2>

      <p style={{ marginTop: '8px', lineHeight: 1.6 }}>{aiVerdict.summary}</p>

      <p
        className={aiVerdict.agreesWithEngine ? 'ok' : 'bad'}
        style={{ marginTop: '10px', fontSize: '13px' }}
      >
        {aiVerdict.agreesWithEngine
          ? '✔ Agrees with mathematical scoring engine'
          : '⚠ Architectural considerations suggest alternative approach'}
      </p>

      {aiVerdict.architecture && aiVerdict.architecture.length > 0 && (
        <>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Layers size={14} />
            <span>AI-Designed Architecture Stack</span>
          </h3>
          <div>
            {aiVerdict.architecture.map((layer, idx) => (
              <div key={idx} className="a">
                <b>{layer.layer}</b>: {layer.service}
                <small>{layer.why}</small>
              </div>
            ))}
          </div>
        </>
      )}

      {aiVerdict.risks && aiVerdict.risks.length > 0 && (
        <>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--bad)' }}>
            <AlertTriangle size={14} />
            <span>Identified Workload Risks</span>
          </h3>
          <ul>
            {aiVerdict.risks.map((risk, idx) => (
              <li key={idx}>{risk}</li>
            ))}
          </ul>
        </>
      )}

      {aiVerdict.optimizations && aiVerdict.optimizations.length > 0 && (
        <>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--ok)' }}>
            <TrendingDown size={14} />
            <span>Actionable Cost Optimizations</span>
          </h3>
          <ul>
            {aiVerdict.optimizations.map((opt, idx) => (
              <li key={idx}>{opt}</li>
            ))}
          </ul>
        </>
      )}

      <h3 style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '18px' }}>
        <HelpCircle size={14} />
        <span>Ask the Architect Advisor</span>
      </h3>

      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '8px' }}>
        {quickQuestions.map((q) => (
          <button
            key={q}
            type="button"
            className="g secondary"
            style={{ fontSize: '11px', padding: '3px 8px' }}
            onClick={() => {
              setQuestion(q);
              handleAsk(q);
            }}
          >
            {q}
          </button>
        ))}
      </div>

      <div className="row" style={{ gridTemplateColumns: '1fr auto', gap: '8px' }}>
        <input
          id="aiq"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="e.g. What if traffic doubles? Why not Azure?"
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAsk();
            }
          }}
        />
        <button
          type="button"
          id="aib"
          onClick={() => handleAsk()}
          disabled={isAsking || !question.trim()}
        >
          {isAsking ? (
            <div className="spinner" />
          ) : (
            <>
              <Send size={13} />
              <span>Ask</span>
            </>
          )}
        </button>
      </div>

      {advisorAnswer && (
        <div className="ai-answer-box">
          <div style={{ fontSize: '11px', color: 'var(--mut)', marginBottom: '4px' }}>
            <strong>Q:</strong> {lastQuestion}
          </div>
          <div>{advisorAnswer}</div>
        </div>
      )}
    </div>
  );
};

export default AIAdvisorCard;
