import React, { useEffect, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  ChevronRight,
  Database,
  Layers,
  GitBranch,
  Zap,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

// ==================== 1. RELATIONAL SCHEMA ER MAP ====================
function RelationalSchemaViz() {
  const [activeTable, setActiveTable] = useState('titles');

  const tables = [
    {
      id: 'directors',
      name: 'directors',
      x: '4%',
      y: '12%',
      cols: [
        { name: 'director_id', key: 'PK' },
        { name: 'name', key: '' },
        { name: 'country', key: '' },
      ],
      links: ['titles'],
    },
    {
      id: 'titles',
      name: 'titles',
      x: '36%',
      y: '10%',
      cols: [
        { name: 'title_id', key: 'PK' },
        { name: 'name', key: '' },
        { name: 'genre', key: '' },
        { name: 'rating', key: '' },
        { name: 'director_id', key: 'FK' },
      ],
      links: ['directors', 'title_cast', 'watch_history'],
    },
    {
      id: 'actors',
      name: 'actors',
      x: '70%',
      y: '12%',
      cols: [
        { name: 'actor_id', key: 'PK' },
        { name: 'name', key: '' },
        { name: 'nationality', key: '' },
      ],
      links: ['title_cast'],
    },
    {
      id: 'title_cast',
      name: 'title_cast',
      x: '68%',
      y: '56%',
      cols: [
        { name: 'title_id', key: 'PK/FK' },
        { name: 'actor_id', key: 'PK/FK' },
        { name: 'role_name', key: '' },
      ],
      links: ['titles', 'actors'],
    },
    {
      id: 'watch_history',
      name: 'watch_history',
      x: '36%',
      y: '60%',
      cols: [
        { name: 'watch_id', key: 'PK' },
        { name: 'user_id', key: 'FK' },
        { name: 'title_id', key: 'FK' },
        { name: 'minutes_watched', key: '' },
      ],
      links: ['titles', 'users'],
    },
    {
      id: 'users',
      name: 'users',
      x: '4%',
      y: '58%',
      cols: [
        { name: 'user_id', key: 'PK' },
        { name: 'username', key: '' },
        { name: 'plan_tier', key: '' },
        { name: 'referred_by', key: 'FK' },
      ],
      links: ['watch_history', 'users'],
    },
  ];

  const current = tables.find((t) => t.id === activeTable);

  return (
    <div className="viz-box">
      <div className="viz-header">
        <span className="viz-badge"><Database size={13} /> Interactive ER Schema</span>
        <span className="viz-hint">Click any table to highlight its Foreign Key relationships</span>
      </div>
      <div className="er-grid">
        {tables.map((t) => {
          const isSelected = t.id === activeTable;
          const isLinked = current?.links.includes(t.id) && !isSelected;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTable(t.id)}
              className={`er-card ${isSelected ? 'is-active' : ''} ${isLinked ? 'is-linked' : ''}`}
            >
              <div className="er-card-head">
                <span>{t.name}</span>
                {isSelected && <span className="er-pill">SELECTED</span>}
                {isLinked && <span className="er-pill linked">LINKED</span>}
              </div>
              <div className="er-card-cols">
                {t.cols.map((c) => (
                  <div key={c.name} className="er-col-row">
                    <span>{c.name}</span>
                    {c.key && (
                      <span className={`key-tag ${c.key.includes('PK') ? 'pk' : 'fk'}`}>
                        {c.key}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </button>
          );
        })}
      </div>
      <div className="viz-footer-note">
        <strong>{current?.name}</strong> connects to:{' '}
        <span className="text-red">{current?.links.join(', ')}</span> via Primary/Foreign keys.
      </div>
    </div>
  );
}

// ==================== 2. EXECUTION ORDER PIPELINE ====================
const EXEC_STEPS = [
  {
    clause: 'FROM',
    writtenOrder: 4,
    desc: 'Load the base table (titles) from disk/memory first.',
    rows: [
      { name: 'Crimson Protocol', genre: 'Sci-Fi', rating: 9.2 },
      { name: 'Quantum Monsoon', genre: 'Sci-Fi', rating: 8.5 },
      { name: 'Orbital Drift', genre: 'Sci-Fi', rating: 9.4 },
      { name: 'Paper Lanterns', genre: 'Romance', rating: 7.4 },
      { name: 'Velvet Heist', genre: 'Thriller', rating: 7.8 },
    ],
  },
  {
    clause: 'WHERE',
    writtenOrder: 5,
    desc: 'Filter individual rows BEFORE grouping: keep rating >= 8.5.',
    rows: [
      { name: 'Crimson Protocol', genre: 'Sci-Fi', rating: 9.2 },
      { name: 'Quantum Monsoon', genre: 'Sci-Fi', rating: 8.5 },
      { name: 'Orbital Drift', genre: 'Sci-Fi', rating: 9.4 },
    ],
  },
  {
    clause: 'GROUP BY',
    writtenOrder: 6,
    desc: 'Collapse matching rows into buckets by genre (Sci-Fi bucket = 3 titles).',
    rows: [{ name: '3 titles grouped', genre: 'Sci-Fi', rating: 'AVG: 9.03' }],
  },
  {
    clause: 'HAVING',
    writtenOrder: 7,
    desc: 'Filter completed buckets (e.g. HAVING COUNT(*) >= 2). Sci-Fi passes!',
    rows: [{ name: 'COUNT = 3 (>= 2)', genre: 'Sci-Fi', rating: 'AVG: 9.03' }],
  },
  {
    clause: 'SELECT',
    writtenOrder: 1,
    desc: 'Evaluate expressions, aliases, and window functions.',
    rows: [{ name: 'Sci-Fi', genre: '3 hits', rating: 9.03 }],
  },
  {
    clause: 'ORDER BY & LIMIT',
    writtenOrder: 8,
    desc: 'Sort final output rows and slice top N results.',
    rows: [{ name: 'Sci-Fi (Top #1)', genre: '3 hits', rating: 9.03 }],
  },
];

function ExecutionOrderViz() {
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setStepIdx((prev) => (prev + 1) % EXEC_STEPS.length);
    }, 1800);
    return () => clearInterval(id);
  }, [playing]);

  const step = EXEC_STEPS[stepIdx];

  return (
    <div className="viz-box">
      <div className="viz-header">
        <span className="viz-badge"><Layers size={13} /> True SQL Execution Order</span>
        <div className="viz-controls">
          <button type="button" className="viz-btn" onClick={() => setPlaying((p) => !p)}>
            {playing ? <Pause size={13} /> : <Play size={13} />}
            {playing ? 'Pause' : 'Auto-Play'}
          </button>
          <button
            type="button"
            className="viz-btn"
            onClick={() => {
              setPlaying(false);
              setStepIdx((i) => (i + 1) % EXEC_STEPS.length);
            }}
          >
            Next <ChevronRight size={13} />
          </button>
        </div>
      </div>

      <div className="pipeline-pills">
        {EXEC_STEPS.map((s, idx) => (
          <button
            key={s.clause}
            type="button"
            onClick={() => {
              setPlaying(false);
              setStepIdx(idx);
            }}
            className={`pipe-pill ${idx === stepIdx ? 'active' : idx < stepIdx ? 'done' : ''}`}
          >
            <span className="pipe-num">{idx + 1}</span>
            <span>{s.clause}</span>
          </button>
        ))}
      </div>

      <div className="pipe-stage" key={step.clause}>
        <div className="pipe-desc">
          <span className="text-red">Step {stepIdx + 1} ({step.clause}):</span> {step.desc}
        </div>
        <div className="mini-table">
          {step.rows.map((r, i) => (
            <div key={i} className="mini-row animate-slide-in" style={{ animationDelay: `${i * 70}ms` }}>
              <span>{r.name}</span>
              <span className="mini-tag">{r.genre}</span>
              <span className="mini-val">{r.rating}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ==================== 3. FILTER SCANNER ====================
const SAMPLE_SCAN_ROWS = [
  { id: 101, name: 'Crimson Protocol', genre: 'Sci-Fi', rating: 9.2, budget: 120 },
  { id: 103, name: 'Midnight Fjords', genre: 'Thriller', rating: 8.7, budget: 65 },
  { id: 105, name: 'Quantum Monsoon', genre: 'Sci-Fi', rating: 8.5, budget: 110 },
  { id: 109, name: 'Paper Lanterns', genre: 'Romance', rating: 7.4, budget: 15 },
  { id: 112, name: 'The Last Algorithm', genre: 'Documentary', rating: 8.8, budget: null },
  { id: 115, name: 'Orbital Drift', genre: 'Sci-Fi', rating: 9.4, budget: 185 },
];

const FILTER_PRESETS = [
  {
    id: 'scifi',
    label: "genre = 'Sci-Fi' AND rating >= 8.8",
    fn: (r) => r.genre === 'Sci-Fi' && r.rating >= 8.8,
  },
  {
    id: 'like',
    label: "name LIKE '%o%'",
    fn: (r) => r.name.toLowerCase().includes('o'),
  },
  {
    id: 'null',
    label: 'budget_m IS NULL',
    fn: (r) => r.budget === null,
  },
];

function FilterScannerViz() {
  const [presetId, setPresetId] = useState('scifi');
  const [scanIndex, setScanIndex] = useState(SAMPLE_SCAN_ROWS.length);
  const [scanning, setScanning] = useState(false);

  const preset = FILTER_PRESETS.find((p) => p.id === presetId);

  const startScan = () => {
    setScanIndex(-1);
    setScanning(true);
  };

  useEffect(() => {
    if (!scanning) return;
    const t = setTimeout(() => {
      setScanIndex((i) => {
        const next = i + 1;
        if (next >= SAMPLE_SCAN_ROWS.length) {
          setScanning(false);
        }
        return next;
      });
    }, 380);
    return () => clearTimeout(t);
  }, [scanning, scanIndex]);

  return (
    <div className="viz-box">
      <div className="viz-header">
        <span className="viz-badge"><Zap size={13} /> Row-by-Row WHERE Evaluator</span>
        <button type="button" className="viz-btn primary" onClick={startScan}>
          <Play size={13} /> Scan Rows
        </button>
      </div>

      <div className="preset-tabs">
        {FILTER_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              setPresetId(p.id);
              setScanIndex(SAMPLE_SCAN_ROWS.length);
              setScanning(false);
            }}
            className={`preset-tab ${p.id === presetId ? 'active' : ''}`}
          >
            <code>WHERE {p.label}</code>
          </button>
        ))}
      </div>

      <div className="scan-table">
        {SAMPLE_SCAN_ROWS.map((row, idx) => {
          const evaluated = idx <= scanIndex;
          const isCurrent = scanning && idx === scanIndex;
          const matched = preset.fn(row);
          return (
            <div
              key={row.id}
              className={`scan-row ${isCurrent ? 'scanning' : ''} ${
                evaluated ? (matched ? 'pass' : 'fail') : ''
              }`}
            >
              <span className="scan-id">#{row.id}</span>
              <span className="scan-name">{row.name}</span>
              <span className="scan-meta">{row.genre}</span>
              <span className="scan-meta">★ {row.rating}</span>
              <span className="scan-meta">{row.budget === null ? 'NULL' : `$${row.budget}M`}</span>
              <span className="scan-status">
                {!evaluated ? 'WAIT' : matched ? 'MATCH ✓' : 'SKIP ✕'}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ==================== 4. GROUP BY BUCKETS ====================
const BUCKET_DATA = [
  { genre: 'Sci-Fi', count: 4, avg: 9.0, color: '#E50914' },
  { genre: 'Thriller', count: 3, avg: 8.5, color: '#06B6D4' },
  { genre: 'Drama', count: 2, avg: 8.8, color: '#F59E0B' },
  { genre: 'Comedy', count: 2, avg: 7.5, color: '#8B5CF6' },
  { genre: 'Romance', count: 1, avg: 7.4, color: '#EC4899' },
];

function GroupBucketsViz() {
  const [grouped, setGrouped] = useState(true);
  const [applyHaving, setApplyHaving] = useState(false);

  return (
    <div className="viz-box">
      <div className="viz-header">
        <span className="viz-badge"><Layers size={13} /> GROUP BY & HAVING Visualizer</span>
        <div className="viz-controls">
          <button
            type="button"
            className={`viz-btn ${grouped ? 'primary' : ''}`}
            onClick={() => setGrouped((g) => !g)}
          >
            {grouped ? 'Grouped by Genre' : 'Group Rows'}
          </button>
          <button
            type="button"
            className={`viz-btn ${applyHaving ? 'primary' : ''}`}
            onClick={() => setApplyHaving((h) => !h)}
          >
            HAVING COUNT(*) &gt;= 2
          </button>
        </div>
      </div>

      {!grouped ? (
        <div className="ungrouped-cloud">
          {BUCKET_DATA.flatMap((b) =>
            Array.from({ length: b.count }).map((_, i) => (
              <span
                key={`${b.genre}-${i}`}
                className="cloud-chip"
                style={{ borderColor: b.color, color: b.color }}
              >
                {b.genre} Row #{i + 1}
              </span>
            ))
          )}
        </div>
      ) : (
        <div className="buckets-grid">
          {BUCKET_DATA.map((b) => {
            const filteredOut = applyHaving && b.count < 2;
            return (
              <div
                key={b.genre}
                className={`bucket-card ${filteredOut ? 'filtered-out' : ''}`}
                style={{ borderTopColor: b.color }}
              >
                <div className="bucket-title">{b.genre}</div>
                <div className="bucket-dots">
                  {Array.from({ length: b.count }).map((_, i) => (
                    <span key={i} className="bucket-dot" style={{ background: b.color }} />
                  ))}
                </div>
                <div className="bucket-stats">
                  <span>COUNT: <b>{b.count}</b></span>
                  <span>AVG: <b>{b.avg}</b></span>
                </div>
                {filteredOut && <div className="having-cut">Dropped by HAVING</div>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ==================== 5. INTERACTIVE JOIN MATCHER ====================
const JOIN_MODES = [
  {
    id: 'INNER',
    label: 'INNER JOIN',
    desc: 'Returns ONLY rows where titles.director_id matches directors.director_id.',
    rows: [
      { left: 'Crimson Protocol (dir=1)', right: '1: Elena Vance', status: 'match' },
      { left: 'Neon Samurai (dir=2)', right: '2: Kenji Takahashi', status: 'match' },
    ],
  },
  {
    id: 'LEFT',
    label: 'LEFT JOIN',
    desc: 'Keeps ALL titles (left), padding NULL when director_id has no match.',
    rows: [
      { left: 'Crimson Protocol (dir=1)', right: '1: Elena Vance', status: 'match' },
      { left: 'Neon Samurai (dir=2)', right: '2: Kenji Takahashi', status: 'match' },
      { left: 'The Last Algorithm (dir=NULL)', right: 'NULL', status: 'null-right' },
    ],
  },
  {
    id: 'RIGHT',
    label: 'RIGHT JOIN',
    desc: 'Keeps ALL directors (right), padding NULL for directors with 0 titles.',
    rows: [
      { left: 'Crimson Protocol (dir=1)', right: '1: Elena Vance', status: 'match' },
      { left: 'Neon Samurai (dir=2)', right: '2: Kenji Takahashi', status: 'match' },
      { left: 'NULL', right: '8: Viktor Novak (0 titles)', status: 'null-left' },
    ],
  },
  {
    id: 'FULL',
    label: 'FULL OUTER',
    desc: 'Keeps EVERYTHING from both tables, padding NULL on whichever side lacks a match.',
    rows: [
      { left: 'Crimson Protocol (dir=1)', right: '1: Elena Vance', status: 'match' },
      { left: 'Neon Samurai (dir=2)', right: '2: Kenji Takahashi', status: 'match' },
      { left: 'The Last Algorithm (dir=NULL)', right: 'NULL', status: 'null-right' },
      { left: 'NULL', right: '8: Viktor Novak', status: 'null-left' },
    ],
  },
  {
    id: 'CROSS',
    label: 'CROSS JOIN',
    desc: 'Cartesian product: every row on Left paired with every row on Right (3 × 3 = 9 rows).',
    rows: [
      { left: 'Crimson Protocol', right: 'Elena Vance', status: 'match' },
      { left: 'Crimson Protocol', right: 'Kenji Takahashi', status: 'match' },
      { left: 'Crimson Protocol', right: 'Viktor Novak ... (+6 more)', status: 'match' },
    ],
  },
];

function JoinMatcherViz() {
  const [modeId, setModeId] = useState('LEFT');
  const mode = JOIN_MODES.find((m) => m.id === modeId);

  return (
    <div className="viz-box">
      <div className="viz-header">
        <span className="viz-badge"><GitBranch size={13} /> JOIN Venn & Row Matcher</span>
      </div>

      <div className="preset-tabs">
        {JOIN_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setModeId(m.id)}
            className={`preset-tab ${m.id === modeId ? 'active' : ''}`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="join-visual-wrap">
        <svg viewBox="0 0 180 90" className="venn-svg" aria-hidden="true">
          <circle
            cx="66"
            cy="45"
            r="34"
            fill={modeId === 'LEFT' || modeId === 'FULL' || modeId === 'CROSS' ? 'rgba(229,9,20,0.45)' : 'rgba(255,255,255,0.08)'}
            stroke="#E50914"
            strokeWidth="2"
          />
          <circle
            cx="114"
            cy="45"
            r="34"
            fill={modeId === 'RIGHT' || modeId === 'FULL' || modeId === 'CROSS' ? 'rgba(6,182,212,0.45)' : 'rgba(255,255,255,0.08)'}
            stroke="#06B6D4"
            strokeWidth="2"
          />
          {modeId === 'INNER' && (
            <path
              d="M90,17 A34,34 0 0,1 90,73 A34,34 0 0,1 90,17 Z"
              fill="rgba(229,9,20,0.75)"
            />
          )}
          <text x="44" y="49" fill="#fff" fontSize="9" fontWeight="700">titles</text>
          <text x="112" y="49" fill="#fff" fontSize="9" fontWeight="700">directors</text>
        </svg>

        <div className="join-rows-preview">
          <div className="pipe-desc">{mode.desc}</div>
          {mode.rows.map((r, i) => (
            <div key={`${modeId}-${i}`} className="join-pair animate-slide-in" style={{ animationDelay: `${i * 60}ms` }}>
              <span className={`join-cell ${r.left === 'NULL' ? 'is-null' : ''}`}>{r.left}</span>
              <span className="join-arrow">⇄</span>
              <span className={`join-cell ${r.right === 'NULL' ? 'is-null' : ''}`}>{r.right}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ==================== 6. CTE & RECURSIVE PIPELINE ====================
function CtePipelineViz() {
  const [tab, setTab] = useState('cte');

  return (
    <div className="viz-box">
      <div className="viz-header">
        <span className="viz-badge"><Sparkles size={13} /> CTE & Recursion Visualizer</span>
        <div className="viz-controls">
          <button type="button" className={`viz-btn ${tab === 'cte' ? 'primary' : ''}`} onClick={() => setTab('cte')}>
            Chained CTEs
          </button>
          <button type="button" className={`viz-btn ${tab === 'rec' ? 'primary' : ''}`} onClick={() => setTab('rec')}>
            Recursive Tree
          </button>
        </div>
      </div>

      {tab === 'cte' ? (
        <div className="cte-flow">
          <div className="cte-node">
            <div className="cte-title">1. WITH user_totals</div>
            <div className="cte-sub">Aggregates 26 watch rows into 11 user totals</div>
          </div>
          <span className="cte-arrow">→</span>
          <div className="cte-node">
            <div className="cte-title">2. WITH power_users</div>
            <div className="cte-sub">Filters user_totals WHERE total_mins &gt;= 200</div>
          </div>
          <span className="cte-arrow">→</span>
          <div className="cte-node highlight">
            <div className="cte-title">3. Final SELECT</div>
            <div className="cte-sub">Joins power_users to users for readable report</div>
          </div>
        </div>
      ) : (
        <div className="rec-tree">
          <div className="rec-level">
            <span className="rec-badge">Depth 0 (Anchor)</span>
            <span className="rec-node root">aria_k (#1)</span>
          </div>
          <div className="rec-level">
            <span className="rec-badge">Depth 1</span>
            <span className="rec-node">dev_rohan (#2)</span>
            <span className="rec-node">yuki_m (#3)</span>
          </div>
          <div className="rec-level">
            <span className="rec-badge">Depth 2</span>
            <span className="rec-node">carlos_v (#4)</span>
            <span className="rec-node">chloe_b (#5)</span>
            <span className="rec-node">sven_n (#6)</span>
            <span className="rec-node">maya_s (#9)</span>
          </div>
          <div className="rec-level">
            <span className="rec-badge">Depth 3 (Stops when 0 new rows)</span>
            <span className="rec-node">zara_o (#7)</span>
            <span className="rec-node">liam_t (#8)</span>
          </div>
        </div>
      )}
    </div>
  );
}

// ==================== 7. WINDOW FUNCTION SLIDING FRAME ====================
const WIN_ROWS = [
  { name: 'Orbital Drift', genre: 'Sci-Fi', rating: 9.4 },
  { name: 'Crimson Protocol', genre: 'Sci-Fi', rating: 9.2 },
  { name: 'Echoes of Oaxaca', genre: 'Drama', rating: 9.2 },
  { name: 'Neon Samurai', genre: 'Action', rating: 8.9 },
  { name: 'Binary Ghost', genre: 'Sci-Fi', rating: 8.9 },
  { name: 'Quantum Monsoon', genre: 'Sci-Fi', rating: 8.5 },
];

function WindowFrameViz() {
  const [fnMode, setFnMode] = useState('ranking');
  const [cursor, setCursor] = useState(1);

  const rowNums = [1, 2, 3, 4, 5, 6];
  const ranks = [1, 2, 2, 4, 4, 6];
  const denseRanks = [1, 2, 2, 3, 3, 4];

  const prevVal = cursor > 0 ? WIN_ROWS[cursor - 1].rating : 'NULL';
  const nextVal = cursor < WIN_ROWS.length - 1 ? WIN_ROWS[cursor + 1].rating : 'NULL';

  const frameStart = Math.max(0, cursor - 1);
  const frameSlice = WIN_ROWS.slice(frameStart, cursor + 1);
  const rollingAvg = (
    frameSlice.reduce((sum, r) => sum + r.rating, 0) / frameSlice.length
  ).toFixed(2);

  return (
    <div className="viz-box">
      <div className="viz-header">
        <span className="viz-badge"><Zap size={13} /> Window Function Sliding Frame</span>
        <div className="viz-controls">
          <button
            type="button"
            className={`viz-btn ${fnMode === 'ranking' ? 'primary' : ''}`}
            onClick={() => setFnMode('ranking')}
          >
            ROW_NUMBER / RANK
          </button>
          <button
            type="button"
            className={`viz-btn ${fnMode === 'frame' ? 'primary' : ''}`}
            onClick={() => setFnMode('frame')}
          >
            LAG / LEAD / Frame
          </button>
        </div>
      </div>

      <div className="viz-hint-bar">
        Click any row below to slide the active window cursor across the ordered dataset:
      </div>

      <div className="win-table">
        {WIN_ROWS.map((r, i) => {
          const isCur = i === cursor;
          const inFrame = fnMode === 'frame' && i >= frameStart && i <= cursor;
          return (
            <button
              key={r.name}
              type="button"
              onClick={() => setCursor(i)}
              className={`win-row ${isCur ? 'is-cursor' : ''} ${inFrame ? 'in-frame' : ''}`}
            >
              <span className="win-name">{r.name}</span>
              <span className="win-rating">★ {r.rating}</span>
              {fnMode === 'ranking' ? (
                <span className="win-metrics">
                  <span>ROW_NUM: <b>{rowNums[i]}</b></span>
                  <span>RANK: <b>{ranks[i]}</b></span>
                  <span>DENSE: <b>{denseRanks[i]}</b></span>
                </span>
              ) : (
                <span className="win-metrics">
                  {isCur ? (
                    <>
                      <span>LAG: <b>{prevVal}</b></span>
                      <span>LEAD: <b>{nextVal}</b></span>
                      <span>2-Row AVG: <b>{rollingAvg}</b></span>
                    </>
                  ) : inFrame ? (
                    <span className="text-amber">Included in 1 PRECEDING frame</span>
                  ) : (
                    <span className="text-muted">Outside frame</span>
                  )}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ==================== 8. B-TREE INDEX RACE & ACID VAULT ====================
function BtreeAcidViz() {
  const [mode, setMode] = useState('btree');
  const [scanStep, setScanStep] = useState(0);
  const [running, setRunning] = useState(false);

  // ACID state
  const [vaultState, setVaultState] = useState('IDLE');
  const [committedPrice, setCommittedPrice] = useState(7.99);
  const [pendingPrice, setPendingPrice] = useState(7.99);

  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => {
      setScanStep((s) => {
        const next = s + 1;
        if (next >= 16) {
          setRunning(false);
        }
        return next;
      });
    }, 160);
    return () => clearTimeout(t);
  }, [running, scanStep]);

  const startRace = () => {
    setScanStep(0);
    setRunning(true);
  };

  return (
    <div className="viz-box">
      <div className="viz-header">
        <span className="viz-badge"><ShieldCheck size={13} /> Performance & ACID Lab</span>
        <div className="viz-controls">
          <button type="button" className={`viz-btn ${mode === 'btree' ? 'primary' : ''}`} onClick={() => setMode('btree')}>
            Index Race (O(log N))
          </button>
          <button type="button" className={`viz-btn ${mode === 'acid' ? 'primary' : ''}`} onClick={() => setMode('acid')}>
            ACID Transaction
          </button>
        </div>
      </div>

      {mode === 'btree' ? (
        <div className="race-panel">
          <div className="race-top">
            <span>Searching for <code>title_id = 114</code> across 16 blocks:</span>
            <button type="button" className="viz-btn primary" onClick={startRace}>
              <Play size={13} /> Run Race
            </button>
          </div>
          <div className="race-lane">
            <div className="lane-label">Full Table Scan O(N): {Math.min(scanStep, 14)} / 14 checks</div>
            <div className="blocks-row">
              {Array.from({ length: 16 }).map((_, i) => {
                const idx = i + 1;
                const hit = idx === 14 && scanStep >= 14;
                const checked = scanStep >= idx && idx <= 14;
                return (
                  <span key={idx} className={`mem-block ${hit ? 'hit' : checked ? 'checked' : ''}`}>
                    {101 + i}
                  </span>
                );
              })}
            </div>
          </div>
          <div className="race-lane">
            <div className="lane-label">B-Tree Index Seek O(log N): {Math.min(scanStep, 3)} / 3 hops!</div>
            <div className="btree-hops">
              <span className={`hop-box ${scanStep >= 1 ? 'hit' : ''}`}>Root [108]</span>
              <span>→</span>
              <span className={`hop-box ${scanStep >= 2 ? 'hit' : ''}`}>Branch [112..116]</span>
              <span>→</span>
              <span className={`hop-box ${scanStep >= 3 ? 'hit' : ''}`}>Leaf [114 Found!]</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="acid-panel">
          <div className="acid-status-row">
            <div>Vault State: <b className="text-red">{vaultState}</b></div>
            <div>Committed Price: <b>${committedPrice.toFixed(2)}</b></div>
            <div>Uncommitted Buffer: <b className="text-amber">${pendingPrice.toFixed(2)}</b></div>
          </div>
          <div className="viz-controls">
            <button
              type="button"
              className="viz-btn"
              onClick={() => setVaultState('IN_TRANSACTION')}
            >
              1. BEGIN
            </button>
            <button
              type="button"
              className="viz-btn"
              disabled={vaultState !== 'IN_TRANSACTION'}
              onClick={() => setPendingPrice(19.99)}
            >
              2. UPDATE price = 19.99
            </button>
            <button
              type="button"
              className="viz-btn primary"
              disabled={vaultState !== 'IN_TRANSACTION'}
              onClick={() => {
                setCommittedPrice(pendingPrice);
                setVaultState('COMMITTED');
              }}
            >
              3a. COMMIT
            </button>
            <button
              type="button"
              className="viz-btn"
              disabled={vaultState !== 'IN_TRANSACTION'}
              onClick={() => {
                setPendingPrice(committedPrice);
                setVaultState('ROLLED_BACK');
              }}
            >
              3b. ROLLBACK
            </button>
            <button
              type="button"
              className="viz-btn"
              onClick={() => {
                setCommittedPrice(7.99);
                setPendingPrice(7.99);
                setVaultState('IDLE');
              }}
            >
              <RotateCcw size={13} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ConceptVisualizer({ type }) {
  switch (type) {
    case 'relational-schema':
      return <RelationalSchemaViz />;
    case 'execution-order':
      return <ExecutionOrderViz />;
    case 'filter-scanner':
      return <FilterScannerViz />;
    case 'group-buckets':
      return <GroupBucketsViz />;
    case 'join-matcher':
      return <JoinMatcherViz />;
    case 'cte-pipeline':
      return <CtePipelineViz />;
    case 'window-frame':
      return <WindowFrameViz />;
    case 'btree-acid':
      return <BtreeAcidViz />;
    default:
      return <ExecutionOrderViz />;
  }
}
