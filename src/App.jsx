import { useState, useEffect } from "react";
import {
  BookOpen,
  Brain,
  Sparkles,
  FileText,
  Layers,
  CircleHelp,
  MessageSquare,
  GraduationCap,
  Send,
  Menu,
  X,
  Zap,
  Copy,
  Check,
  Trash2,
  RotateCcw,
  AlertCircle,
  Loader2,
} from "lucide-react";
import TextResultView from "./components/TextResultView";
import FlashcardsView from "./components/FlashcardsView";
import QuizView from "./components/QuizView";
import "./App.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const features = [
  { id: "explain", title: "Simple Explanation", description: "Understand difficult topics easily.", icon: BookOpen },
  { id: "summary", title: "Smart Summary", description: "Get the important points quickly.", icon: FileText },
  { id: "flashcards", title: "Flashcards", description: "Remember concepts through cards.", icon: Layers },
  { id: "quiz", title: "Practice Quiz", description: "Test your knowledge with MCQs.", icon: CircleHelp },
  { id: "interview", title: "Interview Prep", description: "Prepare for placement interviews.", icon: GraduationCap },
];

function formatResultForCopy(result, mode) {
  if (!result) return "";
  if (typeof result === "string") return result;

  if (mode === "flashcards" && Array.isArray(result.cards)) {
    return result.cards
      .map((c, i) => `Card ${i + 1}\nQ: ${c.question}\nA: ${c.answer}`)
      .join("\n\n");
  }

  if (mode === "quiz" && Array.isArray(result.questions)) {
    return result.questions
      .map((q, i) => {
        const opts = q.options
          .map((o, idx) => `  ${String.fromCharCode(65 + idx)}. ${o}`)
          .join("\n");
        const ans = String.fromCharCode(65 + q.correctIndex);
        return `Q${i + 1}. ${q.question}\n${opts}\nAnswer: ${ans}\nExplanation: ${q.explanation}`;
      })
      .join("\n\n");
  }

  return JSON.stringify(result, null, 2);
}

