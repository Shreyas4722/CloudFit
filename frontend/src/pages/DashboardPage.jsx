import React, { useState, useEffect, useCallback } from 'react';
import Header from '../components/Header';
import RequirementsForm from '../components/RequirementsForm';
import RecommendationHero from '../components/RecommendationHero';
import ArchitectureDiagram from '../components/ArchitectureDiagram';
import ProviderComparisonTable from '../components/ProviderComparisonTable';
import CostBreakdownTable from '../components/CostBreakdownTable';
import AIAdvisorCard from '../components/AIAdvisorCard';
import HistoryDrawer from '../components/HistoryDrawer';
import Toast from '../components/Toast';
import api from '../services/api';
import { generateReportText } from '../utils/formatters';

const DEFAULT_FORM_DATA = {
  app: 'ecom',
  users: 10000,
  peak: 5,
  db: 500,
  budget: 20000,
  avail: '99.9',
  sec: 1,
  weights: {
    cost: 5,
    perf: 3,
    scal: 4,
    sec: 3,
    av: 3
  }
};

export const DashboardPage = () => {
  const [formData, setFormData] = useState(DEFAULT_FORM_DATA);
  const [recommendation, setRecommendation] = useState(null);
  const [aiVerdict, setAiVerdict] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [history, setHistory] = useState([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAiParsing, setIsAiParsing] = useState(false);
  const [isLoadingAdvice, setIsLoadingAdvice] = useState(false);
  const [isAsking, setIsAsking] = useState(false);

  const [toast, setToast] = useState(null);

  // Theme Management
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('cloudfit_theme') || 'system';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.dataset.theme = 'dark';
    } else if (theme === 'light') {
      root.dataset.theme = 'light';
    } else {
      delete root.dataset.theme;
    }
    localStorage.setItem('cloudfit_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Fetch initial catalog & history
  useEffect(() => {
    async function init() {
      try {
        const catRes = await api.getCatalog();
        if (catRes.data?.templates) {
          setTemplates(catRes.data.templates);
        }
      } catch (err) {
        console.warn('Could not load provider templates:', err.message);
      }

      try {
        const histRes = await api.getHistory();
        if (histRes.data) {
          setHistory(histRes.data);
        }
      } catch (err) {
        console.warn('Could not load history:', err.message);
      }
    }
    init();
  }, []);

  // Main calculation handler
  const handleCalculate = useCallback(async (customPayload = null, triggerAi = true) => {
    const payload = customPayload || formData;
    setIsSubmitting(true);

    try {
      const res = await api.calculate({
        requirements: payload,
        title: `${payload.app?.toUpperCase() || 'Cloud'} Workload Analysis`
      });

      const calcData = res.data;
      setRecommendation(calcData);

      // Refresh history list
      api.getHistory().then((h) => {
        if (h.data) setHistory(h.data);
      }).catch(() => {});

      if (triggerAi) {
        setIsLoadingAdvice(true);
        try {
          const adviceRes = await api.getArchitectAdvice({
            requirements: calcData.requirements,
            engine: calcData.providerComparison,
            recommendationId: calcData.id
          });
          setAiVerdict(adviceRes.data);
        } catch (aiErr) {
          console.warn('AI advice failed:', aiErr);
          showToast('AI advisor is currently running in local scoring mode.', 'info');
        } finally {
          setIsLoadingAdvice(false);
        }
      }
    } catch (err) {
      showToast(err.message || 'Calculation error occurred.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  }, [formData]);

  // Initial calculation on mount
  useEffect(() => {
    handleCalculate(DEFAULT_FORM_DATA, true);
  }, []);

  // Natural Language AI extraction handler
  const handleAiParse = async (promptText) => {
    setIsAiParsing(true);
    try {
      const res = await api.parseRequirements(promptText);
      const parsed = res.data;

      const updatedForm = {
        app: parsed.app || formData.app,
        users: parsed.users || formData.users,
        peak: parsed.peak || formData.peak,
        db: parsed.db || formData.db,
        budget: parsed.budget || formData.budget,
        avail: parsed.avail || formData.avail,
        sec: parsed.sec !== undefined ? parsed.sec : formData.sec,
        weights: formData.weights
      };

      setFormData(updatedForm);
      showToast('Requirements extracted by AI!', 'info');
      await handleCalculate(updatedForm, true);
    } catch (err) {
      showToast('AI Parse error: ' + (err.message || 'Failed to extract requirements.'), 'error');
    } finally {
      setIsAiParsing(false);
    }
  };

  const handleAskAdvisor = async (question) => {
    if (!recommendation) throw new Error('Run recommendation first.');
    setIsAsking(true);
    try {
      const res = await api.askAdvisor(
        {
          requirements: recommendation.requirements,
          engine: recommendation.providerComparison,
          verdict: aiVerdict
        },
        question
      );
      return res.data;
    } finally {
      setIsAsking(false);
    }
  };

  const handleCopyReport = async () => {
    if (!recommendation) return;
    const reportText = generateReportText(recommendation, aiVerdict);
    try {
      await navigator.clipboard.writeText(reportText);
      showToast('Report copied to clipboard!');
    } catch {
      showToast('Clipboard access denied.', 'error');
    }
  };

  const handleSelectHistory = (historyItem) => {
    const loadedForm = {
      app: historyItem.applicationType,
      users: historyItem.usersPerDay,
      peak: historyItem.peakMultiplier,
      db: historyItem.databaseGb,
      budget: historyItem.budgetInr,
      avail: historyItem.availability,
      sec: historyItem.securityLevel,
      weights: historyItem.weights || formData.weights
    };
    setFormData(loadedForm);
    setIsHistoryOpen(false);
    handleCalculate(loadedForm, true);
    showToast(`Loaded ${historyItem.title}`);
  };

  const handleDeleteHistory = async (id) => {
    try {
      await api.deleteHistory(id);
      setHistory((prev) => prev.filter((item) => item.id !== id));
      showToast('Record deleted.');
    } catch (err) {
      showToast('Could not delete record.', 'error');
    }
  };

  const handleWeightChange = (key, val) => {
    setFormData((prev) => ({
      ...prev,
      weights: {
        ...prev.weights,
        [key]: val
      }
    }));
  };

  const handleReset = () => {
    setFormData(DEFAULT_FORM_DATA);
    handleCalculate(DEFAULT_FORM_DATA, true);
    showToast('Reset to default example.');
  };

  return (
    <>
      <Header
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenHistory={() => setIsHistoryOpen(true)}
        historyCount={history.length}
      />

      <main>
        <RequirementsForm
          formData={formData}
          templates={templates}
          onChange={setFormData}
          onWeightChange={handleWeightChange}
          onSubmit={() => handleCalculate(formData, true)}
          onReset={handleReset}
          onAiParse={handleAiParse}
          isAiParsing={isAiParsing}
          isSubmitting={isSubmitting}
        />

        <section id="out">
          {recommendation ? (
            <>
              <RecommendationHero
                recommendation={recommendation}
                onCopyReport={handleCopyReport}
              />

              <ArchitectureDiagram recommendation={recommendation} />

              <div className="card">
                <h2>Why this recommendation</h2>
                <ul>
                  {(recommendation.why || []).map((w, idx) => (
                    <li key={idx}>{w}</li>
                  ))}
                </ul>

                <h2 style={{ marginTop: '16px' }}>Architectural Tips</h2>
                <ul>
                  {(recommendation.tips || []).map((t, idx) => (
                    <li key={idx}>{t}</li>
                  ))}
                </ul>
              </div>

              <ProviderComparisonTable
                comparison={recommendation.providerComparison}
                recommendedId={recommendation.recommended.providerId}
              />

              <CostBreakdownTable recommended={recommendation.recommended} />

              <AIAdvisorCard
                aiVerdict={aiVerdict}
                isLoadingAdvice={isLoadingAdvice}
                onAskQuestion={handleAskAdvisor}
                isAsking={isAsking}
              />
            </>
          ) : (
            <div className="card">
              <h2>Enter requirements and click “Get recommendation”.</h2>
              <p>
                CloudFit compares AWS, Azure and Google Cloud on cost, performance, scalability, security and availability, then explains its pick.
              </p>
            </div>
          )}
        </section>
      </main>

      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onSelectHistory={handleSelectHistory}
        onDeleteHistory={handleDeleteHistory}
      />

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </>
  );
};

export default DashboardPage;
