import React, { useEffect, useMemo, useState } from 'react';
import { X, Copy, Check, BookMarked, Search, Sparkles } from 'lucide-react';

const CHEAT_SECTIONS = [
  {
    id: 'basics',
    topic: 'Basics',
    level: 'Easy',
    category: '1. Querying, Filtering & Sorting (Basics)',
    summary: 'Core clauses to select columns, filter rows, handle NULLs, deduplicate, and paginate.',
    items: [
      {
        title: 'SELECT, Aliases & Sorting',
        note: 'Choose exact columns, rename output with AS, and sort ascending (ASC) or descending (DESC).',
        syntax: 'SELECT col1 AS alias_name, col2 FROM table_name ORDER BY col2 DESC, col1 ASC;',
        example:
          "SELECT name AS title_name, genre, rating\nFROM titles\nORDER BY rating DESC, name ASC;",
      },
      {
        title: 'WHERE with AND / OR / NOT',
        note: 'Filter rows before grouping. Wrap OR conditions in parentheses when mixing with AND.',
        syntax: 'SELECT ... FROM table_name WHERE cond1 AND (cond2 OR cond3);',
        example:
          "SELECT name, release_year, rating\nFROM titles\nWHERE genre = 'Sci-Fi' AND (rating >= 9.0 OR is_original = 1);",
      },
      {
        title: 'IN, BETWEEN & LIKE Wildcards',
        note: 'IN matches a list, BETWEEN is inclusive on both ends, and LIKE uses % (any chars) and _ (1 char).',
        syntax: "WHERE col IN ('A', 'B') AND num BETWEEN 1 AND 5 AND txt LIKE 'Prefix%';",
        example:
          "SELECT title_id, name, genre, release_year\nFROM titles\nWHERE genre IN ('Sci-Fi', 'Thriller')\n  AND release_year BETWEEN 2023 AND 2025\n  AND name LIKE '%Protocol%';",
      },
      {
        title: 'NULL Checks (IS NULL / IS NOT NULL)',
        note: 'Never write = NULL or != NULL (always evaluates to UNKNOWN). Always use IS NULL / IS NOT NULL.',
        syntax: 'WHERE col IS NULL  -- or  WHERE col IS NOT NULL',
        example:
          'SELECT title_id, name, budget_m\nFROM titles\nWHERE budget_m IS NULL\nORDER BY title_id ASC;',
      },
      {
        title: 'DISTINCT, LIMIT & OFFSET',
        note: 'DISTINCT removes duplicate rows; LIMIT & OFFSET paginate sorted results.',
        syntax: 'SELECT DISTINCT col FROM table_name ORDER BY col ASC LIMIT 5 OFFSET 5;',
        example:
          'SELECT DISTINCT country\nFROM users\nORDER BY country ASC\nLIMIT 5 OFFSET 0;',
      },
    ],
  },
  {
    id: 'aggregations',
    topic: 'Aggregations',
    level: 'Easy–Medium',
    category: '2. Aggregations, GROUP BY & Conditional Logic',
    summary: 'Summarize datasets, bucket rows into groups, filter groups with HAVING, and pivot with CASE.',
    items: [
      {
        title: 'COUNT(*), COUNT(col), COUNT(DISTINCT col)',
        note: 'COUNT(*) counts all rows; COUNT(col) skips NULLs; COUNT(DISTINCT col) counts unique non-NULL values.',
        syntax: 'SELECT COUNT(*), COUNT(col), COUNT(DISTINCT col) FROM table_name;',
        example:
          'SELECT COUNT(*) AS total_titles,\n  COUNT(budget_m) AS known_budgets,\n  COUNT(DISTINCT genre) AS unique_genres\nFROM titles;',
      },
      {
        title: 'SUM, AVG, MIN, MAX & ROUND',
        note: 'Aggregate numeric columns across a table or per group. Multiply by 100.0 to avoid integer division.',
        syntax: 'SELECT ROUND(AVG(col), 2), MIN(col), MAX(col), SUM(col) FROM table_name;',
        example:
          'SELECT genre,\n  COUNT(*) AS titles_count,\n  ROUND(AVG(rating), 2) AS avg_rating,\n  MAX(duration_min) AS longest_min\nFROM titles\nGROUP BY genre\nORDER BY avg_rating DESC;',
      },
      {
        title: 'WHERE vs HAVING',
        note: 'WHERE filters individual rows BEFORE grouping; HAVING filters aggregated groups AFTER GROUP BY.',
        syntax: 'SELECT grp, COUNT(*) FROM tbl WHERE ... GROUP BY grp HAVING COUNT(*) >= 2;',
        example:
          "SELECT genre, COUNT(*) AS title_count, ROUND(AVG(rating), 2) AS avg_rating\nFROM titles\nWHERE is_original = 1\nGROUP BY genre\nHAVING COUNT(*) >= 2 AND AVG(rating) >= 8.5\nORDER BY avg_rating DESC;",
      },
      {
        title: 'CASE WHEN & Conditional Aggregation',
        note: 'Bucket values or count/sum specific categories in a single pass using SUM(CASE WHEN ...).',
        syntax: "SUM(CASE WHEN cond THEN 1 ELSE 0 END) AS cond_count",
        example:
          "SELECT plan,\n  SUM(CASE WHEN status = 'Active' THEN 1 ELSE 0 END) AS active_users,\n  ROUND(SUM(CASE WHEN status = 'Active' THEN monthly_price ELSE 0 END), 2) AS active_mrr\nFROM subscriptions\nGROUP BY plan\nORDER BY active_mrr DESC;",
      },
      {
        title: 'COALESCE & NULLIF (Safe Fallbacks)',
        note: 'COALESCE returns the first non-NULL value; NULLIF(x, 0) prevents division-by-zero errors.',
        syntax: 'COALESCE(nullable_col, fallback_val)  |  numerator / NULLIF(denom, 0)',
        example:
          "SELECT title_id, name,\n  COALESCE(budget_m, 0) AS safe_budget,\n  ROUND(rating / NULLIF(duration_min, 0) * 60, 2) AS rating_per_hour\nFROM titles\nLIMIT 6;",
      },
    ],
  },
  {
    id: 'strings_dates',
    topic: 'String & Date',
    level: 'Easy–Medium',
    category: '3. String, Date & Type Casting Functions',
    summary: 'Format strings, extract calendar parts, compute date differences, and cast numeric/text types.',
    items: [
      {
        title: 'String Concatenation, UPPER, LOWER & LENGTH',
        note: 'SQLite uses || for string concatenation. LENGTH counts characters; SUBSTR(s, start, len) slices text.',
        syntax: "UPPER(col) || ' (' || other_col || ')' AS label, LENGTH(col)",
        example:
          "SELECT actor_id,\n  UPPER(name) || ' [' || nationality || ']' AS actor_badge,\n  LENGTH(name) AS name_len\nFROM actors\nORDER BY actor_id ASC;",
      },
      {
        title: 'Date Formatting with strftime()',
        note: "Extract year ('%Y'), year-month ('%Y-%m'), or day ('%d') from ISO date strings.",
        syntax: "strftime('%Y-%m', date_col) AS month_bucket",
        example:
          "SELECT strftime('%Y-%m', watched_at) AS watch_month,\n  COUNT(*) AS sessions,\n  SUM(minutes_watched) AS total_minutes\nFROM watch_history\nGROUP BY watch_month\nORDER BY watch_month ASC;",
      },
      {
        title: 'Date Math with julianday() & date()',
        note: "Subtract julianday() values to get exact days between dates; use date(col, '+1 month') to shift dates.",
        syntax: "CAST(julianday(end_dt) - julianday(start_dt) AS INTEGER) AS days_diff",
        example:
          "SELECT sub_id, started_at, ended_at,\n  CAST(julianday(ended_at) - julianday(started_at) AS INTEGER) AS active_days\nFROM subscriptions\nWHERE ended_at IS NOT NULL;",
      },
    ],
  },
  {
    id: 'joins_sets',
    topic: 'JOINs & Sets',
    level: 'Easy–Medium',
    category: '4. JOINs & Set Operations',
    summary: 'Combine related tables horizontally with JOINs or stack compatible query results vertically.',
    items: [
      {
        title: 'INNER JOIN (Matching Rows Only)',
        note: 'Returns only rows where the join key matches in both tables.',
        syntax: 'SELECT ... FROM a INNER JOIN b ON a.id = b.a_id;',
        example:
          'SELECT t.title_id, t.name AS title, d.name AS director\nFROM titles t\nINNER JOIN directors d ON t.director_id = d.director_id\nORDER BY t.title_id ASC;',
      },
      {
        title: 'LEFT JOIN (Keep All Left Rows)',
        note: 'Keeps every row from the left table even when there is no match on the right (right columns become NULL).',
        syntax: 'SELECT ... FROM left_tbl l LEFT JOIN right_tbl r ON l.id = r.l_id;',
        example:
          "SELECT t.title_id, t.name, COALESCE(d.name, 'Uncredited') AS director\nFROM titles t\nLEFT JOIN directors d ON t.director_id = d.director_id\nORDER BY t.title_id ASC;",
      },
      {
        title: 'LEFT ANTI-JOIN (Find Missing / Unmatched)',
        note: 'LEFT JOIN followed by WHERE right.pk IS NULL finds rows in the left table with zero matches in the right.',
        syntax: 'SELECT l.* FROM l LEFT JOIN r ON l.id = r.l_id WHERE r.id IS NULL;',
        example:
          'SELECT t.title_id, t.name, t.genre\nFROM titles t\nLEFT JOIN watch_history w ON t.title_id = w.title_id\nWHERE w.watch_id IS NULL\nORDER BY t.title_id ASC;',
      },
      {
        title: 'SELF JOIN (Hierarchies & Co-Pairs)',
        note: 'Join a table to itself using two distinct aliases (e.g., user vs referrer, or c1.actor_id < c2.actor_id).',
        syntax: 'SELECT a.col, b.col FROM tbl a LEFT JOIN tbl b ON a.parent_id = b.id;',
        example:
          "SELECT u.username, COALESCE(ref.username, 'Organic') AS referred_by_user\nFROM users u\nLEFT JOIN users ref ON u.referred_by = ref.user_id\nORDER BY u.user_id ASC;",
      },
      {
        title: 'Multi-Table & Many-to-Many JOIN',
        note: 'Chain bridge tables (e.g., actors -> title_cast -> titles) or pre-aggregate subqueries to prevent fan-out.',
        syntax: 'FROM a JOIN bridge ON ... JOIN b ON ...',
        example:
          'SELECT t.name AS title, a.name AS actor, tc.role_name\nFROM title_cast tc\nJOIN titles t ON tc.title_id = t.title_id\nJOIN actors a ON tc.actor_id = a.actor_id\nWHERE tc.billing_order = 1\nORDER BY t.title_id ASC;',
      },
      {
        title: 'UNION ALL, INTERSECT & EXCEPT',
        note: 'UNION ALL stacks rows (faster than UNION which deduplicates); INTERSECT keeps common rows; EXCEPT subtracts.',
        syntax: 'SELECT col FROM q1 UNION ALL SELECT col FROM q2;',
        example:
          'SELECT title_id FROM watch_history\nINTERSECT\nSELECT title_id FROM reviews\nORDER BY title_id ASC;',
      },
    ],
  },
  {
    id: 'ctes_subqueries',
    topic: 'CTEs & Subqueries',
    level: 'Medium–Hard',
    category: '5. Subqueries, CTEs & Recursive Queries',
    summary: 'Break complex analytics into readable named steps, correlated checks, and recursive tree walks.',
    items: [
      {
        title: 'Scalar & IN Subqueries',
        note: 'Compare rows against an overall aggregate or a dynamic list returned by an inner SELECT.',
        syntax: 'WHERE col > (SELECT AVG(col) FROM tbl)',
        example:
          'SELECT title_id, name, rating\nFROM titles\nWHERE rating > (SELECT AVG(rating) FROM titles)\nORDER BY rating DESC;',
      },
      {
        title: 'Correlated Subquery & EXISTS / NOT EXISTS',
        note: 'Inner query references outer alias (t1). EXISTS stops as soon as 1 match is found and is NULL-safe.',
        syntax: 'WHERE EXISTS (SELECT 1 FROM child c WHERE c.parent_id = p.id)',
        example:
          "SELECT d.director_id, d.name\nFROM directors d\nWHERE EXISTS (\n  SELECT 1 FROM titles t\n  WHERE t.director_id = d.director_id AND t.genre = 'Sci-Fi'\n)\nORDER BY d.director_id ASC;",
      },
      {
        title: 'CTE (WITH Clause)',
        note: 'Name intermediate result sets for clean, modular multi-step queries (and reusable aggregations).',
        syntax: 'WITH cte_name AS (SELECT ...) SELECT ... FROM cte_name;',
        example:
          'WITH user_mins AS (\n  SELECT user_id, SUM(minutes_watched) AS total_mins\n  FROM watch_history\n  GROUP BY user_id\n)\nSELECT COUNT(*) AS watchers, ROUND(AVG(total_mins), 1) AS avg_mins\nFROM user_mins;',
      },
      {
        title: 'Recursive CTE (WITH RECURSIVE)',
        note: 'Combine an anchor query + UNION ALL + recursive step referencing the CTE itself to walk trees or generate series.',
        syntax: 'WITH RECURSIVE t AS (anchor UNION ALL recursive_step) SELECT * FROM t;',
        example:
          "WITH RECURSIVE tree AS (\n  SELECT user_id, username, 0 AS depth, username AS path\n  FROM users WHERE user_id = 1\n  UNION ALL\n  SELECT u.user_id, u.username, t.depth + 1, t.path || ' -> ' || u.username\n  FROM users u JOIN tree t ON u.referred_by = t.user_id\n)\nSELECT user_id, username, depth, path FROM tree ORDER BY depth ASC, user_id ASC;",
      },
      {
        title: 'Views (CREATE VIEW)',
        note: 'Save a reusable virtual query under a table-like name without duplicating underlying data.',
        syntax: 'CREATE VIEW view_name AS SELECT ...;',
        example:
          'CREATE VIEW v_top_titles AS\nSELECT title_id, name, genre, rating\nFROM titles\nWHERE rating >= 9.0;',
      },
    ],
  },
  {
    id: 'windows',
    topic: 'Window Functions',
    level: 'Medium–Hard',
    category: '6. Window Functions & Analytics',
    summary: 'Compute rankings, running totals, deltas, and moving averages without collapsing individual rows.',
    items: [
      {
        title: 'OVER () & PARTITION BY',
        note: 'OVER () spans the whole result; PARTITION BY resets the calculation per group while keeping every row.',
        syntax: 'AVG(col) OVER (PARTITION BY grp)  |  SUM(col) OVER ()',
        example:
          'SELECT title_id, name, genre, rating,\n  ROUND(AVG(rating) OVER (PARTITION BY genre), 2) AS genre_avg\nFROM titles\nORDER BY title_id ASC;',
      },
      {
        title: 'ROW_NUMBER, RANK, DENSE_RANK & NTILE',
        note: 'ROW_NUMBER assigns 1,2,3; RANK skips numbers after ties (1,1,3); DENSE_RANK keeps consecutive ranks (1,1,2).',
        syntax: 'DENSE_RANK() OVER (PARTITION BY grp ORDER BY metric DESC)',
        example:
          'SELECT name, genre, rating,\n  ROW_NUMBER() OVER (ORDER BY rating DESC, title_id ASC) AS row_num,\n  RANK() OVER (ORDER BY rating DESC) AS rnk,\n  DENSE_RANK() OVER (ORDER BY rating DESC) AS dense_rnk\nFROM titles;',
      },
      {
        title: 'Top-N Per Group Pattern',
        note: 'Compute ROW_NUMBER() or DENSE_RANK() inside a CTE, then filter WHERE rn <= N in the outer SELECT.',
        syntax: 'WITH ranked AS (SELECT ..., ROW_NUMBER() OVER (PARTITION BY g ORDER BY v DESC) AS rn FROM t) SELECT * FROM ranked WHERE rn <= 2;',
        example:
          'WITH ranked AS (\n  SELECT genre, name, rating,\n    ROW_NUMBER() OVER (PARTITION BY genre ORDER BY rating DESC, title_id ASC) AS rn\n  FROM titles\n)\nSELECT genre, name, rating, rn\nFROM ranked\nWHERE rn <= 2\nORDER BY genre ASC, rn ASC;',
      },
      {
        title: 'LAG & LEAD (Previous / Next Row)',
        note: 'Compare the current row against a previous (LAG) or next (LEAD) row with optional offset & default value.',
        syntax: 'LAG(col, 1, 0) OVER (PARTITION BY grp ORDER BY sort_col)',
        example:
          'SELECT watch_id, watched_at, minutes_watched,\n  minutes_watched - LAG(minutes_watched, 1, 0) OVER (ORDER BY watched_at, watch_id) AS delta_mins\nFROM watch_history\nWHERE user_id = 2;',
      },
      {
        title: 'Window Frames (Rolling / Moving Average)',
        note: 'Control exact sliding window rows with ROWS BETWEEN N PRECEDING AND CURRENT ROW (or 1 FOLLOWING).',
        syntax: 'AVG(col) OVER (ORDER BY dt ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)',
        example:
          'SELECT title_id, name, release_year, budget_m,\n  ROUND(AVG(budget_m) OVER (\n    ORDER BY release_year, title_id\n    ROWS BETWEEN 2 PRECEDING AND CURRENT ROW\n  ), 2) AS rolling_3_avg\nFROM titles\nWHERE budget_m IS NOT NULL;',
      },
    ],
  },
  {
    id: 'ddl_dml',
    topic: 'DDL / DML / ACID',
    level: 'Hard',
    category: '7. DDL, DML, ACID Transactions, Indexes & Triggers',
    summary: 'Design constrained schemas, mutate rows safely, guarantee atomicity, and optimize query plans.',
    items: [
      {
        title: 'CREATE TABLE with Constraints',
        note: 'Enforce data integrity directly in the schema with PRIMARY KEY, REFERENCES, CHECK, UNIQUE, and NOT NULL.',
        syntax: 'CREATE TABLE t (id INTEGER PRIMARY KEY, val REAL CHECK (val > 0), u_id INTEGER REFERENCES users(user_id));',
        example:
          'CREATE TABLE watchlist (\n  id INTEGER PRIMARY KEY,\n  user_id INTEGER NOT NULL REFERENCES users(user_id),\n  title_id INTEGER NOT NULL REFERENCES titles(title_id),\n  priority INTEGER NOT NULL CHECK (priority BETWEEN 1 AND 5),\n  UNIQUE (user_id, title_id)\n);',
      },
      {
        title: 'INSERT, UPSERT (ON CONFLICT) & INSERT SELECT',
        note: 'Use ON CONFLICT(...) DO UPDATE SET excluded.col to insert or update atomically; INSERT INTO ... SELECT copies rows.',
        syntax: 'INSERT INTO tbl (...) VALUES (...) ON CONFLICT(pk) DO UPDATE SET col = excluded.col;',
        example:
          "INSERT INTO reviews (review_id, title_id, user_id, score, comment, created_at)\nVALUES (1, 101, 1, 9, 'Updated review', '2026-03-01')\nON CONFLICT(review_id) DO UPDATE SET\n  score = excluded.score,\n  comment = excluded.comment;",
      },
      {
        title: 'UPDATE & DELETE with Subqueries',
        note: 'Always double-check your WHERE clause before UPDATE or DELETE; use IN / EXISTS to target dynamic sets.',
        syntax: 'UPDATE tbl SET col = val WHERE id IN (SELECT ...);',
        example:
          'UPDATE titles\nSET budget_m = ROUND(budget_m * 1.10, 2)\nWHERE budget_m IS NOT NULL\n  AND title_id IN (SELECT title_id FROM reviews GROUP BY title_id HAVING AVG(score) >= 9.5);',
      },
      {
        title: 'ACID Transactions (BEGIN / COMMIT / ROLLBACK)',
        note: 'Group related writes so either ALL succeed together (COMMIT) or ALL revert cleanly on failure (ROLLBACK).',
        syntax: 'BEGIN; UPDATE ...; UPDATE ...; COMMIT;',
        example:
          "BEGIN;\n  UPDATE users SET plan_tier = 'Standard' WHERE user_id = 12;\n  UPDATE subscriptions SET plan = 'Standard', monthly_price = 13.99 WHERE user_id = 12;\nCOMMIT;",
      },
      {
        title: 'Indexes, EXPLAIN QUERY PLAN & Triggers',
        note: 'Composite indexes speed up filtered/joined lookups; Triggers automate side effects AFTER INSERT/UPDATE.',
        syntax: 'CREATE INDEX idx_name ON tbl(col1, col2);\nEXPLAIN QUERY PLAN SELECT ...;',
        example:
          'CREATE INDEX idx_watch_user_title ON watch_history (user_id, title_id);\nEXPLAIN QUERY PLAN SELECT * FROM watch_history WHERE user_id = 1 AND title_id = 101;',
      },
    ],
  },
];

