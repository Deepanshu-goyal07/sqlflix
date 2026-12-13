import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Search,
  Terminal,
  BookMarked,
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flame,
  Sparkles,
  RotateCcw,
  Layers,
  Info,
  Trophy,
  UserCheck,
  LogIn,
} from 'lucide-react';
import { SEASONS, EPISODES, TOP_10_CONCEPTS } from './data/curriculum.js';
import { PRACTICE_QUESTIONS } from './data/questions.js';
import EpisodeModal from './components/EpisodeModal.jsx';
import CheatSheetModal from './components/CheatSheetModal.jsx';
import SqlSandbox from './components/SqlSandbox.jsx';
import NetflixIntro from './components/NetflixIntro.jsx';
import PracticeArena from './components/PracticeArena.jsx';
import AuthModal from './components/AuthModal.jsx';
import { AuthProvider } from './context/AuthProvider.jsx';
import { useAuth } from './context/useAuth.js';

const STORAGE_KEY = 'sqlflix_progress_v1';

function getHeroRank(completedCount) {
  if (completedCount >= 28) return 'SQL Grandmaster';
  if (completedCount >= 20) return 'Data Architect';
  if (completedCount >= 12) return 'Query Engineer';
  if (completedCount >= 5) return 'SQL Explorer';
  return 'New Subscriber';
}

function SeasonCarousel({ season, episodes, completedIds, onSelectEpisode }) {
  const trackRef = useRef(null);

  const scrollByCards = (dir) => {
    if (!trackRef.current) return;
    trackRef.current.scrollBy({ left: dir * 680, behavior: 'smooth' });
  };

  const doneCount = episodes.filter((e) => completedIds.includes(e.id)).length;

  return (
    <section className="season-section" id={season.id}>
      <div className="season-header">
        <div className="season-title-group">
          <span className="season-badge" style={{ borderColor: season.accent, color: season.accent }}>
            {season.badge}
          </span>
          <h2>{season.title}</h2>
          <span className="season-progress-pill">
            {doneCount}/{episodes.length} Watched
          </span>
        </div>
        <p className="season-tagline">{season.tagline}</p>
      </div>

      <div className="carousel-wrap">
        <button
          type="button"
          className="carousel-arrow left"
          onClick={() => scrollByCards(-1)}
          aria-label={`Scroll ${season.title} left`}
        >
          <ChevronLeft size={24} />
        </button>

        <div className="carousel-track" ref={trackRef}>
          {episodes.map((ep) => {
            const isDone = completedIds.includes(ep.id);
            return (
              <article
                key={ep.id}
                className={`ep-card ${isDone ? 'is-completed' : ''}`}
                onClick={() => onSelectEpisode(ep)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectEpisode(ep);
                  }
                }}
              >
                <div
                  className="ep-thumb"
                  style={{
                    background: `radial-gradient(circle at 85% 20%, ${season.accent}38, transparent 58%), linear-gradient(145deg, #222222 0%, #121212 100%)`,
                  }}
                >
                  <div className="ep-thumb-top">
                    <span className="ep-code">
                      S{ep.season} • E{ep.episode}
                    </span>
                    {isDone ? (
                      <span className="ep-done-badge">
                        <CheckCircle2 size={14} /> Done
                      </span>
                    ) : (
                      <span className="ep-xp-badge">+{ep.xp} XP</span>
                    )}
                  </div>

                  <div className="ep-thumb-center">
                    <div className="ep-play-circle">
                      <Play size={18} fill="currentColor" />
                    </div>
                  </div>

                  <div className="ep-thumb-bottom">
                    <span className="ep-level-tag">{ep.level}</span>
                    <span className="ep-dur">{ep.duration}</span>
                  </div>
                </div>

                <div className="ep-card-body">
                  <div className="ep-meta-line">
                    <span className="match-text">{ep.match}</span>
                    <span className="ep-tags-inline">{ep.tags.slice(0, 2).join(' • ')}</span>
                  </div>
                  <h3>{ep.title}</h3>
                  <p>{ep.subtitle}</p>
                </div>
              </article>
            );
          })}
        </div>

        <button
          type="button"
          className="carousel-arrow right"
          onClick={() => scrollByCards(1)}
          aria-label={`Scroll ${season.title} right`}
        >
          <ChevronRight size={24} />
        </button>
      </div>
    </section>
  );
}

