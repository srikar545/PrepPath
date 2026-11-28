
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  BookOpen,
  ClipboardCheck,
  ChartNoAxesColumn,
  Settings,
  Search,
  Bell,
  Plus,
  ArrowUpRight,
  Clock3,
  Target,
  Flame,
  Menu,
  X,
  Pencil,
  Trash2,
  ChevronLeft,
  CheckCircle2,
  XCircle,
  SkipForward,
  PlayCircle,
} from "lucide-react";
import "./App.css";

const TOPICS_API = "/api/topics";
const SESSIONS_API = "/api/sessions";
const STATS_TOPICS_API = "/api/stats/topics";
const questionsApi = (topicId) => `/api/topics/${topicId}/questions`;

function App() {
  // ── Topic state ──────────────────────────────────────────────────────────
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [topicName, setTopicName] = useState("");
  const [description, setDescription] = useState("");
  const [editingTopic, setEditingTopic] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  // ── Navigation state ─────────────────────────────────────────────────────
  // pages: 'dashboard' | 'questions' | 'mock-setup' | 'mock-quiz' | 'mock-result'
  const [activePage, setActivePage] = useState("dashboard");

  // ── Question state ────────────────────────────────────────────────────────
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [questionsLoading, setQuestionsLoading] = useState(false);
  const [showQuestionForm, setShowQuestionForm] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [qText, setQText] = useState("");
  const [qOptionA, setQOptionA] = useState("");
  const [qOptionB, setQOptionB] = useState("");
  const [qOptionC, setQOptionC] = useState("");
  const [qOptionD, setQOptionD] = useState("");
  const [qCorrect, setQCorrect] = useState("A");
  const [qDifficulty, setQDifficulty] = useState("EASY");
  const [qExplanation, setQExplanation] = useState("");
  const [savingQuestion, setSavingQuestion] = useState(false);
  const [deletingQuestionId, setDeletingQuestionId] = useState(null);

  // ── Mock test state ───────────────────────────────────────────────────────
  const [selectedTopicIds, setSelectedTopicIds] = useState([]); // topic picker
  const [questionCount, setQuestionCount] = useState(10);
  const [startingTest, setStartingTest] = useState(false);

  // Active quiz state
  const [sessionId, setSessionId] = useState(null);
  const [quizQuestions, setQuizQuestions] = useState([]); // QuestionView[]
  const [quizIndex, setQuizIndex] = useState(0);           // which question we're on
  const [answers, setAnswers] = useState({});              // { questionId: chosenOption | null }
  const [submitting, setSubmitting] = useState(false);

  // Result state
  const [result, setResult] = useState(null); // SessionResultResponse

  // Analytics & history state (Phase 3)
  const [topicStats, setTopicStats] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);

  // ── Topic functions (unchanged) ───────────────────────────────────────────
  async function loadTopics() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(TOPICS_API);
      if (!response.ok) throw new Error(`API returned ${response.status}`);
      const data = await response.json();
      setTopics(Array.isArray(data) ? data : []);
    } catch {
      setError("Could not connect to PrepPath backend.");
    } finally {
      setLoading(false);
    }
  }

  async function loadAnalytics() {
    setAnalyticsLoading(true);
    try {
      const [statsRes, sessionsRes] = await Promise.all([
        fetch(STATS_TOPICS_API),
        fetch(SESSIONS_API),
      ]);
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setTopicStats(Array.isArray(statsData) ? statsData : []);
      }
      if (sessionsRes.ok) {
        const sessionsData = await sessionsRes.json();
        setSessions(Array.isArray(sessionsData) ? sessionsData : []);
      }
    } catch {
      // Non-blocking: topic loading handles primary backend connectivity errors.
    } finally {
      setAnalyticsLoading(false);
    }
  }

  useEffect(() => {
    loadTopics();
    loadAnalytics();
  }, []);

  function resetForm() {
    setShowForm(false);
    setEditingTopic(null);
    setTopicName("");
    setDescription("");
    setError("");
  }

  function openAddForm() {
    setEditingTopic(null);
    setTopicName("");
    setDescription("");
    setError("");
    setShowForm(true);
  }

  function startEditing(topic) {
    setEditingTopic(topic);
    setTopicName(topic.name);
    setDescription(topic.description || "");
    setError("");
    setShowForm(true);
    document.getElementById("subjects")?.scrollIntoView({ behavior: "smooth" });
  }

  async function saveTopic(event) {
    event.preventDefault();
    const name = topicName.trim();
    const topicDescription = description.trim();
    if (!name) { setError("Please enter a topic name."); return; }
    setSaving(true);
    setError("");
    try {
      const isEditing = Boolean(editingTopic);
      const response = await fetch(
        isEditing ? `${TOPICS_API}/${editingTopic.id}` : TOPICS_API,
        {
          method: isEditing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, description: topicDescription }),
        }
      );
      if (!response.ok) throw new Error(`API returned ${response.status}`);
      const savedTopic = await response.json();
      if (isEditing) {
        setTopics((current) =>
          current.map((t) => (t.id === savedTopic.id ? savedTopic : t))
        );
      } else {
        setTopics((current) => [...current, savedTopic]);
      }
      resetForm();
    } catch {
      setError(
        editingTopic
          ? "Unable to update the topic. Please try again."
          : "Unable to save the topic. Check the backend connection."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteTopic(topic) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${topic.name}"?`
    );
    if (!confirmed) return;
    setDeletingId(topic.id);
    setError("");
    try {
      const response = await fetch(`${TOPICS_API}/${topic.id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error || `API returned ${response.status}`);
      }
      setTopics((current) => current.filter((item) => item.id !== topic.id));
      if (editingTopic?.id === topic.id) resetForm();
    } catch (ex) {
      setError(ex.message || "Unable to delete the topic. Please try again.");
    } finally {
      setDeletingId(null);
    }
  }

  const filteredTopics = topics.filter((topic) => {
    const query = searchQuery.trim().toLowerCase();
    return (
      topic.name.toLowerCase().includes(query) ||
      (topic.description || "").toLowerCase().includes(query)
    );
  });

  // ── Question functions (unchanged) ────────────────────────────────────────
  async function openTopicQuestions(topic) {
    setSelectedTopic(topic);
    setActivePage("questions");
    setMenuOpen(false);
    setError("");
    resetQuestionForm();
    await loadQuestions(topic.id);
  }

  async function loadQuestions(topicId) {
    setQuestionsLoading(true);
    try {
      const response = await fetch(questionsApi(topicId));
      if (!response.ok) throw new Error(`API returned ${response.status}`);
      const data = await response.json();
      setQuestions(Array.isArray(data) ? data : []);
    } catch {
      setError("Could not load questions for this topic.");
    } finally {
      setQuestionsLoading(false);
    }
  }

  function resetQuestionForm() {
    setShowQuestionForm(false);
    setEditingQuestion(null);
    setQText("");
    setQOptionA("");
    setQOptionB("");
    setQOptionC("");
    setQOptionD("");
    setQCorrect("A");
    setQDifficulty("EASY");
    setQExplanation("");
    setError("");
  }

  function openAddQuestionForm() {
    setEditingQuestion(null);
    setQText("");
    setQOptionA("");
    setQOptionB("");
    setQOptionC("");
    setQOptionD("");
    setQCorrect("A");
    setQDifficulty("EASY");
    setQExplanation("");
    setError("");
    setShowQuestionForm(true);
  }

  function startEditingQuestion(question) {
    setEditingQuestion(question);
    setQText(question.text);
    setQOptionA(question.optionA);
    setQOptionB(question.optionB);
    setQOptionC(question.optionC);
    setQOptionD(question.optionD);
    setQCorrect(question.correctOption);
    setQDifficulty(question.difficulty);
    setQExplanation(question.explanation || "");
    setError("");
    setShowQuestionForm(true);
    document.getElementById("question-form-anchor")?.scrollIntoView({ behavior: "smooth" });
  }

  async function saveQuestion(event) {
    event.preventDefault();
    setSavingQuestion(true);
    setError("");
    const body = {
      text: qText.trim(),
      optionA: qOptionA.trim(),
      optionB: qOptionB.trim(),
      optionC: qOptionC.trim(),
      optionD: qOptionD.trim(),
      correctOption: qCorrect,
      difficulty: qDifficulty,
      explanation: qExplanation.trim() || null,
    };
    try {
      const isEditing = Boolean(editingQuestion);
      const url = isEditing
        ? `${questionsApi(selectedTopic.id)}/${editingQuestion.id}`
        : questionsApi(selectedTopic.id);
      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!response.ok) throw new Error(`API returned ${response.status}`);
      const saved = await response.json();
      if (isEditing) {
        setQuestions((current) =>
          current.map((q) => (q.id === saved.id ? saved : q))
        );
      } else {
        setQuestions((current) => [...current, saved]);
      }
      resetQuestionForm();
    } catch {
      setError(
        editingQuestion
          ? "Unable to update the question. Please try again."
          : "Unable to save the question. Please try again."
      );
    } finally {
      setSavingQuestion(false);
    }
  }

  async function deleteQuestion(question) {
    const preview = question.text.length > 70
      ? question.text.slice(0, 70) + "…"
      : question.text;
    const confirmed = window.confirm(`Delete question?\n"${preview}"`);
    if (!confirmed) return;
    setDeletingQuestionId(question.id);
    setError("");
    try {
      const response = await fetch(
        `${questionsApi(selectedTopic.id)}/${question.id}`,
        { method: "DELETE" }
      );
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error || `API returned ${response.status}`);
      }
      setQuestions((current) => current.filter((q) => q.id !== question.id));
      if (editingQuestion?.id === question.id) resetQuestionForm();
    } catch (ex) {
      setError(ex.message || "Unable to delete this question. Please try again.");
    } finally {
      setDeletingQuestionId(null);
    }
  }

  function goBackToDashboard() {
    setActivePage("dashboard");
    setSelectedTopic(null);
    setQuestions([]);
    resetQuestionForm();
    setError("");
  }

  // ── Mock test functions ───────────────────────────────────────────────────

  /** Open the test-setup screen (topic picker). */
  function openMockSetup(preselectedTopicIds = []) {
    setSelectedTopicIds(Array.isArray(preselectedTopicIds) ? preselectedTopicIds : []);
    setQuestionCount(10);
    setError("");
    setActivePage("mock-setup");
    setMenuOpen(false);
  }

  /** Toggle a topic in/out of the selection. */
  function toggleTopicSelection(id) {
    setSelectedTopicIds((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  }

  /** Call POST /api/sessions/start to begin a test. */
  async function startTest() {
    setStartingTest(true);
    setError("");
    try {
      const body = {
        topicIds: selectedTopicIds,   // empty = all topics
        questionCount,
      };
      const response = await fetch(`${SESSIONS_API}/start`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || `Server error ${response.status}`);
      }
      const data = await response.json();
      setSessionId(data.sessionId);
      setQuizQuestions(data.questions);
      setQuizIndex(0);
      setAnswers({});
      setResult(null);
      setActivePage("mock-quiz");
    } catch (ex) {
      setError(ex.message || "Could not start the test. Please try again.");
    } finally {
      setStartingTest(false);
    }
  }

  /** Record the student's choice for the current question and advance. */
  function answerQuestion(chosenOption) {
    const currentQ = quizQuestions[quizIndex];
    // chosenOption is null when the student clicks Skip
    setAnswers((prev) => ({ ...prev, [currentQ.id]: chosenOption }));
    advanceOrSubmit(currentQ.id, chosenOption);
  }

  /** Move to the next question, or submit if this was the last one. */
  function advanceOrSubmit(questionId, chosenOption) {
    const updatedAnswers = { ...answers, [questionId]: chosenOption };
    if (quizIndex + 1 < quizQuestions.length) {
      setAnswers(updatedAnswers);
      setQuizIndex((i) => i + 1);
    } else {
      submitTest(updatedAnswers);
    }
  }

  /** Call POST /api/sessions/{id}/submit to score the test. */
  async function submitTest(finalAnswers) {
    setSubmitting(true);
    setError("");
    try {
      const answerList = quizQuestions.map((q) => ({
        questionId: q.id,
        chosenOption: finalAnswers[q.id] ?? null,  // null = skipped
      }));
      const response = await fetch(`${SESSIONS_API}/${sessionId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: answerList }),
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || `Server error ${response.status}`);
      }
      const data = await response.json();
      setResult(data);
      setActivePage("mock-result");
      // Refresh dashboard stats, topic accuracy, and session history after submitting.
      loadAnalytics();
    } catch (ex) {
      setError(ex.message || "Could not submit your answers. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  // ── Derived analytics values (Phase 3) ───────────────────────────────────
  const finishedSessions = sessions.filter((s) => s.status === "FINISHED");
  const testsTaken = finishedSessions.length;
  const avgScore = testsTaken === 0
    ? null
    : Math.round(
        finishedSessions.reduce(
          (sum, s) => sum + (s.totalQuestions > 0 ? ((s.score ?? 0) / s.totalQuestions) * 100 : 0),
          0
        ) / testsTaken
      );
  const attemptedTopics = topicStats.filter((t) => t.attempted > 0);
  const weakTopics = attemptedTopics.filter((t) => t.accuracy !== null && t.accuracy < 60);
  const weakestTopic = attemptedTopics[0] || null;
  const topicAccuracyMap = Object.fromEntries(
    topicStats.map((stat) => [stat.topicId, stat])
  );

  function formatSessionDate(isoString) {
    if (!isoString) return "—";
    const parsed = new Date(isoString);
    if (Number.isNaN(parsed.getTime())) return isoString;
    return parsed.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function accuracyTier(accuracy) {
    if (accuracy === null || accuracy === undefined) return "unseen";
    if (accuracy < 60) return "weak";
    if (accuracy < 80) return "developing";
    return "strong";
  }

  // ── Nav items ─────────────────────────────────────────────────────────────
  const navItems = [
    { label: "Dashboard", icon: LayoutDashboard, page: "dashboard" },
    { label: "My Subjects", icon: BookOpen, page: "subjects" },
    { label: "Mock Tests", icon: ClipboardCheck, page: "mock-setup" },
    { label: "Performance", icon: ChartNoAxesColumn, page: "performance" },
  ];

  // Which nav item is "active"
  const activeNavPage =
    activePage === "questions" ? "subjects" :
    activePage.startsWith("mock") ? "mock-setup" :
    activePage;

  // ── Breadcrumb label ──────────────────────────────────────────────────────
  function renderBreadcrumb() {
    if (activePage === "questions") {
      return (
        <>
          <button className="breadcrumb-link" onClick={goBackToDashboard}>
            My Subjects
          </button>
          <span>/</span> <strong>{selectedTopic?.name}</strong>
        </>
      );
    }
    if (activePage === "mock-setup") return <strong>Mock Tests</strong>;
    if (activePage === "mock-quiz") return <strong>Quiz in progress</strong>;
    if (activePage === "mock-result") return <strong>Test Result</strong>;
    if (activePage === "performance") return <strong>Performance</strong>;
    return <strong>Dashboard</strong>;
  }

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">P</div>
          <div>
            <h2>PrepPath</h2>
            <span>YOUR EXAM COMPANION</span>
          </div>
          <button
            className="icon-button mobile-close"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
          >
            <X size={19} />
          </button>
        </div>

        <div className="nav-caption">WORKSPACE</div>

        <nav className="nav-list">
          {navItems.map(({ label, icon: Icon, page }) => (
            <button
              key={label}
              className={`nav-item ${activeNavPage === page ? "active" : ""}`}
              onClick={() => {
                setMenuOpen(false);
                setError("");
                if (page === "dashboard") {
                  goBackToDashboard();
                  window.scrollTo({ top: 0, behavior: "smooth" });
                } else if (page === "subjects") {
                  goBackToDashboard();
                  setTimeout(() =>
                    document.getElementById("subjects")?.scrollIntoView({ behavior: "smooth" }), 100
                  );
                } else if (page === "mock-setup") {
                  openMockSetup();
                } else if (page === "performance") {
                  setSelectedTopic(null);
                  setActivePage("performance");
                  loadAnalytics();
                } else {
                  setError(`${label} will be available in a later phase.`);
                }
              }}
            >
              <Icon size={19} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="nav-caption tools-caption">PREFERENCES</div>

        <button
          className="nav-item"
          onClick={() => setError("Settings will be added in a later phase.")}
        >
          <Settings size={19} />
          <span>Settings</span>
        </button>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon">
              <Target size={20} />
            </div>
            <strong>Small steps. Big results.</strong>
            <p>Build a consistent study habit, one day at a time.</p>
          </div>

          <div className="profile">
            <div className="avatar">S</div>
            <div className="profile-info">
              <strong>Student</strong>
              <span>Exam preparation</span>
            </div>
            <Settings size={17} className="profile-settings" />
          </div>
        </div>
      </aside>

      {menuOpen && (
        <button
          className="mobile-overlay"
          aria-label="Close navigation"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <main className="main-content">
        <header className="topbar">
          <button
            className="icon-button mobile-menu"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={21} />
          </button>

          <div className="breadcrumb">
            Workspace <span>/</span>{" "}
            {renderBreadcrumb()}
          </div>

          <div className="topbar-actions">
            <label className="search-box">
              <Search size={17} />
              <input
                placeholder={activePage === "questions" ? "Search questions…" : "Search topics…"}
                aria-label="Search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
              />
              <kbd>Ctrl K</kbd>
            </label>

            <button
              className="icon-button notification"
              aria-label="Notifications"
              onClick={() => setError("You have no new notifications.")}
            >
              <Bell size={19} />
              <span />
            </button>
          </div>
        </header>

        <div className="page-content">
          {/* ── Error banner ── */}
          {error && (
            <div className="message-banner" role="alert">
              <span>{error}</span>
              <button onClick={() => setError("")} aria-label="Dismiss message">
                <X size={16} />
              </button>
            </div>
          )}

          {/* ══════════════════════════════════════════════════════════════
              DASHBOARD PAGE
          ══════════════════════════════════════════════════════════════ */}
          {activePage === "dashboard" && (
            <>
              <section className="welcome-row">
                <div>
                  <div className="eyebrow">
                    <span className="status-dot" />
                    YOUR LEARNING SPACE
                  </div>
                  <h1>Let's make today count.</h1>
                  <p>
                    Build your knowledge, track your progress, and prepare
                    with purpose.
                  </p>
                </div>
                <div className="date-label">
                  <Clock3 size={16} />
                  Your preparation starts here
                </div>
              </section>

              <section className="stats-grid">
                <article className="stat-card">
                  <div className="stat-top">
                    <span>Total topics</span>
                    <div className="stat-icon blue">
                      <BookOpen size={19} />
                    </div>
                  </div>
                  <div className="stat-value">{topics.length}</div>
                  <div className="stat-foot">Topics in your library</div>
                </article>

                <article className="stat-card">
                  <div className="stat-top">
                    <span>Tests taken</span>
                    <div className="stat-icon purple">
                      <Clock3 size={19} />
                    </div>
                  </div>
                  <div className="stat-value">{testsTaken}</div>
                  <div className="stat-foot">
                    {testsTaken === 0
                      ? "No completed tests yet"
                      : `${testsTaken} completed ${testsTaken === 1 ? "session" : "sessions"}`}
                  </div>
                </article>

                <article className="stat-card">
                  <div className="stat-top">
                    <span>Average score</span>
                    <div className="stat-icon green">
                      <Target size={19} />
                    </div>
                  </div>
                  <div className="stat-value">
                    {avgScore === null ? "—" : `${avgScore}%`}
                  </div>
                  <div className="stat-foot">
                    {avgScore === null
                      ? "Available after your first test"
                      : `Across ${testsTaken} finished ${testsTaken === 1 ? "test" : "tests"}`}
                  </div>
                </article>

                <article className="stat-card">
                  <div className="stat-top">
                    <span>Weakest topic</span>
                    <div className="stat-icon orange">
                      <Flame size={19} />
                    </div>
                  </div>
                  <div className="stat-value">
                    {weakestTopic ? `${Math.round(weakestTopic.accuracy)}%` : "—"}
                  </div>
                  <div className="stat-foot">
                    {weakestTopic
                      ? `${weakestTopic.topicName} (${weakestTopic.correct}/${weakestTopic.attempted})`
                      : "Complete a test to find weak areas"}
                  </div>
                </article>
              </section>

              {(attemptedTopics.length > 0 || sessions.length > 0) && (
                <section className="analytics-grid">
                  <article className="analytics-card">
                    <div className="analytics-card-head">
                      <div>
                        <h3>Weakest topics</h3>
                        <p>Topics below 60% accuracy get extra weight in adaptive tests.</p>
                      </div>
                      {weakTopics.length > 0 && (
                        <button
                          type="button"
                          className="primary-button"
                          onClick={() => openMockSetup(weakTopics.map((t) => t.topicId))}
                        >
                          <PlayCircle size={15} />
                          Practice weak
                        </button>
                      )}
                    </div>

                    {attemptedTopics.length === 0 ? (
                      <p className="analytics-empty">
                        Take a mock test to measure topic accuracy.
                      </p>
                    ) : (
                      <div className="topic-accuracy-list">
                        {attemptedTopics.slice(0, 5).map((stat) => {
                          const tier = accuracyTier(stat.accuracy);
                          return (
                            <div className="topic-accuracy-row" key={stat.topicId}>
                              <div className="topic-accuracy-meta">
                                <span className="topic-accuracy-name">{stat.topicName}</span>
                                <span className="topic-accuracy-nums">
                                  {stat.correct}/{stat.attempted} ({Math.round(stat.accuracy)}%)
                                  <span className={`tier-pill ${tier}`}>
                                    {tier === "weak" ? "Weak" : tier === "developing" ? "Developing" : "Strong"}
                                  </span>
                                </span>
                              </div>
                              <div className="accuracy-bar-track">
                                <div
                                  className={`accuracy-bar-fill ${tier}`}
                                  style={{ width: `${Math.min(100, Math.round(stat.accuracy))}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </article>

                  <article className="analytics-card">
                    <div className="analytics-card-head">
                      <div>
                        <h3>Session history</h3>
                        <p>Your most recent mock test attempts.</p>
                      </div>
                      <button
                        type="button"
                        className="secondary-button"
                        onClick={() => {
                          setSelectedTopic(null);
                          setActivePage("performance");
                        }}
                      >
                        View all
                      </button>
                    </div>

                    {sessions.length === 0 ? (
                      <p className="analytics-empty">
                        No sessions recorded yet. Start a mock test to see history here.
                      </p>
                    ) : (
                      <div className="session-history-list">
                        {sessions.slice(0, 5).map((session) => (
                          <div className="session-history-row" key={session.sessionId}>
                            <div className="session-history-main">
                              <strong>
                                {session.topics && session.topics.length > 0
                                  ? session.topics.join(", ")
                                  : "Mock Test"}
                              </strong>
                              <span>{formatSessionDate(session.startedAt)}</span>
                            </div>
                            <div className="session-history-score">
                              {session.status === "FINISHED" ? (
                                <>
                                  <strong>
                                    {session.score}/{session.totalQuestions}
                                  </strong>
                                  <span className={`tier-pill ${accuracyTier(session.accuracy)}`}>
                                    {Math.round(session.accuracy ?? 0)}%
                                  </span>
                                </>
                              ) : (
                                <span className="tier-pill unseen">In progress</span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </article>
                </section>
              )}

              <section className="section-block" id="subjects">
                <div className="section-heading">
                  <div>
                    <h2>Your subjects &amp; topics</h2>
                    <p>Organize what you need to learn.</p>
                  </div>
                  <button
                    className="primary-button"
                    onClick={() => {
                      if (showForm && !editingTopic) {
                        resetForm();
                      } else {
                        openAddForm();
                      }
                    }}
                  >
                    <Plus size={17} />
                    Add topic
                  </button>
                </div>

                {showForm && (
                  <form className="topic-form" onSubmit={saveTopic}>
                    <h3>
                      {editingTopic ? "Edit topic" : "Add a new topic"}
                    </h3>
                    <label>
                      Topic name
                      <input
                        value={topicName}
                        onChange={(event) => setTopicName(event.target.value)}
                        placeholder="e.g. Indian Polity"
                        maxLength={150}
                        required
                      />
                    </label>
                    <label>
                      Description
                      <textarea
                        value={description}
                        onChange={(event) => setDescription(event.target.value)}
                        placeholder="What will you study?"
                        rows={3}
                        maxLength={1000}
                      />
                    </label>
                    <div className="form-actions">
                      <button
                        type="button"
                        className="secondary-button"
                        onClick={resetForm}
                        disabled={saving}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="primary-button"
                        disabled={saving}
                      >
                        {saving
                          ? "Saving…"
                          : editingTopic
                            ? "Update topic"
                            : "Save topic"}
                      </button>
                    </div>
                  </form>
                )}

                {loading ? (
                  <div className="empty-state">Loading your topics…</div>
                ) : topics.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon">
                      <BookOpen size={26} />
                    </div>
                    <h3>Your learning library is empty</h3>
                    <p>Add your first topic to begin building your study plan.</p>
                    <button className="primary-button" onClick={openAddForm}>
                      <Plus size={17} />
                      Create your first topic
                    </button>
                  </div>
                ) : filteredTopics.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon">
                      <Search size={26} />
                    </div>
                    <h3>No topics found</h3>
                    <p>Try a different topic name or description.</p>
                    <button
                      className="secondary-button"
                      onClick={() => setSearchQuery("")}
                    >
                      Clear search
                    </button>
                  </div>
                ) : (
                  <div className="topics-grid">
                    {filteredTopics.map((topic) => (
                      <article className="topic-card" key={topic.id}>
                        <div className="topic-card-top">
                          <div className="topic-symbol">
                            <BookOpen size={21} />
                          </div>
                          <ArrowUpRight size={18} className="topic-arrow" />
                        </div>
                        <h3>{topic.name}</h3>
                        <p>
                          {topic.description || "No description added yet."}
                        </p>
                        <div className="topic-card-footer">
                          <button
                            className="questions-link"
                            onClick={() => openTopicQuestions(topic)}
                          >
                            Questions →
                          </button>
                          <div className="topic-actions">
                            <button
                              type="button"
                              className="secondary-button"
                              onClick={() => startEditing(topic)}
                              aria-label={`Edit ${topic.name}`}
                              disabled={saving || deletingId !== null}
                            >
                              <Pencil size={14} />
                              Edit
                            </button>
                            <button
                              type="button"
                              className="secondary-button"
                              onClick={() => deleteTopic(topic)}
                              aria-label={`Delete ${topic.name}`}
                              disabled={saving || deletingId !== null}
                            >
                              <Trash2 size={14} />
                              {deletingId === topic.id
                                ? "Deleting…"
                                : "Delete"}
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}

          {/* ══════════════════════════════════════════════════════════════
              QUESTIONS PAGE
          ══════════════════════════════════════════════════════════════ */}
          {activePage === "questions" && (
            <section className="questions-page">
              {/* ── Page header ── */}
              <div className="qpage-header">
                <button className="back-button" onClick={goBackToDashboard}>
                  <ChevronLeft size={16} />
                  Back to topics
                </button>
                <div className="qpage-title">
                  <div className="topic-symbol">
                    <BookOpen size={21} />
                  </div>
                  <div>
                    <h2>{selectedTopic?.name}</h2>
                    <p>
                      {questions.length}{" "}
                      {questions.length === 1 ? "question" : "questions"} in
                      this topic
                    </p>
                  </div>
                </div>
                <button
                  className="primary-button"
                  onClick={() => {
                    if (showQuestionForm && !editingQuestion) {
                      resetQuestionForm();
                    } else {
                      openAddQuestionForm();
                    }
                  }}
                >
                  <Plus size={17} />
                  Add question
                </button>
              </div>

              {/* ── Question form (add / edit) ── */}
              <div id="question-form-anchor" />
              {showQuestionForm && (
                <form className="question-form" onSubmit={saveQuestion}>
                  <h3>
                    {editingQuestion ? "Edit question" : "Add a new question"}
                  </h3>

                  <label>
                    Question text
                    <textarea
                      value={qText}
                      onChange={(e) => setQText(e.target.value)}
                      placeholder="Write the question stem here…"
                      rows={3}
                      maxLength={1000}
                      required
                    />
                  </label>

                  <div className="options-grid">
                    {[
                      ["A", qOptionA, setQOptionA],
                      ["B", qOptionB, setQOptionB],
                      ["C", qOptionC, setQOptionC],
                      ["D", qOptionD, setQOptionD],
                    ].map(([letter, value, setter]) => (
                      <label key={letter}>
                        Option {letter}
                        <input
                          value={value}
                          onChange={(e) => setter(e.target.value)}
                          placeholder={`Choice ${letter}`}
                          maxLength={500}
                          required
                        />
                      </label>
                    ))}
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <span className="form-label">Correct answer</span>
                      <div className="option-pills">
                        {["A", "B", "C", "D"].map((opt) => (
                          <label
                            key={opt}
                            className={`option-pill ${qCorrect === opt ? "selected" : ""}`}
                          >
                            <input
                              type="radio"
                              name="correctOption"
                              value={opt}
                              checked={qCorrect === opt}
                              onChange={() => setQCorrect(opt)}
                            />
                            {opt}
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="form-group">
                      <span className="form-label">Difficulty</span>
                      <select
                        className="difficulty-select"
                        value={qDifficulty}
                        onChange={(e) => setQDifficulty(e.target.value)}
                      >
                        <option value="EASY">Easy</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HARD">Hard</option>
                      </select>
                    </div>
                  </div>

                  <label>
                    Explanation <span className="optional-tag">(optional)</span>
                    <textarea
                      value={qExplanation}
                      onChange={(e) => setQExplanation(e.target.value)}
                      placeholder="Why is this the correct answer?"
                      rows={3}
                      maxLength={2000}
                    />
                  </label>

                  <div className="form-actions">
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={resetQuestionForm}
                      disabled={savingQuestion}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="primary-button"
                      disabled={savingQuestion}
                    >
                      {savingQuestion
                        ? "Saving…"
                        : editingQuestion
                          ? "Update question"
                          : "Save question"}
                    </button>
                  </div>
                </form>
              )}

              {/* ── Question list ── */}
              {questionsLoading ? (
                <div className="empty-state">Loading questions…</div>
              ) : questions.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">
                    <BookOpen size={26} />
                  </div>
                  <h3>No questions yet</h3>
                  <p>Add your first question for this topic.</p>
                  <button className="primary-button" onClick={openAddQuestionForm}>
                    <Plus size={17} />
                    Add first question
                  </button>
                </div>
              ) : (
                <div className="questions-list">
                  {questions.map((question, index) => (
                    <article className="question-card" key={question.id}>
                      <div className="question-card-left">
                        <span className="question-number">#{index + 1}</span>
                        <span
                          className={`difficulty-badge ${question.difficulty.toLowerCase()}`}
                        >
                          {question.difficulty.charAt(0) +
                            question.difficulty.slice(1).toLowerCase()}
                        </span>
                      </div>

                      <div className="question-card-body">
                        <p className="question-text">{question.text}</p>
                        <div className="question-options-preview">
                          {["A", "B", "C", "D"].map((letter) => (
                            <span
                              key={letter}
                              className={`option-chip ${question.correctOption === letter ? "correct" : ""}`}
                            >
                              <strong>{letter}:</strong>{" "}
                              {question[`option${letter}`]}
                            </span>
                          ))}
                        </div>
                        {question.explanation && (
                          <p className="question-explanation">
                            <strong>Explanation:</strong> {question.explanation}
                          </p>
                        )}
                      </div>

                      <div className="question-card-actions">
                        <button
                          type="button"
                          className="secondary-button"
                          onClick={() => startEditingQuestion(question)}
                          aria-label="Edit question"
                          disabled={savingQuestion || deletingQuestionId !== null}
                        >
                          <Pencil size={14} />
                          Edit
                        </button>
                        <button
                          type="button"
                          className="secondary-button"
                          onClick={() => deleteQuestion(question)}
                          aria-label="Delete question"
                          disabled={savingQuestion || deletingQuestionId !== null}
                        >
                          <Trash2 size={14} />
                          {deletingQuestionId === question.id
                            ? "Deleting…"
                            : "Delete"}
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* ══════════════════════════════════════════════════════════════
              MOCK TEST SETUP PAGE
          ══════════════════════════════════════════════════════════════ */}
          {activePage === "mock-setup" && (
            <section className="mock-setup-page">
              <div className="qpage-header">
                <button className="back-button" onClick={goBackToDashboard}>
                  <ChevronLeft size={16} />
                  Back to dashboard
                </button>
                <div className="qpage-title">
                  <div className="topic-symbol">
                    <ClipboardCheck size={21} />
                  </div>
                  <div>
                    <h2>Start a Mock Test</h2>
                    <p>Pick topics and question count, then begin.</p>
                  </div>
                </div>
              </div>

              <div className="mock-setup-body">
                {/* Topic picker */}
                  <div className="mock-section">
                  <h3>Select topics</h3>
                  <p className="mock-hint">
                    Leave all unchecked to draw from every topic. Adaptive mode automatically gives more questions to topics below 60% accuracy and avoids recently answered ones.
                  </p>
                  {loading ? (
                    <p>Loading topics…</p>
                  ) : (
                    <div className="topic-picker-grid">
                      {topics.map((topic) => {
                        const stat = topicAccuracyMap[topic.id];
                        const hasStats = stat && stat.attempted > 0;
                        return (
                          <label
                            key={topic.id}
                            className={`topic-picker-card ${selectedTopicIds.includes(topic.id) ? "selected" : ""}`}
                          >
                            <input
                              type="checkbox"
                              checked={selectedTopicIds.includes(topic.id)}
                              onChange={() => toggleTopicSelection(topic.id)}
                            />
                            <BookOpen size={16} />
                            <span>{topic.name}</span>
                            {hasStats && (
                              <span className={`tier-pill ${accuracyTier(stat.accuracy)}`}>
                                {Math.round(stat.accuracy)}%
                              </span>
                            )}
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Question count slider */}
                <div className="mock-section">
                  <h3>Number of questions: <strong>{questionCount}</strong></h3>
                  <input
                    type="range"
                    min={5}
                    max={20}
                    value={questionCount}
                    onChange={(e) => setQuestionCount(Number(e.target.value))}
                    className="mock-slider"
                  />
                  <div className="mock-slider-labels">
                    <span>5</span><span>20</span>
                  </div>
                </div>

                <button
                  className="primary-button mock-start-btn"
                  onClick={startTest}
                  disabled={startingTest}
                >
                  <PlayCircle size={19} />
                  {startingTest ? "Starting…" : "Begin test"}
                </button>
              </div>
            </section>
          )}

          {/* ══════════════════════════════════════════════════════════════
              MOCK TEST QUIZ PAGE  (one question at a time)
          ══════════════════════════════════════════════════════════════ */}
          {activePage === "mock-quiz" && quizQuestions.length > 0 && (
            <section className="mock-quiz-page">
              {/* Progress bar */}
              <div className="quiz-progress-bar-wrap">
                <div
                  className="quiz-progress-bar-fill"
                  style={{ width: `${((quizIndex) / quizQuestions.length) * 100}%` }}
                />
              </div>
              <div className="quiz-progress-label">
                Question {quizIndex + 1} of {quizQuestions.length}
                <span className="quiz-topic-tag">{quizQuestions[quizIndex].topicName}</span>
                <span className={`difficulty-badge ${quizQuestions[quizIndex].difficulty}`}>
                  {quizQuestions[quizIndex].difficulty.charAt(0).toUpperCase() +
                    quizQuestions[quizIndex].difficulty.slice(1)}
                </span>
              </div>

              {/* Question card */}
              <div className="quiz-card">
                <p className="quiz-question-text">{quizQuestions[quizIndex].text}</p>

                <div className="quiz-options">
                  {["A", "B", "C", "D"].map((letter) => (
                    <button
                      key={letter}
                      className="quiz-option-btn"
                      onClick={() => answerQuestion(letter)}
                      disabled={submitting}
                    >
                      <span className="quiz-option-letter">{letter}</span>
                      <span>{quizQuestions[quizIndex][`option${letter}`]}</span>
                    </button>
                  ))}
                </div>

                <button
                  className="secondary-button quiz-skip-btn"
                  onClick={() => answerQuestion(null)}
                  disabled={submitting}
                >
                  <SkipForward size={15} />
                  Skip
                </button>
              </div>

              {submitting && (
                <p className="quiz-submitting">Submitting your answers…</p>
              )}
            </section>
          )}

          {/* ══════════════════════════════════════════════════════════════
              MOCK TEST RESULT PAGE
          ══════════════════════════════════════════════════════════════ */}
          {activePage === "mock-result" && result && (
            <section className="mock-result-page">
              {/* Score card */}
              <div className="result-score-card">
                <div className="result-score-circle">
                  <span className="result-score-num">{result.score}</span>
                  <span className="result-score-denom">/ {result.total}</span>
                </div>
                <div className="result-score-info">
                  <h2>Test Complete!</h2>
                  <p>
                    You scored <strong>{result.score}</strong> out of{" "}
                    <strong>{result.total}</strong> (
                    {Math.round((result.score / result.total) * 100)}%)
                  </p>
                  <div className="result-actions">
                    <button
                      className="primary-button"
                      onClick={openMockSetup}
                    >
                      <PlayCircle size={17} />
                      Take another test
                    </button>
                    <button
                      className="secondary-button"
                      onClick={goBackToDashboard}
                    >
                      Back to dashboard
                    </button>
                  </div>
                </div>
              </div>

              {/* Per-question review */}
              <div className="result-review-heading">
                <h3>Question review</h3>
              </div>
              <div className="result-review-list">
                {result.results.map((item, idx) => (
                  <article
                    key={item.questionId}
                    className={`result-item ${item.correct ? "correct" : "incorrect"}`}
                  >
                    <div className="result-item-header">
                      <span className="question-number">Q{idx + 1}</span>
                      {item.correct ? (
                        <span className="result-badge correct">
                          <CheckCircle2 size={14} /> Correct
                        </span>
                      ) : item.chosenOption === null ? (
                        <span className="result-badge skipped">
                          <SkipForward size={14} /> Skipped
                        </span>
                      ) : (
                        <span className="result-badge wrong">
                          <XCircle size={14} /> Wrong
                        </span>
                      )}
                      <span className="quiz-topic-tag">{item.topicName}</span>
                    </div>

                    <p className="quiz-question-text">{item.questionText}</p>

                    <div className="result-options">
                      {["A", "B", "C", "D"].map((letter) => {
                        const isCorrect = letter === item.correctOption;
                        const isChosen = letter === item.chosenOption;
                        return (
                          <div
                            key={letter}
                            className={`result-option
                              ${isCorrect ? " result-option-correct" : ""}
                              ${isChosen && !isCorrect ? " result-option-wrong" : ""}
                            `}
                          >
                            <span className="quiz-option-letter">{letter}</span>
                            <span>{item[`option${letter}`]}</span>
                            {isCorrect && <CheckCircle2 size={14} className="result-check" />}
                            {isChosen && !isCorrect && <XCircle size={14} className="result-x" />}
                          </div>
                        );
                      })}
                    </div>

                    {item.explanation && (
                      <div className="result-explanation">
                        <strong>Explanation:</strong> {item.explanation}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* ══════════════════════════════════════════════════════════════
              PERFORMANCE & SESSION HISTORY PAGE
          ══════════════════════════════════════════════════════════════ */}
          {activePage === "performance" && (
            <section className="performance-page">
              <div className="qpage-header">
                <button className="back-button" onClick={goBackToDashboard}>
                  <ChevronLeft size={16} />
                  Back to dashboard
                </button>
                <div className="qpage-title">
                  <div className="topic-symbol">
                    <ChartNoAxesColumn size={21} />
                  </div>
                  <div>
                    <h2>Performance &amp; Adaptive Insights</h2>
                    <p>Per-topic accuracy and complete mock test history.</p>
                  </div>
                </div>
                <button
                  className="primary-button"
                  onClick={() =>
                    openMockSetup(weakTopics.map((t) => t.topicId))
                  }
                >
                  <PlayCircle size={17} />
                  {weakTopics.length > 0 ? "Practice weak topics" : "Start mock test"}
                </button>
              </div>

              {analyticsLoading ? (
                <div className="empty-state">Loading performance data…</div>
              ) : (
                <div className="analytics-grid">
                  <article className="analytics-card">
                    <div className="analytics-card-head">
                      <div>
                        <h3>Topic accuracy</h3>
                        <p>Accuracy is calculated as correct / answered (excluding skipped).</p>
                      </div>
                    </div>
                    {topicStats.length === 0 ? (
                      <p className="analytics-empty">No topics available yet.</p>
                    ) : (
                      <div className="topic-accuracy-list">
                        {topicStats.map((stat) => {
                          const tier = accuracyTier(stat.accuracy);
                          return (
                            <div className="topic-accuracy-row" key={stat.topicId}>
                              <div className="topic-accuracy-meta">
                                <span className="topic-accuracy-name">{stat.topicName}</span>
                                <span className="topic-accuracy-nums">
                                  {stat.attempted > 0
                                    ? `${stat.correct}/${stat.attempted} (${Math.round(stat.accuracy)}%)`
                                    : "0 answered"}
                                  <span className={`tier-pill ${tier}`}>
                                    {tier === "unseen"
                                      ? "Unseen"
                                      : tier === "weak"
                                        ? "Weak"
                                        : tier === "developing"
                                          ? "Developing"
                                          : "Strong"}
                                  </span>
                                </span>
                              </div>
                              <div className="accuracy-bar-track">
                                <div
                                  className={`accuracy-bar-fill ${tier}`}
                                  style={{
                                    width: `${stat.accuracy === null ? 0 : Math.min(100, Math.round(stat.accuracy))}%`,
                                  }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </article>

                  <article className="analytics-card">
                    <div className="analytics-card-head">
                      <div>
                        <h3>All test sessions ({sessions.length})</h3>
                        <p>Chronological record of mock tests started and submitted.</p>
                      </div>
                    </div>
                    {sessions.length === 0 ? (
                      <p className="analytics-empty">
                        You haven't taken any mock tests yet.
                      </p>
                    ) : (
                      <div className="session-history-list">
                        {sessions.map((session) => (
                          <div className="session-history-row" key={session.sessionId}>
                            <div className="session-history-main">
                              <strong>
                                #{session.sessionId} ·{" "}
                                {session.topics && session.topics.length > 0
                                  ? session.topics.join(", ")
                                  : "Mock Test"}
                              </strong>
                              <span>{formatSessionDate(session.startedAt)}</span>
                            </div>
                            <div className="session-history-score">
                              {session.status === "FINISHED" ? (
                                <>
                                  <strong>
                                    {session.score}/{session.totalQuestions}
                                  </strong>
                                  <span className={`tier-pill ${accuracyTier(session.accuracy)}`}>
                                    {Math.round(session.accuracy ?? 0)}%
                                  </span>
                                </>
                              ) : (
                                <span className="tier-pill unseen">Active</span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </article>
                </div>
              )}
            </section>
          )}

          <footer className="page-footer">
            <span>© {new Date().getFullYear()} PrepPath</span>
            <span>Learn consistently. Improve continuously.</span>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default App;
