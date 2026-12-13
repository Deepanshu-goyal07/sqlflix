import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Play,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Database,
  Lightbulb,
  Sparkles,
  Terminal,
  Copy,
  Check,
  BookCheck,
  Save,
  Lock,
  Award,
} from 'lucide-react';
import {
  createSeededDatabase,
  executeQuery,
  getSchemaSnapshot,
  verifyChallenge,
} from '../db/sqlEngine.js';

const QUICK_SNIPPETS = [
  'SELECT * FROM ',
  'WHERE ',
  'GROUP BY ',
  'ORDER BY ',
  'INNER JOIN ',
  'LEFT JOIN ',
  'OVER (PARTITION BY ',
  'WITH cte AS (\n  \n)\n',
];

const HINT_COST = 100;
const SOLUTION_COST = 200;

export default function SqlSandbox({
  episode = null,
  isCompleted = false,
  savedAnswer = null,
  totalXp = 0,
  onDeductXp = () => {},
  onSaveAnswer = () => {},
  onComplete = () => {},
}) {
  const hasExample = Boolean(episode?.starterSql);
  const saveTargetId = episode ? episode.id : '__playground__';
  const storedSql = savedAnswer?.sql || savedAnswer?.solvedSql || '';
  const initialChallengeSql = episode
    ? storedSql || episode.challenge.starterCode
    : storedSql || 'SELECT name, genre, rating\nFROM titles\nORDER BY rating DESC\nLIMIT 10;';
  const [mode, setMode] = useState(episode ? 'challenge' : 'playground');
  const [sql, setSql] = useState(initialChallengeSql);
  const [result, setResult] = useState(null);
  const [verifyFeedback, setVerifyFeedback] = useState(null);
  const [schema, setSchema] = useState([]);
  const [copied, setCopied] = useState(false);
  const [copiedSolution, setCopiedSolution] = useState(false);
  const [hintUnlocked, setHintUnlocked] = useState(false);
  const [solutionUnlocked, setSolutionUnlocked] = useState(false);
  const [xpNotice, setXpNotice] = useState('');
  const [running, setRunning] = useState(false);
  const [activeTable, setActiveTable] = useState('titles');

  const dbRef = useRef(null);
  const textareaRef = useRef(null);
  const hasUserEditedRef = useRef(false);
  const savedAnswerRef = useRef(savedAnswer);

  useEffect(() => {
    savedAnswerRef.current = savedAnswer;
  }, [savedAnswer]);

  const initDb = async () => {
    if (dbRef.current) {
      try {
        dbRef.current.close();
      } catch {
        // ignore close error
      }
    }
    const db = await createSeededDatabase();
    dbRef.current = db;
    setSchema(getSchemaSnapshot(db));
    return db;
  };

  useEffect(() => {
    let mounted = true;
    createSeededDatabase().then((db) => {
      if (!mounted) {
        db.close();
        return;
      }
      dbRef.current = db;
      const latestSaved = savedAnswerRef.current;
      const savedQuery = latestSaved?.sql || latestSaved?.solvedSql || '';
      if (episode && savedQuery && !hasUserEditedRef.current) {
        setSql(savedQuery);
        if (!episode.challenge?.verifySql) {
          const res = executeQuery(db, savedQuery);
          setResult(res);
        }
      } else if (!episode) {
        const labQuery =
          savedQuery || 'SELECT name, genre, rating FROM titles ORDER BY rating DESC LIMIT 10;';
        if (savedQuery && !hasUserEditedRef.current) {
          setSql(savedQuery);
        }
        setResult(executeQuery(db, labQuery));
      }
      setSchema(getSchemaSnapshot(db));
    });
    return () => {
      mounted = false;
      if (dbRef.current) {
        try {
          dbRef.current.close();
        } catch {
          // ignore
        }
      }
    };
  }, [episode]);

  useEffect(() => {
    if (!hasUserEditedRef.current || mode === 'example') return;
    const timer = setTimeout(() => {
      onSaveAnswer(saveTargetId, sql, false);
    }, 450);
    return () => clearTimeout(timer);
  }, [sql, saveTargetId, mode, onSaveAnswer]);

  const handleModeSwitch = (nextMode) => {
    setMode(nextMode);
    setVerifyFeedback(null);
    if (!episode) return;
    if (nextMode === 'example') {
      setSql(episode.starterSql);
    } else if (mode === 'example') {
      setSql(savedAnswer?.sql || savedAnswer?.solvedSql || episode.challenge.starterCode);
    }
  };

  const handleRun = async () => {
    setRunning(true);
    setVerifyFeedback(null);
    let db = dbRef.current;
    if (!db) db = await initDb();
    const res = executeQuery(db, sql);
    setResult(res);
    setSchema(getSchemaSnapshot(db));
    if (mode !== 'example') {
      hasUserEditedRef.current = true;
      onSaveAnswer(saveTargetId, sql, false);
    }
    setRunning(false);
  };

  const handleVerify = async () => {
    if (!episode) return;
    setRunning(true);
    const check = await verifyChallenge(sql, episode.challenge);
    setResult(check.userResult);
    setVerifyFeedback(check);
    hasUserEditedRef.current = true;
    onSaveAnswer(episode.id, sql, check.passed);
    setRunning(false);

    if (check.passed) {
      onComplete(episode.id, episode.xp);
      confetti({
        particleCount: 90,
        spread: 75,
        origin: { y: 0.65 },
        colors: ['#E50914', '#FFFFFF', '#F59E0B', '#10B981'],
      });
    }
  };

  const handlePreviewExpectedOutput = async () => {
    if (!episode) return;
    setRunning(true);
    setVerifyFeedback(null);
    const cleanDb = await createSeededDatabase();
    try {
      const solRes = executeQuery(cleanDb, episode.challenge.solutionSql);
      if (episode.challenge.verifySql) {
        setResult(executeQuery(cleanDb, episode.challenge.verifySql));
      } else {
        setResult(solRes);
      }
    } finally {
      cleanDb.close();
      setRunning(false);
    }
  };

  const handleResetToStarter = () => {
    if (!episode) return;
    hasUserEditedRef.current = false;
    setSql(episode.challenge.starterCode);
    setVerifyFeedback(null);
  };

  const handleResetDb = async () => {
    const db = await initDb();
    setVerifyFeedback(null);
    setResult({
      columns: [],
      rows: [],
      rowCount: 0,
      durationMs: 0,
      message: 'Database reset to clean original StreamVault seed state.',
      error: null,
    });
    setSchema(getSchemaSnapshot(db));
  };

  const insertSnippet = (snippet) => {
    hasUserEditedRef.current = true;
    const el = textareaRef.current;
    if (!el) {
      setSql((prev) => prev + snippet);
      return;
    }
    const start = el.selectionStart ?? sql.length;
    const end = el.selectionEnd ?? sql.length;
    const next = sql.slice(0, start) + snippet + sql.slice(end);
    setSql(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + snippet.length, start + snippet.length);
    });
  };

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      if (episode && mode !== 'example') {
        handleVerify();
      } else {
        handleRun();
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      insertSnippet('  ');
    }
  };

  const copySql = async () => {
    try {
      await navigator.clipboard.writeText(sql);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleRevealHint = () => {
    if (hintUnlocked) return;
    onDeductXp(HINT_COST);
    setHintUnlocked(true);
    setXpNotice(`-${HINT_COST} XP deducted for viewing Hint`);
  };

  const handleRevealSolution = () => {
    if (solutionUnlocked) return;
    onDeductXp(SOLUTION_COST);
    setSolutionUnlocked(true);
    setXpNotice(`-${SOLUTION_COST} XP deducted for viewing Correct Answer`);
  };

  const copySolutionSql = async () => {
    if (!episode?.challenge?.solutionSql) return;
    try {
      await navigator.clipboard.writeText(episode.challenge.solutionSql);
      setCopiedSolution(true);
      setTimeout(() => setCopiedSolution(false), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  const lineCount = Math.max(4, sql.split('\n').length);

  return (
    <div className="sandbox-shell">
      {/* Left Schema Browser */}
      <aside className="schema-sidebar">
        <div className="schema-head">
          <Database size={14} className="text-red" />
          <span>Live Schema</span>
        </div>
        <div className="schema-list">
          {schema.map((tbl) => (
            <div key={tbl.name} className="schema-table-group">
              <button
                type="button"
                className={`schema-table-btn ${activeTable === tbl.name ? 'active' : ''}`}
                onClick={() => setActiveTable(activeTable === tbl.name ? null : tbl.name)}
              >
                <span className="schema-tbl-name">
                  {tbl.type === 'view' ? '👁 ' : ''}
                  {tbl.name}
                </span>
                <span className="schema-count">{tbl.rowCount}</span>
              </button>
              {activeTable === tbl.name && (
                <div className="schema-cols">
                  {tbl.columns.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      title="Click to insert column name"
                      className="schema-col-item"
                      onClick={() => insertSnippet(c.name)}
                    >
                      <span>{c.name}</span>
                      <span className="col-meta">
                        {c.pk ? <em className="pk-badge">PK</em> : null}
                        {c.type}
                      </span>
                    </button>
                  ))}
                  <button
                    type="button"
                    className="preview-tbl-btn"
                    onClick={async () => {
                      const q = `SELECT * FROM ${tbl.name} LIMIT 10;`;
                      if (!episode) {
                        hasUserEditedRef.current = true;
                        setSql(q);
                      }
                      const db = dbRef.current || (await initDb());
                      setResult(executeQuery(db, q));
                    }}
                  >
                    Preview 10 rows →
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </aside>

      {/* Main Editor + Results */}
      <div className="sandbox-main">
        {episode && (
          <div className="challenge-banner">
            <div className="challenge-tabs">
              <button
                type="button"
                className={`ch-tab ${mode === 'challenge' ? 'active' : ''}`}
                onClick={() => handleModeSwitch('challenge')}
              >
                <Sparkles size={13} /> {hasExample ? 'Mission Challenge' : 'Problem Statement'}
                {isCompleted && <CheckCircle2 size={13} className="text-green" />}
              </button>

              <button
                type="button"
                className={`ch-tab ${mode === 'hint' ? 'active' : ''}`}
                onClick={() => handleModeSwitch('hint')}
              >
                <Lightbulb size={13} className="text-amber" /> Hint
                {!hintUnlocked && <span className="tab-cost-pill">-{HINT_COST} XP</span>}
              </button>

              <button
                type="button"
                className={`ch-tab ${mode === 'solution' ? 'active' : ''}`}
                onClick={() => handleModeSwitch('solution')}
              >
                <BookCheck size={13} className="text-green" /> Correct Answer
                {!solutionUnlocked && <span className="tab-cost-pill red">-{SOLUTION_COST} XP</span>}
              </button>

              {hasExample && (
                <button
                  type="button"
                  className={`ch-tab ${mode === 'example' ? 'active' : ''}`}
                  onClick={() => handleModeSwitch('example')}
                >
                  <Terminal size={13} /> Episode Example
                </button>
              )}
            </div>

            {mode === 'challenge' && (
              <div className="mission-prompt-box">
                <div className="mission-head-row">
                  <div className="mission-label">MISSION OBJECTIVE</div>
                  <div className="mission-save-meta">
                    {(savedAnswer?.sql || savedAnswer?.solvedSql) && (
                      <span className="saved-answer-pill">
                        <Save size={11} />{' '}
                        {isCompleted || savedAnswer?.status === 'solved'
                          ? 'Solved Answer Stored'
                          : 'Last Query Stored'}
                      </span>
                    )}
                    {savedAnswer?.solvedSql && sql !== savedAnswer.solvedSql && (
                      <button
                        type="button"
                        className="helper-link text-green"
                        onClick={() => {
                          hasUserEditedRef.current = true;
                          setSql(savedAnswer.solvedSql);
                          setVerifyFeedback(null);
                        }}
                      >
                        <CheckCircle2 size={12} /> Load Solved Answer
                      </button>
                    )}
                    {sql !== episode.challenge.starterCode && (
                      <button
                        type="button"
                        className="helper-link"
                        onClick={handleResetToStarter}
                      >
                        <RotateCcw size={12} /> Reset Starter
                      </button>
                    )}
                  </div>
                </div>
                <p className="mission-text">{episode.challenge.prompt}</p>
              </div>
            )}

            {mode === 'hint' && (
              <div className="mission-prompt-box section-hint-box">
                {!hintUnlocked ? (
                  <div className="unlock-gate-box">
                    <div className="unlock-gate-info">
                      <div className="mission-label hint-label">
                        <Lock size={12} /> HINT LOCKED • -{HINT_COST} XP
                      </div>
                      <p className="mission-text" style={{ marginBottom: 4 }}>
                        Revealing the hint for this question will deduct{' '}
                        <strong>{HINT_COST} XP</strong> from your total XP.
                      </p>
                      <span className="unlock-xp-balance">
                        <Award size={13} className="text-amber" /> Current XP: <strong>{totalXp} XP</strong>{' '}
                        → After unlock: <strong>{totalXp - HINT_COST} XP</strong>
                      </span>
                    </div>
                    <button
                      type="button"
                      className="nf-btn nf-btn-outline sm unlock-hint-btn"
                      onClick={handleRevealHint}
                    >
                      <Lightbulb size={14} /> Reveal Hint (-{HINT_COST} XP)
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="mission-head-row">
                      <div className="mission-label hint-label">HINT &amp; APPROACH GUIDE</div>
                      <span className="xp-deducted-badge">-{HINT_COST} XP applied</span>
                    </div>
                    <p className="mission-text">{episode.challenge.hint}</p>
                    <div className="hint-meta-list">
                      {episode.challenge.patternHint && (
                        <div className="hint-meta-item">
                          <strong>Key SQL Pattern:</strong> {episode.challenge.patternHint}
                        </div>
                      )}
                      <div className="hint-meta-item">
                        <strong>Row Ordering:</strong>{' '}
                        {episode.challenge.ordered
                          ? 'Exact sort order matters — double-check your ORDER BY clause.'
                          : 'Row order is flexible for this challenge.'}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {mode === 'solution' && (
              <div className="mission-prompt-box section-solution-box">
                {!solutionUnlocked ? (
                  <div className="unlock-gate-box">
                    <div className="unlock-gate-info">
                      <div className="mission-label solution-label">
                        <Lock size={12} /> CORRECT ANSWER LOCKED • -{SOLUTION_COST} XP
                      </div>
                      <p className="mission-text" style={{ marginBottom: 4 }}>
                        Viewing the official correct answer will deduct{' '}
                        <strong>{SOLUTION_COST} XP</strong> from your total XP.
                      </p>
                      <span className="unlock-xp-balance">
                        <Award size={13} className="text-amber" /> Current XP: <strong>{totalXp} XP</strong>{' '}
                        → After unlock: <strong>{totalXp - SOLUTION_COST} XP</strong>
                      </span>
                    </div>
                    <button
                      type="button"
                      className="nf-btn nf-btn-primary sm"
                      onClick={handleRevealSolution}
                    >
                      <BookCheck size={14} /> Reveal Correct Answer (-{SOLUTION_COST} XP)
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="mission-head-row">
                      <div className="mission-label solution-label">
                        OFFICIAL CORRECT ANSWER <span className="xp-deducted-badge">-{SOLUTION_COST} XP applied</span>
                      </div>
                      <div className="mission-helpers">
                        <button type="button" className="helper-link" onClick={copySolutionSql}>
                          {copiedSolution ? (
                            <>
                              <Check size={13} className="text-green" /> Copied
                            </>
                          ) : (
                            <>
                              <Copy size={13} /> Copy Answer
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          className="helper-link"
                          onClick={handlePreviewExpectedOutput}
                          disabled={running}
                        >
                          <Play size={12} /> Preview Expected Output
                        </button>
                        <button
                          type="button"
                          className="helper-link"
                          onClick={() => {
                            hasUserEditedRef.current = true;
                            setSql(episode.challenge.solutionSql);
                            setMode('challenge');
                            setVerifyFeedback(null);
                          }}
                        >
                          <Terminal size={13} /> Use in Editor
                        </button>
                      </div>
                    </div>
                    <pre className="solution-code-box">
                      <code>{episode.challenge.solutionSql}</code>
                    </pre>
                  </>
                )}
              </div>
            )}

            {xpNotice && (
              <div className="xp-deduct-toast" role="status">
                <span>{xpNotice}</span>
                <button type="button" onClick={() => setXpNotice('')} aria-label="Dismiss XP notice">
                  ×
                </button>
              </div>
            )}
          </div>
        )}

        {/* Quick Snippets */}
        <div className="snippets-bar">
          {QUICK_SNIPPETS.map((snip) => (
            <button
              key={snip}
              type="button"
              className="snippet-chip"
              onClick={() => insertSnippet(snip)}
            >
              {snip.trim()}
            </button>
          ))}
        </div>

        {/* Code Editor */}
        <div className="editor-container">
          <div className="line-numbers" aria-hidden="true">
            {Array.from({ length: lineCount }).map((_, i) => (
              <span key={i}>{i + 1}</span>
            ))}
          </div>
          <textarea
            ref={textareaRef}
            value={sql}
            onChange={(e) => {
              hasUserEditedRef.current = true;
              setSql(e.target.value);
            }}
            onKeyDown={handleKeyDown}
            spellCheck={false}
            className="sql-textarea"
            placeholder="Write SQL with CAPITAL keywords (SELECT, FROM, WHERE...) — Ctrl + Enter to run"
          />
        </div>

        {/* Action Toolbar */}
        <div className="editor-toolbar">
          <div className="toolbar-left">
            <button
              type="button"
              className="nf-btn nf-btn-secondary sm"
              onClick={handleRun}
              disabled={running}
            >
              <Play size={14} /> Run Query
            </button>

            {episode && mode !== 'example' && (
              <button
                type="button"
                className="nf-btn nf-btn-primary sm"
                onClick={handleVerify}
                disabled={running}
              >
                <CheckCircle2 size={14} /> Verify Mission
              </button>
            )}
          </div>

          <div className="toolbar-right">
            <span className="kbd-hint" title="SQL keywords must be UPPERCASE (e.g. SELECT, FROM, WHERE)">
              CAPITAL Keywords
            </span>
            <span className="kbd-hint">Ctrl + Enter</span>
            <button type="button" className="icon-btn" onClick={copySql} title="Copy SQL">
              {copied ? <Check size={14} className="text-green" /> : <Copy size={14} />}
            </button>
            <button type="button" className="icon-btn" onClick={handleResetDb} title="Reset Database">
              <RotateCcw size={14} />
            </button>
          </div>
        </div>

        {/* Verification Feedback */}
        {verifyFeedback && (
          <div className={`verify-alert ${verifyFeedback.passed ? 'passed' : 'failed'}`}>
            {verifyFeedback.passed ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
            <div>
              <strong>{verifyFeedback.passed ? 'Episode Complete! +' + episode.xp + ' XP' : 'Not Quite Yet'}</strong>
              <div>{verifyFeedback.reason}</div>
            </div>
          </div>
        )}

        {/* Query Result Output */}
        <div className="results-panel">
          <div className="results-header">
            <span>Query Output</span>
            {result && !result.error && (
              <span className="results-meta">
                {result.rowCount} row(s) • {result.durationMs} ms
              </span>
            )}
          </div>

          {!result && (
            <div className="results-empty">
              Click <strong>Run Query</strong> or press <strong>Ctrl + Enter</strong> to execute SQL live in your browser.
            </div>
          )}

          {result?.error && (
            <div className="results-error">
              <AlertTriangle size={16} />
              <code>{result.error}</code>
            </div>
          )}

          {result && !result.error && result.message && result.columns.length === 0 && (
            <div className="results-success-msg">{result.message}</div>
          )}

          {result && !result.error && result.columns.length > 0 && (
            <div className="results-table-scroll">
              <table className="results-table">
                <thead>
                  <tr>
                    {result.columns.map((col, idx) => (
                      <th key={`${col}-${idx}`}>{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.rows.map((row, rIdx) => (
                    <tr key={rIdx}>
                      {row.map((cell, cIdx) => (
                        <td key={cIdx}>
                          {cell === null ? <span className="null-pill">NULL</span> : String(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