function AppContent({
  completedIds,
  setCompletedIds,
  solvedQuestionIds,
  setSolvedQuestionIds,
  savedAnswers,
  setSavedAnswers,
  recentQuestionIds,
  setRecentQuestionIds,
  importantQuestionIds,
  setImportantQuestionIds,
  xpPenalty,
  setXpPenalty,
}) {
  const { user, isAuthenticated, syncProgress } = useAuth();
  const [showIntro, setShowIntro] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [activeView, setActiveView] = useState('browse'); // 'browse' | 'arena' | 'playground'
  const [selectedEpisode, setSelectedEpisode] = useState(null);
  const [showCheatSheet, setShowCheatSheet] = useState(false);
  const [authModalMode, setAuthModalMode] = useState(null); // null | 'login' | 'signup' | 'profile'
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState('All');

  const searchInputRef = useRef(null);
  const skipNextSyncRef = useRef(true);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        completedIds,
        solvedQuestionIds,
        savedAnswers,
        recentQuestionIds,
        importantQuestionIds,
        xpPenalty,
      })
    );
    if (!isAuthenticated) return;
    if (skipNextSyncRef.current) {
      skipNextSyncRef.current = false;
      return;
    }
    const timer = setTimeout(() => {
      syncProgress({
        completedIds,
        solvedQuestionIds,
        savedAnswers,
        recentQuestionIds,
        importantQuestionIds,
        xpPenalty,
      }).catch(() => {
        // Offline/local fallback already persisted in localStorage
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [
    completedIds,
    solvedQuestionIds,
    savedAnswers,
    recentQuestionIds,
    importantQuestionIds,
    xpPenalty,
    isAuthenticated,
    syncProgress,
  ]);

  useEffect(() => {
    if (isAuthenticated) {
      skipNextSyncRef.current = true;
    }
  }, [isAuthenticated]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    const onKey = (e) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'TEXTAREA' && document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('scroll', onScroll);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const totalXp = useMemo(() => {
    const epXp = EPISODES.filter((e) => completedIds.includes(e.id)).reduce((acc, e) => acc + e.xp, 0);
    const qXp = PRACTICE_QUESTIONS.filter((q) => solvedQuestionIds.includes(q.id)).reduce(
      (acc, q) => acc + q.xp,
      0
    );
    return epXp + qXp - xpPenalty;
  }, [completedIds, solvedQuestionIds, xpPenalty]);

  const deductXp = useCallback(
    (amount) => {
      const n = Math.max(0, Math.trunc(Number(amount) || 0));
      if (n > 0) setXpPenalty((prev) => prev + n);
    },
    [setXpPenalty]
  );

  const nextRecommended = useMemo(
    () => EPISODES.find((e) => !completedIds.includes(e.id)) || EPISODES[0],
    [completedIds]
  );

  const filteredEpisodes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return EPISODES.filter((ep) => {
      const matchesLevel = levelFilter === 'All' || ep.level === levelFilter;
      if (!matchesLevel) return false;
      if (!q) return true;
      return (
        ep.title.toLowerCase().includes(q) ||
        ep.subtitle.toLowerCase().includes(q) ||
        ep.tags.some((t) => t.toLowerCase().includes(q)) ||
        ep.level.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, levelFilter]);

  const markEpisodeComplete = (epId) => {
    setCompletedIds((prev) => (prev.includes(epId) ? prev : [...prev, epId]));
  };

  const markQuestionSolved = (qId) => {
    setSolvedQuestionIds((prev) => (prev.includes(qId) ? prev : [...prev, qId]));
  };

  const toggleImportantQuestion = useCallback(
    (qId) => {
      setImportantQuestionIds((prev) =>
        prev.includes(qId) ? prev.filter((id) => id !== qId) : [qId, ...prev]
      );
    },
    [setImportantQuestionIds]
  );

  const handleSaveAnswer = useCallback(
    (challengeId, sql, isSolved = false) => {
      if (!challengeId || typeof sql !== 'string') return;
      setSavedAnswers((prev) => {
        const prevEntry = prev[challengeId];
        const nextStatus = isSolved || prevEntry?.status === 'solved' ? 'solved' : 'attempted';
        const solvedSql = isSolved ? sql : prevEntry?.solvedSql;
        return {
          ...prev,
          [challengeId]: {
            sql,
            status: nextStatus,
            updatedAt: new Date().toISOString(),
            ...(solvedSql ? { solvedSql } : {}),
          },
        };
      });
      if (challengeId !== '__playground__') {
        setRecentQuestionIds((prev) =>
          [challengeId, ...prev.filter((id) => id !== challengeId)].slice(0, 30)
        );
      }
    },
    [setSavedAnswers, setRecentQuestionIds]
  );

  const progressPct = Math.round((completedIds.length / EPISODES.length) * 100);

  return (
    <div className="sqlflix-app">
      {showIntro && <NetflixIntro onDone={() => setShowIntro(false)} />}

      {/* Sticky Netflix Top Navbar */}
      <header className={`nf-navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="nav-left">
          <button
            type="button"
            className="brand-logo"
            onClick={() => {
              setActiveView('browse');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            SQL<span>FLIX</span>
          </button>

          <nav className="nav-links">
            <button
              type="button"
              className={activeView === 'browse' ? 'active' : ''}
              onClick={() => setActiveView('browse')}
            >
              <Layers size={15} /> Browse
            </button>
            <button
              type="button"
              className={activeView === 'arena' ? 'active' : ''}
              onClick={() => setActiveView('arena')}
            >
              <Trophy size={15} /> Practice Arena
            </button>
            <button
              type="button"
              className={activeView === 'playground' ? 'active' : ''}
              onClick={() => setActiveView('playground')}
            >
              <Terminal size={15} /> SQL Lab
            </button>
            <button type="button" onClick={() => setShowCheatSheet(true)}>
              <BookMarked size={15} /> Cheat Sheet
            </button>
          </nav>
        </div>

        <div className="nav-right">
          {activeView === 'browse' && (
            <div className="search-box">
              <Search size={15} className="search-icon" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search JOIN, CTE, RANK... (/)"
                aria-label="Search SQL topics"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="clear-search"
                  onClick={() => setSearchQuery('')}
                >
                  ×
                </button>
              )}
            </div>
          )}

          <div className="xp-pill" title={`${completedIds.length} of ${EPISODES.length} episodes completed`}>
            <Award size={15} className="text-amber" />
            <span>{totalXp} XP</span>
            <span className="xp-sep">•</span>
            <span>{progressPct}%</span>
          </div>

          {isAuthenticated && user ? (
            <button
              type="button"
              className="nav-account-pill"
              onClick={() => setAuthModalMode('profile')}
              title={`Signed in as ${user.email}`}
            >
              <UserCheck size={15} className="text-green" />
              <span>@{user.username}</span>
            </button>
          ) : (
            <div className="nav-auth-actions">
              <button
                type="button"
                className="nf-btn nf-btn-glass sm"
                onClick={() => setAuthModalMode('login')}
              >
                <LogIn size={14} /> Sign In
              </button>
              <button
                type="button"
                className="nf-btn nf-btn-primary sm"
                onClick={() => setAuthModalMode('signup')}
              >
                Sign Up
              </button>
            </div>
          )}
        </div>
      </header>

      {activeView === 'arena' ? (
        <PracticeArena
          solvedQuestionIds={solvedQuestionIds}
          savedAnswers={savedAnswers}
          recentQuestionIds={recentQuestionIds}
          importantQuestionIds={importantQuestionIds}
          totalXp={totalXp}
          onDeductXp={deductXp}
          onToggleImportant={toggleImportantQuestion}
          onSaveAnswer={handleSaveAnswer}
          onSolveQuestion={markQuestionSolved}
          onOpenEpisode={(ep) => setSelectedEpisode(ep)}
          onBackToBrowse={() => setActiveView('browse')}
        />
      ) : activeView === 'playground' ? (
        <main className="playground-page">
          <div className="playground-head">
            <div>
              <span className="nf-series-pill">LIVE SQLITE WEBASSEMBLY ENGINE</span>
              <h1>Free SQL Studio & Sandbox</h1>
              <p>
                Experiment freely on the 8-table StreamVault catalog (<code>titles</code>,{' '}
                <code>directors</code>, <code>users</code>, <code>watch_history</code>,{' '}
                <code>subscriptions</code>, <code>actors</code>, <code>title_cast</code>,{' '}
                <code>reviews</code>).
              </p>
            </div>
            <button
              type="button"
              className="nf-btn nf-btn-glass"
              onClick={() => setActiveView('browse')}
            >
              ← Back to Seasons
            </button>
          </div>
          <div className="playground-container">
            <SqlSandbox
              savedAnswer={savedAnswers?.__playground__}
              onSaveAnswer={handleSaveAnswer}
            />
          </div>
        </main>
      ) : (
        <main>
          {/* Cinematic Hero Billboard */}
          <section className="hero-billboard">
            <div className="hero-bg-grid" aria-hidden="true" />
            <div className="hero-vignette" aria-hidden="true" />

            <div className="hero-content">
              <div className="hero-left">
                <div className="hero-kicker">
                  <span className="nf-n-mark">N</span>
                  <span>ORIGINAL INTERACTIVE SERIES • 6 SEASONS • 30 EPISODES</span>
                </div>

                <h1 className="hero-title">
                  MASTER SQL: <br />
                  <span className="text-gradient-red">ZERO TO HERO</span>
                </h1>

                <p className="hero-desc">
                  Learn every SQL concept from your very first <code>SELECT</code> to recursive CTEs,
                  window frames, B-Tree indexes, and ACID transactions—with live animated
                  visualizers and a real in-browser SQL engine.
                </p>

                <div className="hero-meta-badges">
                  <span className="match-text">100% Hands-On</span>
                  <span className="maturity-box">SQLite WASM</span>
                  <span>{getHeroRank(completedIds.length)}</span>
                  <span className="streak-pill">
                    <Flame size={14} /> {completedIds.length}/{EPISODES.length} Episodes
                  </span>
                </div>

                <div className="hero-actions">
                  <button
                    type="button"
                    className="nf-btn nf-btn-primary lg"
                    onClick={() => setSelectedEpisode(nextRecommended)}
                  >
                    <Play size={18} fill="currentColor" />
                    {completedIds.length > 0
                      ? `Resume S${nextRecommended.season}:E${nextRecommended.episode}`
                      : 'Start Episode 1'}
                  </button>

                  <button
                    type="button"
                    className="nf-btn nf-btn-glass lg"
                    onClick={() => setActiveView('arena')}
                  >
                    <Trophy size={18} /> Practice Questions (Easy–Hard)
                  </button>

                  <button
                    type="button"
                    className="nf-btn nf-btn-outline lg"
                    onClick={() => setActiveView('playground')}
                  >
                    <Terminal size={18} /> SQL Lab
                  </button>

                  <button
                    type="button"
                    className="nf-btn nf-btn-outline lg"
                    onClick={() => setShowCheatSheet(true)}
                  >
                    <Info size={18} /> Cheat Sheet
                  </button>
                </div>

                {/* Progress Bar */}
                <div className="hero-progress-wrap">
                  <div className="hero-progress-label">
                    <span>Overall Mastery Progress</span>
                    <span>{completedIds.length} / {EPISODES.length} Missions Completed</span>
                  </div>
                  <div className="hero-progress-track">
                    <div className="hero-progress-fill" style={{ width: `${progressPct}%` }} />
                  </div>
                </div>
              </div>

              {/* Animated Hero Preview Card */}
              <div className="hero-right-card">
                <div className="hero-code-window">
                  <div className="code-win-bar">
                    <span className="dot red" />
                    <span className="dot amber" />
                    <span className="dot green" />
                    <span className="win-title">streamvault_analytics.sql</span>
                  </div>
                  <pre className="hero-code-pre">
                    <code>{`WITH top_scifi AS (
  SELECT name, rating,
    DENSE_RANK() OVER (
      ORDER BY rating DESC
    ) AS rnk
  FROM titles
  WHERE genre = 'Sci-Fi'
)
SELECT name, rating, rnk
FROM top_scifi
WHERE rnk <= 3;`}</code>
                  </pre>
                  <div className="hero-code-footer">
                    <span className="pulse-dot" />
                    <span>Real SQLite WebAssembly Engine Ready</span>
                    <button
                      type="button"
                      className="try-now-link"
                      onClick={() => setSelectedEpisode(EPISODES[21])}
                    >
                      Try Window Ranking →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Filter & Season Jump Bar */}
          <section className="filter-bar">
            <div className="level-pills">
              {['All', 'Zero', 'Beginner', 'Intermediate', 'Intermediate+', 'Advanced', 'Hero'].map(
                (lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    className={`lvl-pill ${levelFilter === lvl ? 'active' : ''}`}
                    onClick={() => setLevelFilter(lvl)}
                  >
                    {lvl}
                  </button>
                )
              )}
            </div>

            {(completedIds.length > 0 ||
              solvedQuestionIds.length > 0 ||
              recentQuestionIds.length > 0 ||
              importantQuestionIds.length > 0 ||
              xpPenalty > 0) && (
              <button
                type="button"
                className="reset-progress-btn"
                onClick={() => {
                  if (
                    window.confirm(
                      'Reset your completed episodes, solved questions, saved answers, starred items, and XP history?'
                    )
                  ) {
                    setCompletedIds([]);
                    setSolvedQuestionIds([]);
                    setSavedAnswers({});
                    setRecentQuestionIds([]);
                    setImportantQuestionIds([]);
                    setXpPenalty(0);
                  }
                }}
              >
                <RotateCcw size={13} /> Reset Progress
              </button>
            )}
          </section>

          {/* Top 10 Concepts Netflix Row (shown when not actively searching) */}
          {!searchQuery && levelFilter === 'All' && (
            <>
              {/* Practice Arena Quick Callout */}
              <section className="arena-callout-banner">
                <div className="arena-callout-left">
                  <span className="season-badge" style={{ borderColor: '#E50914', color: '#E50914' }}>
                    <Trophy size={12} /> {PRACTICE_QUESTIONS.length} CODING CHALLENGES
                  </span>
                  <h2>Ready to Test Yourself? Easy, Medium & Hard SQL Questions</h2>
                  <p>
                    Practice real interview-grade problems from basic <code>SELECT</code> &amp;{' '}
                    <code>WHERE</code> to <code>LEFT ANTI-JOIN</code>, <code>WITH RECURSIVE</code>,
                    and <code>WINDOW</code> analytics ({solvedQuestionIds.length}/{PRACTICE_QUESTIONS.length} solved).
                  </p>
                </div>
                <button
                  type="button"
                  className="nf-btn nf-btn-primary lg"
                  onClick={() => setActiveView('arena')}
                >
                  <Trophy size={17} /> Open Practice Arena →
                </button>
              </section>

              <section className="top10-section">
              <div className="season-header">
                <div className="season-title-group">
                  <span className="season-badge" style={{ borderColor: '#E50914', color: '#E50914' }}>
                    <Sparkles size={12} /> TRENDING
                  </span>
                  <h2>Top 10 Must-Know SQL Concepts</h2>
                </div>
              </div>
              <div className="top10-track">
                {TOP_10_CONCEPTS.map((item) => {
                  const ep = EPISODES.find((e) => e.id === item.episodeId);
                  if (!ep) return null;
                  const isDone = completedIds.includes(ep.id);
                  return (
                    <button
                      key={item.rank}
                      type="button"
                      className="top10-card"
                      onClick={() => setSelectedEpisode(ep)}
                    >
                      <svg className="top10-num" viewBox="0 0 110 130" aria-hidden="true">
                        <text
                          x={item.rank === 10 ? '2' : '16'}
                          y="112"
                          fill="#141414"
                          stroke="#595959"
                          strokeWidth="4"
                          fontSize="118"
                          fontWeight="900"
                        >
                          {item.rank}
                        </text>
                      </svg>
                      <div className="top10-poster">
                        <span className="top10-tag">{item.tag}</span>
                        <strong>{item.title}</strong>
                        <span className="top10-ep">
                          S{ep.season}:E{ep.episode} {isDone ? '• ✓' : ''}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
            </>
          )}

          {/* 6 Seasons of Episodes */}
          <div className="seasons-container">
            {SEASONS.map((season) => {
              const seasonEps = filteredEpisodes.filter((e) => e.season === season.number);
              if (seasonEps.length === 0) return null;
              return (
                <SeasonCarousel
                  key={season.id}
                  season={season}
                  episodes={seasonEps}
                  completedIds={completedIds}
                  onSelectEpisode={setSelectedEpisode}
                />
              );
            })}

            {filteredEpisodes.length === 0 && (
              <div className="empty-search-state">
                <h3>No SQL episodes matched "{searchQuery}"</h3>
                <p>Try searching for JOIN, CTE, RANK, GROUP BY, or INDEX.</p>
                <button
                  type="button"
                  className="nf-btn nf-btn-primary"
                  onClick={() => {
                    setSearchQuery('');
                    setLevelFilter('All');
                  }}
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        </main>
      )}

      {/* Footer */}
      <footer className="nf-footer">
        <div className="footer-inner">
          <div className="brand-logo sm">
            SQL<span>FLIX</span>
          </div>
          <p>
            Interactive Zero-to-Hero SQL Learning Platform • Powered by real in-browser SQLite WebAssembly.
          </p>
        </div>
      </footer>

      {/* Episode Studio Modal */}
      {selectedEpisode && (
        <EpisodeModal
          episode={selectedEpisode}
          allEpisodes={EPISODES}
          completedIds={completedIds}
          savedAnswers={savedAnswers}
          totalXp={totalXp}
          onDeductXp={deductXp}
          onSaveAnswer={handleSaveAnswer}
          onClose={() => setSelectedEpisode(null)}
          onSelectEpisode={(ep) => setSelectedEpisode(ep)}
          onComplete={markEpisodeComplete}
        />
      )}

      {/* Cheat Sheet Modal */}
      {showCheatSheet && <CheatSheetModal onClose={() => setShowCheatSheet(false)} />}

      {/* Auth / Account Modal */}
      {authModalMode && (
        <AuthModal
          initialMode={authModalMode}
          onClose={() => setAuthModalMode(null)}
          guestProgress={{
            completedIds,
            solvedQuestionIds,
            savedAnswers,
            recentQuestionIds,
            importantQuestionIds,
            xpPenalty,
          }}
          stats={{
            completedCount: completedIds.length,
            totalEpisodes: EPISODES.length,
            solvedCount: solvedQuestionIds.length,
            totalQuestions: PRACTICE_QUESTIONS.length,
            totalXp,
          }}
        />
      )}
    </div>
  );
}

export default function App() {
  const [completedIds, setCompletedIds] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return Array.isArray(saved.completedIds) ? saved.completedIds : [];
    } catch {
      return [];
    }
  });

  const [solvedQuestionIds, setSolvedQuestionIds] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return Array.isArray(saved.solvedQuestionIds) ? saved.solvedQuestionIds : [];
    } catch {
      return [];
    }
  });

  const [savedAnswers, setSavedAnswers] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return saved.savedAnswers && typeof saved.savedAnswers === 'object' ? saved.savedAnswers : {};
    } catch {
      return {};
    }
  });

  const [recentQuestionIds, setRecentQuestionIds] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return Array.isArray(saved.recentQuestionIds) ? saved.recentQuestionIds : [];
    } catch {
      return [];
    }
  });

  const [importantQuestionIds, setImportantQuestionIds] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return Array.isArray(saved.importantQuestionIds) ? saved.importantQuestionIds : [];
    } catch {
      return [];
    }
  });

  const [xpPenalty, setXpPenalty] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return Number.isFinite(Number(saved.xpPenalty)) ? Math.max(0, Math.trunc(Number(saved.xpPenalty))) : 0;
    } catch {
      return 0;
    }
  });

  const handleHydrateProgress = useCallback((progress) => {
    if (Array.isArray(progress?.completedIds)) {
      setCompletedIds(progress.completedIds);
    }
    if (Array.isArray(progress?.solvedQuestionIds)) {
      setSolvedQuestionIds(progress.solvedQuestionIds);
    }
    if (progress?.savedAnswers && typeof progress.savedAnswers === 'object') {
      setSavedAnswers(progress.savedAnswers);
    }
    if (Array.isArray(progress?.recentQuestionIds)) {
      setRecentQuestionIds(progress.recentQuestionIds);
    }
    if (Array.isArray(progress?.importantQuestionIds)) {
      setImportantQuestionIds(progress.importantQuestionIds);
    }
    if (Number.isFinite(Number(progress?.xpPenalty))) {
      setXpPenalty(Math.max(0, Math.trunc(Number(progress.xpPenalty))));
    }
  }, []);

  return (
    <AuthProvider onHydrateProgress={handleHydrateProgress}>
      <AppContent
        completedIds={completedIds}
        setCompletedIds={setCompletedIds}
        solvedQuestionIds={solvedQuestionIds}
        setSolvedQuestionIds={setSolvedQuestionIds}
        savedAnswers={savedAnswers}
        setSavedAnswers={setSavedAnswers}
        recentQuestionIds={recentQuestionIds}
        setRecentQuestionIds={setRecentQuestionIds}
        importantQuestionIds={importantQuestionIds}
        setImportantQuestionIds={setImportantQuestionIds}
        xpPenalty={xpPenalty}
        setXpPenalty={setXpPenalty}
      />
    </AuthProvider>
  );
}