function App() {
  const [selected, setSelected] = useState("explain");
  const [topic, setTopic] = useState("");
  const [result, setResult] = useState(null);
  const [resultMode, setResultMode] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [backendOnline, setBackendOnline] = useState(null);
  const [activeTab, setActiveTab] = useState("studio");
  const [history, setHistory] = useState(() => {
    try {
      const saved = localStorage.getItem("learnloop_history");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    fetch(`${API_BASE}/api/health`)
      .then((res) => res.json())
      .then((data) => setBackendOnline(data.status === "success" && data.aiConfigured))
      .catch(() => setBackendOnline(false));
  }, []);

  const handleGenerate = async () => {
    const trimmed = topic.trim();
    if (!trimmed || loading) return;

    setLoading(true);
    setError("");
    setResult(null);
    setCopied(false);

    try {
      const response = await fetch(`${API_BASE}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: trimmed, mode: selected }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate content.");
      }

      setResult(data.result);
      setResultMode(data.mode || selected);

      const newEntry = {
        id: Date.now(),
        topic: trimmed,
        mode: data.mode || selected,
        result: data.result,
        createdAt: new Date().toLocaleString(),
      };
      setHistory((prev) => {
        const updated = [newEntry, ...prev].slice(0, 20);
        try {
          localStorage.setItem("learnloop_history", JSON.stringify(updated));
        } catch {
          // Ignore storage quota errors
        }
        return updated;
      });
    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Cannot reach the backend server. Make sure it is running on port 5000."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setTopic("");
    setResult(null);
    setResultMode(null);
    setError("");
    setCopied(false);
  };

  const handleCopy = async () => {
    const text = formatResultForCopy(result, resultMode);
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Could not copy to clipboard.");
    }
  };

  const activeFeature = features.find((f) => f.id === (resultMode || selected));

  return (
    <div className="app">
      {mobileMenuOpen && (
        <div className="mobile-backdrop" onClick={() => setMobileMenuOpen(false)} />
      )}

      <aside className={`sidebar ${mobileMenuOpen ? "open" : ""}`}>
        <div className="brand-row">
          <div className="brand">
            <div className="brand-icon"><Brain size={23} /></div>
            <span>LearnLoop<span className="brand-ai"> AI</span></span>
          </div>
          <button
            type="button"
            className="mobile-close"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <p className="nav-label">WORKSPACE</p>
        <button
          type="button"
          className={`nav-item ${activeTab === "studio" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("studio");
            setMobileMenuOpen(false);
          }}
        >
          <Sparkles size={18} /> AI Learning Studio
        </button>
        <button
          type="button"
          className={`nav-item ${activeTab === "learning" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("learning");
            setMobileMenuOpen(false);
          }}
        >
          <BookOpen size={18} /> My Learning
        </button>
        <button
          type="button"
          className={`nav-item ${activeTab === "history" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("history");
            setMobileMenuOpen(false);
          }}
        >
          <MessageSquare size={18} /> History ({history.length})
        </button>

        <div className="sidebar-bottom">
          <div className="free-card">
            <Zap size={18} />
            <div><strong>Learning mode</strong><small>Build knowledge every day.</small></div>
          </div>
          <p className="version">LEARNLOOP AI · MVP 1.0</p>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button
            type="button"
            className="mobile-menu"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>
          <span>AI Learning Studio</span>
          <div className="status">
            <span
              className={`status-dot ${backendOnline === false ? "offline" : ""
                }`}
            />
            {backendOnline === null
              ? "Checking backend..."
              : backendOnline
                ? "AI connected"
                : "Backend offline"}
          </div>
        </header>

        <section className="content">
          {activeTab === "history" && (
            <section className="result-panel">
              <div className="result-header">
                <div>
                  <span className="result-badge">HISTORY</span>
                  <h3>Recent Study Sessions</h3>
                </div>
                {history.length > 0 && (
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={() => {
                      setHistory([]);
                      localStorage.removeItem("learnloop_history");
                    }}
                  >
                    <Trash2 size={14} /> Clear history
                  </button>
                )}
              </div>
              {history.length === 0 ? (
                <p className="empty-sub">No study sessions yet. Generate content in AI Learning Studio to save it here.</p>
              ) : (
                <div className="history-list">
                  {history.map((item) => {
                    const feat = features.find((f) => f.id === item.mode);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className="history-item"
                        onClick={() => {
                          setTopic(item.topic);
                          setSelected(item.mode);
                          setResult(item.result);
                          setResultMode(item.mode);
                          setError("");
                          setActiveTab("studio");
                        }}
                      >
                        <div>
                          <strong>{item.topic.slice(0, 80)}{item.topic.length > 80 ? "..." : ""}</strong>
                          <small>{feat?.title || item.mode} · {item.createdAt}</small>
                        </div>
                        <span className="result-badge">Open</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {activeTab === "learning" && (
            <section className="result-panel">
              <div className="result-header">
                <div>
                  <span className="result-badge">MY LEARNING</span>
                  <h3>Your Study Overview</h3>
                </div>
                <button
                  type="button"
                  className="generate-btn"
                  onClick={() => setActiveTab("studio")}
                >
                  <Sparkles size={15} /> Go to Studio
                </button>
              </div>
              <div className="stats-grid">
                <div className="stat-card">
                  <strong>{history.length}</strong>
                  <span>Total sessions generated</span>
                </div>
                <div className="stat-card">
                  <strong>{history.filter((h) => h.mode === "flashcards").length}</strong>
                  <span>Flashcard sets created</span>
                </div>
                <div className="stat-card">
                  <strong>{history.filter((h) => h.mode === "quiz").length}</strong>
                  <span>Practice quizzes generated</span>
                </div>
              </div>
              <p className="empty-sub">
                Your recent sessions are saved locally in your browser. Click History to revisit any topic.
              </p>
            </section>
          )}

          {activeTab === "studio" && (
            <>
              <div className="welcome">
                <div className="eyebrow"><Sparkles size={15} /> YOUR PERSONAL AI STUDY PARTNER</div>
                <h1>Learn smarter.<br /><span>Grow faster.</span></h1>
                <p>Turn any topic into simple explanations, useful notes, and practice questions.</p>
              </div>

              <div className="section-heading">
                <div><h2>What do you want to learn?</h2><p>Choose a learning tool to get started.</p></div>
              </div>

              <div className="feature-grid">
                {features.map((feature) => {
                  const Icon = feature.icon;
                  return (
                    <button
                      key={feature.id}
                      type="button"
                      className={`feature-card ${selected === feature.id ? "selected" : ""}`}
                      onClick={() => setSelected(feature.id)}
                    >
                      <div className="feature-icon"><Icon size={21} /></div>
                      <strong>{feature.title}</strong>
                      <small>{feature.description}</small>
                    </button>
                  );
                })}
              </div>

              <section className="input-panel">
                <div className="input-heading">
                  <div>
                    <h2>Start learning</h2>
                    <p>Enter a topic or paste your study material.</p>
                  </div>
                  <span className="ai-label"><Sparkles size={14} /> AI POWERED</span>
                </div>

                <textarea
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Example: Explain Java OOP concepts with simple examples..."
                  disabled={loading}
                />

                <div className="input-footer">
                  <span>{topic.length} characters</span>
                  <div className="input-actions">
                    {(topic || result || error) && (
                      <button
                        type="button"
                        className="secondary-btn"
                        onClick={handleClear}
                        disabled={loading}
                      >
                        <Trash2 size={14} /> Clear
                      </button>
                    )}
                    <button
                      type="button"
                      className="generate-btn"
                      disabled={!topic.trim() || loading}
                      onClick={handleGenerate}
                    >
                      {loading ? (
                        <>
                          <Loader2 size={16} className="spin" /> Generating...
                        </>
                      ) : (
                        <>
                          <Send size={16} /> Generate learning content
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </section>

              {loading && (
                <section className="result-panel loading-panel">
                  <Loader2 size={26} className="spin accent-icon" />
                  <div>
                    <strong>Generating {activeFeature?.title}...</strong>
                    <small>LearnLoop AI is preparing your study material.</small>
                  </div>
                </section>
              )}

              {error && !loading && (
                <section className="result-panel error-panel">
                  <div className="error-info">
                    <AlertCircle size={20} />
                    <div>
                      <strong>Something went wrong</strong>
                      <p>{error}</p>
                    </div>
                  </div>
                  <button type="button" className="retry-btn" onClick={handleGenerate}>
                    <RotateCcw size={14} /> Retry
                  </button>
                </section>
              )}

              {!loading && !error && !result && (
                <section className="empty-state">
                  <Sparkles size={20} className="accent-icon" />
                  <p>
                    Select a learning mode above, enter any topic, and click{" "}
                    <strong>Generate learning content</strong> to begin.
                  </p>
                </section>
              )}

              {!loading && !error && result && (
                <section className="result-panel">
                  <div className="result-header">
                    <div>
                      <span className="result-badge">{activeFeature?.title}</span>
                      <h3>Generated Study Material</h3>
                    </div>
                    <button type="button" className="secondary-btn" onClick={handleCopy}>
                      {copied ? <Check size={14} /> : <Copy size={14} />}
                      {copied ? "Copied!" : "Copy"}
                    </button>
                  </div>

                  {resultMode === "flashcards" && result?.cards ? (
                    <FlashcardsView cards={result.cards} />
                  ) : resultMode === "quiz" && result?.questions ? (
                    <QuizView questions={result.questions} />
                  ) : (
                    <TextResultView
                      content={typeof result === "string" ? result : JSON.stringify(result, null, 2)}
                    />
                  )}
                </section>
              )}

              <p className="footer-note">
                <Sparkles size={14} /> Learn something new today. One concept at a time.
              </p>
            </>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