const TOPIC_FILTERS = ['All Topics', ...CHEAT_SECTIONS.map((s) => s.topic)];

export default function CheatSheetModal({ onClose }) {
  const [selectedTopic, setSelectedTopic] = useState('All Topics');
  const [query, setQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const copy = async (key, code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1300);
    } catch {
      // ignore clipboard error
    }
  };

  const filteredSections = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return CHEAT_SECTIONS.filter((sec) => selectedTopic === 'All Topics' || sec.topic === selectedTopic)
      .map((sec) => {
        if (!needle) return sec;
        const matchingItems = sec.items.filter(
          (item) =>
            item.title.toLowerCase().includes(needle) ||
            item.note.toLowerCase().includes(needle) ||
            item.syntax.toLowerCase().includes(needle) ||
            item.example.toLowerCase().includes(needle)
        );
        return { ...sec, items: matchingItems };
      })
      .filter((sec) => sec.items.length > 0);
  }, [selectedTopic, query]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="cheatsheet-modal" onClick={(e) => e.stopPropagation()}>
        <header className="studio-topbar">
          <div className="studio-crumb">
            <BookMarked size={18} className="text-red" />
            <span className="studio-ep-code">SQLFLIX COMPLETE TOPIC-WISE CHEAT SHEET</span>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close cheat sheet">
            <X size={20} />
          </button>
        </header>

        {/* SQL Order of Execution Banner + Controls */}
        <div className="cheat-toolbar">
          <div className="cheat-exec-order">
            <span className="exec-label">
              <Sparkles size={13} className="text-amber" /> SQL Execution Order:
            </span>
            <div className="exec-steps">
              <span>1. FROM / JOIN</span>
              <span>2. WHERE</span>
              <span>3. GROUP BY</span>
              <span>4. HAVING</span>
              <span>5. SELECT</span>
              <span>6. DISTINCT</span>
              <span>7. ORDER BY</span>
              <span>8. LIMIT</span>
            </div>
          </div>

          <div className="cheat-controls-row">
            <div className="cheat-topic-pills">
              {TOPIC_FILTERS.map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`lvl-pill ${selectedTopic === t ? 'active' : ''}`}
                  onClick={() => setSelectedTopic(t)}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="cheat-search">
              <Search size={14} className="search-icon" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search keyword or example..."
                aria-label="Search cheat sheet"
              />
              {query && (
                <button type="button" className="clear-search" onClick={() => setQuery('')}>
                  ×
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="cheatsheet-body">
          {filteredSections.length === 0 ? (
            <div className="empty-search-state">
              <h3>No cheat sheet topics matched "{query}"</h3>
              <button
                type="button"
                className="nf-btn nf-btn-primary sm"
                onClick={() => {
                  setSelectedTopic('All Topics');
                  setQuery('');
                }}
              >
                Reset Cheat Sheet Filters
              </button>
            </div>
          ) : (
            filteredSections.map((sec) => (
              <section key={sec.id} className="cheat-topic-block">
                <div className="cheat-topic-head">
                  <div>
                    <h3>{sec.category}</h3>
                    <p>{sec.summary}</p>
                  </div>
                  <span className="cheat-level-badge">{sec.level}</span>
                </div>

                <div className="cheatsheet-cards-grid">
                  {sec.items.map((item) => {
                    const key = `${sec.id}-${item.title}`;
                    return (
                      <article key={key} className="cheat-item-card">
                        <div className="cheat-item-head">
                          <h4>{item.title}</h4>
                          <button
                            type="button"
                            className="cheat-copy-btn"
                            onClick={() => copy(key, item.example)}
                            title="Copy SQL example"
                          >
                            {copiedKey === key ? (
                              <>
                                <Check size={12} className="text-green" /> Copied
                              </>
                            ) : (
                              <>
                                <Copy size={12} /> Copy Example
                              </>
                            )}
                          </button>
                        </div>

                        <p className="cheat-item-note">{item.note}</p>

                        <div className="cheat-sub-label">SYNTAX</div>
                        <pre className="cheat-syntax">
                          <code>{item.syntax}</code>
                        </pre>

                        <div className="cheat-sub-label example">STREAMVAULT EXAMPLE</div>
                        <pre className="cheat-code">
                          <code>{item.example}</code>
                        </pre>
                      </article>
                    );
                  })}
                </div>
              </section>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
