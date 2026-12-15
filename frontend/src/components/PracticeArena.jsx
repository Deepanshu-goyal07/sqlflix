import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Flame,
  FolderKanban,
  LayoutGrid,
  Play,
  Save,
  Search,
  Sparkles,
  Star,
  Trophy,
  X,
  BookOpen,
} from 'lucide-react';
import { PRACTICE_QUESTIONS } from '../data/questions.js';
import { EPISODES } from '../data/curriculum.js';
import SqlSandbox from './SqlSandbox.jsx';

const DIFFICULTIES = ['All', 'Easy', 'Medium', 'Hard'];
const DIFFICULTY_ORDER = ['Easy', 'Medium', 'Hard'];
const PAGE_SIZE = 24;
const TOPIC_ORDER = [
  'Basics',
  'Aggregations',
  'JOINs',
  'Subqueries',
  'CTEs',
  'Window Functions',
  'DDL/DML/Optimization',
];
const TOPICS = ['All', ...TOPIC_ORDER];

function QuestionCard({ q, solved, hasSavedAnswer, isImportant, onToggleImportant, onSelect }) {
  return (
    <article
      className={`question-card ${solved ? 'is-solved' : ''} ${isImportant ? 'is-important' : ''}`}
      onClick={() => onSelect(q)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(q);
        }
      }}
    >
      <div className="q-card-top">
        <span className="q-num">#{String(q.number).padStart(3, '0')}</span>
        <span className={`diff-pill ${q.difficulty.toLowerCase()}`}>{q.difficulty}</span>
        <span className="q-topic-tag">{q.topic}</span>
        <button
          type="button"
          className={`star-toggle-btn ${isImportant ? 'active' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleImportant(q.id);
          }}
          aria-label={isImportant ? 'Remove important star' : 'Mark question as important for revision'}
          title={isImportant ? 'Starred for revision (click to remove)' : 'Mark important (★) for revision'}
        >
          <Star size={14} fill={isImportant ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="q-title-row">
        <h3>{q.title}</h3>
      </div>
      <p className="q-prompt-preview">{q.prompt}</p>

      <div className="q-card-footer">
        <span className="q-cta">
          <Play size={13} fill="currentColor" />{' '}
          {solved ? 'Review Saved Answer' : hasSavedAnswer ? 'Resume Saved Answer' : 'Solve Challenge'}
        </span>
        {solved ? (
          <span className="q-solved-badge inline">
            <CheckCircle2 size={14} /> Solved
          </span>
        ) : hasSavedAnswer ? (
          <span className="q-saved-badge inline">
            <Save size={12} /> Saved
          </span>
        ) : (
          <span className="q-xp-tag inline">+{q.xp} XP</span>
        )}
      </div>
    </article>
  );
}

function toSandboxItem(q) {
  return {
    id: q.id,
    xp: q.xp,
    challenge: {
      prompt: q.prompt,
      hint: q.hint,
      starterCode: q.starterCode,
      solutionSql: q.solutionSql,
      verifySql: q.verifySql,
      ordered: q.ordered,
      requiredPattern: q.requiredPattern,
      patternHint: q.patternHint,
    },
  };
}

export default function PracticeArena({
  solvedQuestionIds,
  savedAnswers = {},
  recentQuestionIds = [],
  importantQuestionIds = [],
  totalXp = 0,
  onDeductXp = () => {},
  onToggleImportant = () => {},
  onSaveAnswer = () => {},
  onSolveQuestion,
  onOpenEpisode,
  onBackToBrowse,
}) {
  const [difficulty, setDifficulty] = useState('All');
  const [topic, setTopic] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState('grouped'); // 'grouped' | 'flat'
  const [collapsedSections, setCollapsedSections] = useState({});
  const [page, setPage] = useState(1);
  const [showAll, setShowAll] = useState(false);
  const [activeQuestion, setActiveQuestion] = useState(null);

  useEffect(() => {
    if (!activeQuestion) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setActiveQuestion(null);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [activeQuestion]);

  const counts = useMemo(() => {
    const byDiff = (d) => PRACTICE_QUESTIONS.filter((q) => q.difficulty === d);
    const solvedByDiff = (d) =>
      byDiff(d).filter((q) => solvedQuestionIds.includes(q.id)).length;
    return {
      easyTotal: byDiff('Easy').length,
      easySolved: solvedByDiff('Easy'),
      medTotal: byDiff('Medium').length,
      medSolved: solvedByDiff('Medium'),
      hardTotal: byDiff('Hard').length,
      hardSolved: solvedByDiff('Hard'),
      total: PRACTICE_QUESTIONS.length,
      solved: solvedQuestionIds.length,
    };
  }, [solvedQuestionIds]);

  const recentQuestions = useMemo(() => {
    const questionMap = new Map(PRACTICE_QUESTIONS.map((q) => [q.id, q]));
    return recentQuestionIds
      .map((id) => ({
        question: questionMap.get(id),
        saved: savedAnswers?.[id],
      }))
      .filter((item) => item.question && item.saved?.sql)
      .slice(0, 6);
  }, [recentQuestionIds, savedAnswers]);

  const filteredQuestions = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return PRACTICE_QUESTIONS.filter((q) => {
      if (difficulty !== 'All' && q.difficulty !== difficulty) return false;
      if (topic !== 'All' && q.topic !== topic) return false;
      const isSolved = solvedQuestionIds.includes(q.id);
      const hasSaved = Boolean(savedAnswers?.[q.id]?.sql);
      const isImportant = importantQuestionIds.includes(q.id);
      if (statusFilter === 'Solved' && !isSolved) return false;
      if (statusFilter === 'Unsolved' && isSolved) return false;
      if (statusFilter === 'Saved' && !hasSaved) return false;
      if (statusFilter === 'Important' && !isImportant) return false;
      if (!needle) return true;
      return (
        q.title.toLowerCase().includes(needle) ||
        q.prompt.toLowerCase().includes(needle) ||
        q.topic.toLowerCase().includes(needle) ||
        q.difficulty.toLowerCase().includes(needle)
      );
    });
  }, [difficulty, topic, statusFilter, query, solvedQuestionIds, savedAnswers, importantQuestionIds]);

  const totalPages = Math.max(1, Math.ceil(filteredQuestions.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleQuestions = useMemo(() => {
    if (showAll) return filteredQuestions;
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredQuestions.slice(start, start + PAGE_SIZE);
  }, [filteredQuestions, safePage, showAll]);

  const groupedByDifficultyAndTopic = useMemo(() => {
    const groups = [];
    for (const diff of DIFFICULTY_ORDER) {
      const diffQuestions = filteredQuestions.filter((q) => q.difficulty === diff);
      if (diffQuestions.length === 0) continue;

      const topicSections = [];
      for (const t of TOPIC_ORDER) {
        const items = diffQuestions.filter((q) => q.topic === t);
        if (items.length === 0) continue;
        const solvedCount = items.filter((q) => solvedQuestionIds.includes(q.id)).length;
        topicSections.push({
          key: `${diff}::${t}`,
          difficulty: diff,
          topic: t,
          items,
          solvedCount,
        });
      }

      groups.push({
        difficulty: diff,
        totalCount: diffQuestions.length,
        solvedCount: diffQuestions.filter((q) => solvedQuestionIds.includes(q.id)).length,
        topicSections,
      });
    }
    return groups;
  }, [filteredQuestions, solvedQuestionIds]);

  const allSectionKeys = useMemo(
    () => groupedByDifficultyAndTopic.flatMap((g) => g.topicSections.map((s) => s.key)),
    [groupedByDifficultyAndTopic]
  );

  const anyExpanded = allSectionKeys.some((k) => !collapsedSections[k]);

  const toggleSection = (key) => {
    setCollapsedSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleAllSections = () => {
    if (anyExpanded) {
      const next = {};
      for (const k of allSectionKeys) next[k] = true;
      setCollapsedSections(next);
    } else {
      setCollapsedSections({});
    }
  };

  const navList = filteredQuestions.length > 0 ? filteredQuestions : PRACTICE_QUESTIONS;
  const activeIdx = activeQuestion
    ? navList.findIndex((q) => q.id === activeQuestion.id)
    : -1;
  const prevQ = activeIdx > 0 ? navList[activeIdx - 1] : null;
  const nextQ =
    activeIdx >= 0 && activeIdx < navList.length - 1 ? navList[activeIdx + 1] : null;

  const relatedEp = activeQuestion?.relatedEpisodeId
    ? EPISODES.find((e) => e.id === activeQuestion.relatedEpisodeId)
    : null;

  return (
    <main className="arena-page">
      {/* Arena Header */}
      <section className="arena-hero">
        <div className="arena-hero-top">
          <div>
            <span className="nf-series-pill">
              <Sparkles size={12} /> SQL CODING CHALLENGES • BASIC TO ADVANCED
            </span>
            <h1>SQL Practice Arena</h1>
            <p>
              Sharpen your query skills across {counts.total} graded problems ({counts.easyTotal} Easy,{' '}
              {counts.medTotal} Medium, {counts.hardTotal} Hard)—progressing from{' '}
              <span className="diff-inline easy">Easy</span> fundamentals to{' '}
              <span className="diff-inline medium">Medium</span> multi-table analytics and{' '}
              <span className="diff-inline hard">Hard</span> window, recursive, and ACID challenges.
            </p>
          </div>
          <button type="button" className="nf-btn nf-btn-glass" onClick={onBackToBrowse}>
            ← Back to Seasons
          </button>
        </div>

        {/* Difficulty Scoreboard Cards */}
        <div className="arena-stats-grid">
          <button
            type="button"
            className={`arena-stat-card ${difficulty === 'Easy' ? 'active-easy' : ''}`}
            onClick={() => {
              setDifficulty(difficulty === 'Easy' ? 'All' : 'Easy');
              setPage(1);
            }}
          >
            <div className="stat-card-top">
              <span className="diff-pill easy">Easy</span>
              <span className="stat-ratio">{counts.easySolved}/{counts.easyTotal}</span>
            </div>
            <div className="stat-bar-track">
              <div
                className="stat-bar-fill easy"
                style={{ width: `${(counts.easySolved / counts.easyTotal) * 100}%` }}
              />
            </div>
            <div className="stat-sub">Basics, Aggregations, JOINs, Subqueries &amp; Window</div>
          </button>

          <button
            type="button"
            className={`arena-stat-card ${difficulty === 'Medium' ? 'active-med' : ''}`}
            onClick={() => {
              setDifficulty(difficulty === 'Medium' ? 'All' : 'Medium');
              setPage(1);
            }}
          >
            <div className="stat-card-top">
              <span className="diff-pill medium">Medium</span>
              <span className="stat-ratio">{counts.medSolved}/{counts.medTotal}</span>
            </div>
            <div className="stat-bar-track">
              <div
                className="stat-bar-fill medium"
                style={{ width: `${(counts.medSolved / counts.medTotal) * 100}%` }}
              />
            </div>
            <div className="stat-sub">HAVING, Anti-Joins, Subqueries, CTEs &amp; Window</div>
          </button>

          <button
            type="button"
            className={`arena-stat-card ${difficulty === 'Hard' ? 'active-hard' : ''}`}
            onClick={() => {
              setDifficulty(difficulty === 'Hard' ? 'All' : 'Hard');
              setPage(1);
            }}
          >
            <div className="stat-card-top">
              <span className="diff-pill hard">Hard</span>
              <span className="stat-ratio">{counts.hardSolved}/{counts.hardTotal}</span>
            </div>
            <div className="stat-bar-track">
              <div
                className="stat-bar-fill hard"
                style={{ width: `${(counts.hardSolved / counts.hardTotal) * 100}%` }}
              />
            </div>
            <div className="stat-sub">Top-N, LAG/LEAD, Recursive CTEs, ACID + Index</div>
          </button>

          <div className="arena-stat-card total">
            <div className="stat-card-top">
              <span className="total-label"><Trophy size={14} className="text-amber" /> Total Solved</span>
              <span className="stat-ratio">{counts.solved}/{counts.total}</span>
            </div>
            <div className="stat-bar-track">
              <div
                className="stat-bar-fill total"
                style={{ width: `${(counts.solved / counts.total) * 100}%` }}
              />
            </div>
            <div className="stat-sub">Graded live on SQLite WebAssembly</div>
          </div>
        </div>
      </section>

      {/* Recently Practiced & Saved Answers Section */}
      {recentQuestions.length > 0 && (
        <section className="recent-answers-section">
          <div className="recent-answers-head">
            <div className="recent-answers-title">
              <Clock size={16} className="text-red" />
              <h2>Recent Practiced &amp; Saved Answers</h2>
              <span className="recent-count-pill">{recentQuestions.length}</span>
            </div>
            <span className="recent-sub">Your latest SQL answers are auto-saved and ready to resume.</span>
          </div>

          <div className="recent-answers-grid">
            {recentQuestions.map(({ question: q, saved }) => {
              const solved = solvedQuestionIds.includes(q.id);
              return (
                <button
                  key={q.id}
                  type="button"
                  className={`recent-answer-card ${solved ? 'is-solved' : ''}`}
                  onClick={() => setActiveQuestion(q)}
                >
                  <div className="recent-card-top">
                    <span className="q-num">#{String(q.number).padStart(3, '0')}</span>
                    <span className={`diff-pill ${q.difficulty.toLowerCase()}`}>{q.difficulty}</span>
                    {solved ? (
                      <span className="q-solved-badge">
                        <CheckCircle2 size={13} /> Solved
                      </span>
                    ) : (
                      <span className="q-saved-badge">
                        <Save size={11} /> Saved
                      </span>
                    )}
                  </div>
                  <div className="recent-card-title">{q.title}</div>
                  <pre className="recent-sql-preview">
                    <code>{saved.sql.trim().split('\n').slice(0, 2).join(' ')}</code>
                  </pre>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Filter Toolbar */}
      <section className="arena-filters">
        <div className="arena-filter-group">
          <div className="level-pills">
            {DIFFICULTIES.map((d) => (
              <button
                key={d}
                type="button"
                className={`lvl-pill ${difficulty === d ? 'active' : ''}`}
                onClick={() => {
                  setDifficulty(d);
                  setPage(1);
                }}
              >
                {d}
              </button>
            ))}
          </div>

          <select
            className="arena-select"
            value={topic}
            onChange={(e) => {
              setTopic(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by SQL topic"
          >
            {TOPICS.map((t) => (
              <option key={t} value={t}>
                {t === 'All' ? 'All Topics' : t}
              </option>
            ))}
          </select>

          <select
            className="arena-select"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by completion status"
          >
            <option value="All">All Status</option>
            <option value="Unsolved">Unsolved</option>
            <option value="Solved">Solved</option>
            <option value="Saved">Saved Answers</option>
            <option value="Important">★ Important (Revision)</option>
          </select>

          <button
            type="button"
            className={`imp-filter-pill ${statusFilter === 'Important' ? 'active' : ''}`}
            onClick={() => {
              setStatusFilter(statusFilter === 'Important' ? 'All' : 'Important');
              setPage(1);
            }}
            title="Filter starred questions for quick revision"
          >
            <Star size={14} fill={statusFilter === 'Important' || importantQuestionIds.length > 0 ? 'currentColor' : 'none'} />
            <span>Revision ★ ({importantQuestionIds.length})</span>
          </button>
        </div>

        <div className="arena-search">
          <Search size={15} className="search-icon" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Filter questions (e.g. LAG, anti-join, MRR)..."
            aria-label="Filter practice questions"
          />
          {query && (
            <button type="button" className="clear-search" onClick={() => setQuery('')}>
              ×
            </button>
          )}
        </div>
      </section>

      {/* Results Summary Bar */}
      <div className="arena-results-bar">
        <span>
          {viewMode === 'grouped' ? (
            <>
              Showing <strong>{filteredQuestions.length}</strong> challenges organized{' '}
              <strong>topic-wise</strong> across{' '}
              <strong>{allSectionKeys.length}</strong> topic sections
            </>
          ) : (
            <>
              Showing{' '}
              <strong>
                {filteredQuestions.length === 0
                  ? 0
                  : showAll
                    ? `1–${filteredQuestions.length}`
                    : `${(safePage - 1) * PAGE_SIZE + 1}–${Math.min(safePage * PAGE_SIZE, filteredQuestions.length)}`}
              </strong>{' '}
              of <strong>{filteredQuestions.length}</strong> matching challenges
            </>
          )}
        </span>

        <div className="arena-bar-actions">
          {viewMode === 'grouped' && allSectionKeys.length > 1 && (
            <button type="button" className="page-pill" onClick={toggleAllSections}>
              {anyExpanded ? 'Collapse All Topics' : 'Expand All Topics'}
            </button>
          )}
          {viewMode === 'flat' && filteredQuestions.length > PAGE_SIZE && (
            <button
              type="button"
              className="page-pill"
              onClick={() => setShowAll((v) => !v)}
            >
              {showAll ? `Paginate (${PAGE_SIZE}/page)` : `Show All (${filteredQuestions.length})`}
            </button>
          )}
          <button
            type="button"
            className={`page-pill ${viewMode === 'grouped' ? 'active' : ''}`}
            onClick={() => setViewMode('grouped')}
          >
            <FolderKanban size={13} /> Topic-Wise
          </button>
          <button
            type="button"
            className={`page-pill ${viewMode === 'flat' ? 'active' : ''}`}
            onClick={() => setViewMode('flat')}
          >
            <LayoutGrid size={13} /> Flat Grid
          </button>
        </div>
      </div>

      {/* Empty Search State */}
      {filteredQuestions.length === 0 ? (
        <div className="empty-search-state">
          <h3>No questions match your current filters</h3>
          <button
            type="button"
            className="nf-btn nf-btn-primary"
            onClick={() => {
              setDifficulty('All');
              setTopic('All');
              setStatusFilter('All');
              setQuery('');
            }}
          >
            Reset Arena Filters
          </button>
        </div>
      ) : viewMode === 'grouped' ? (
        /* Topic-Wise Grouped View (Easy -> Medium -> Hard, each arranged by Topic) */
        <div className="arena-grouped-stack">
          {groupedByDifficultyAndTopic.map((diffGroup) => (
            <section key={diffGroup.difficulty} className="arena-diff-band">
              <div className="arena-diff-band-header">
                <div className="arena-diff-band-title">
                  <span className={`diff-pill ${diffGroup.difficulty.toLowerCase()}`}>
                    {diffGroup.difficulty}
                  </span>
                  <h2>{diffGroup.difficulty} Track</h2>
                  <span className="arena-band-count">
                    {diffGroup.solvedCount}/{diffGroup.totalCount} Solved
                  </span>
                </div>
                <div className="arena-topic-chips">
                  {diffGroup.topicSections.map((sec) => (
                    <a key={sec.key} href={`#sec-${sec.key.replace(/[^a-z0-9]/gi, '-')}`} className="arena-jump-chip">
                      {sec.topic} ({sec.items.length})
                    </a>
                  ))}
                </div>
              </div>

              {diffGroup.topicSections.map((sec) => {
                const isCollapsed = Boolean(collapsedSections[sec.key]);
                const firstNum = sec.items[0]?.number;
                const lastNum = sec.items[sec.items.length - 1]?.number;
                const pct = Math.round((sec.solvedCount / sec.items.length) * 100);
                return (
                  <div
                    key={sec.key}
                    id={`sec-${sec.key.replace(/[^a-z0-9]/gi, '-')}`}
                    className="arena-topic-section"
                  >
                    <button
                      type="button"
                      className="arena-topic-header"
                      onClick={() => toggleSection(sec.key)}
                      aria-expanded={!isCollapsed}
                    >
                      <div className="arena-topic-title-wrap">
                        <span className={`diff-dot ${sec.difficulty.toLowerCase()}`} />
                        <h3>{sec.topic}</h3>
                        <span className="arena-topic-range">
                          #{String(firstNum).padStart(3, '0')}–#{String(lastNum).padStart(3, '0')} •{' '}
                          {sec.items.length} question{sec.items.length === 1 ? '' : 's'}
                        </span>
                      </div>

                      <div className="arena-topic-meta">
                        <span className="arena-topic-solved">
                          {sec.solvedCount}/{sec.items.length} Solved
                        </span>
                        <div className="mini-progress-track">
                          <div
                            className={`mini-progress-fill ${sec.difficulty.toLowerCase()}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        {isCollapsed ? <ChevronDown size={17} /> : <ChevronUp size={17} />}
                      </div>
                    </button>

                    {!isCollapsed && (
                      <div className="arena-grid">
                        {sec.items.map((q) => (
                          <QuestionCard
                            key={q.id}
                            q={q}
                            solved={solvedQuestionIds.includes(q.id)}
                            hasSavedAnswer={Boolean(savedAnswers?.[q.id]?.sql)}
                            isImportant={importantQuestionIds.includes(q.id)}
                            onToggleImportant={onToggleImportant}
                            onSelect={setActiveQuestion}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </section>
          ))}
        </div>
      ) : (
        /* Flat Paginated Grid View */
        <>
          <section className="arena-grid">
            {visibleQuestions.map((q) => (
              <QuestionCard
                key={q.id}
                q={q}
                solved={solvedQuestionIds.includes(q.id)}
                hasSavedAnswer={Boolean(savedAnswers?.[q.id]?.sql)}
                isImportant={importantQuestionIds.includes(q.id)}
                onToggleImportant={onToggleImportant}
                onSelect={setActiveQuestion}
              />
            ))}
          </section>

          {!showAll && totalPages > 1 && (
            <nav className="arena-pagination" aria-label="Questions pagination">
              <button
                type="button"
                className="page-pill"
                disabled={safePage <= 1}
                onClick={() => {
                  setPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                ← Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`page-pill ${p === safePage ? 'active' : ''}`}
                  onClick={() => {
                    setPage(p);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  {p}
                </button>
              ))}
              <button
                type="button"
                className="page-pill"
                disabled={safePage >= totalPages}
                onClick={() => {
                  setPage((p) => Math.min(totalPages, p + 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                Next →
              </button>
            </nav>
          )}
        </>
      )}

      {/* Split-Screen Question Solver Modal */}
      {activeQuestion && (
        <div className="modal-backdrop" onClick={() => setActiveQuestion(null)}>
          <div className="question-solver-modal" onClick={(e) => e.stopPropagation()}>
            <header className="studio-topbar">
              <div className="studio-crumb">
                <span className="nf-series-n">Q</span>
                <span className="studio-ep-code">
                  PROBLEM #{String(activeQuestion.number).padStart(2, '0')} • {activeQuestion.title.toUpperCase()}
                </span>
                <span className={`diff-pill ${activeQuestion.difficulty.toLowerCase()}`}>
                  {activeQuestion.difficulty}
                </span>
                <span className="nf-tag">{activeQuestion.topic}</span>
                <span className="q-xp-inline">
                  <Flame size={13} /> +{activeQuestion.xp} XP
                </span>
                {solvedQuestionIds.includes(activeQuestion.id) && (
                  <span className="done-pill">
                    <CheckCircle2 size={13} /> Solved
                  </span>
                )}
              </div>

              <div className="studio-nav-actions">
                <span className="modal-xp-pill" title="Your current total XP">
                  <Award size={14} className="text-amber" /> {totalXp} XP
                </span>
                <button
                  type="button"
                  className={`nf-btn sm ${
                    importantQuestionIds.includes(activeQuestion.id)
                      ? 'imp-modal-btn active'
                      : 'nf-btn-glass'
                  }`}
                  onClick={() => onToggleImportant(activeQuestion.id)}
                  title="Mark or unmark this question as important for revision"
                >
                  <Star
                    size={14}
                    fill={importantQuestionIds.includes(activeQuestion.id) ? 'currentColor' : 'none'}
                  />
                  {importantQuestionIds.includes(activeQuestion.id) ? 'Important ★' : 'Mark Imp'}
                </button>
                {relatedEp && (
                  <button
                    type="button"
                    className="nf-btn nf-btn-outline sm"
                    onClick={() => {
                      setActiveQuestion(null);
                      onOpenEpisode(relatedEp);
                    }}
                  >
                    <BookOpen size={14} /> Lesson S{relatedEp.season}:E{relatedEp.episode}
                  </button>
                )}
                <button
                  type="button"
                  className="nf-btn nf-btn-glass sm"
                  disabled={!prevQ}
                  onClick={() => prevQ && setActiveQuestion(prevQ)}
                >
                  <ChevronLeft size={15} /> Prev
                </button>
                <button
                  type="button"
                  className="nf-btn nf-btn-glass sm"
                  disabled={!nextQ}
                  onClick={() => nextQ && setActiveQuestion(nextQ)}
                >
                  Next <ChevronRight size={15} />
                </button>
                <button
                  type="button"
                  className="modal-close-btn"
                  onClick={() => setActiveQuestion(null)}
                  aria-label="Close solver"
                >
                  <X size={20} />
                </button>
              </div>
            </header>

            <div className="solver-sandbox-wrap">
              <SqlSandbox
                key={activeQuestion.id}
                episode={toSandboxItem(activeQuestion)}
                isCompleted={solvedQuestionIds.includes(activeQuestion.id)}
                savedAnswer={savedAnswers?.[activeQuestion.id]}
                totalXp={totalXp}
                onDeductXp={onDeductXp}
                onSaveAnswer={onSaveAnswer}
                onComplete={() => onSolveQuestion(activeQuestion.id)}
              />
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
