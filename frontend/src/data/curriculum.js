export const SEASONS = [
  {
    id: 's1',
    number: 1,
    title: 'Season 1: The Genesis — SQL Foundations',
    tagline: 'From zero database knowledge to querying, filtering, and sorting real tables.',
    level: 'Zero',
    accent: '#E50914',
    badge: 'START HERE',
  },
  {
    id: 's2',
    number: 2,
    title: 'Season 2: Data Alchemy — Aggregations & Logic',
    tagline: 'Transform raw rows into analytics with GROUP BY, HAVING, CASE, and built-in functions.',
    level: 'Beginner',
    accent: '#F59E0B',
    badge: 'ANALYTICS',
  },
  {
    id: 's3',
    number: 3,
    title: 'Season 3: Relational Mastery — JOINs & Sets',
    tagline: 'Connect multiple tables seamlessly using INNER, LEFT, FULL, SELF joins, and UNIONs.',
    level: 'Intermediate',
    accent: '#06B6D4',
    badge: 'ESSENTIAL',
  },
  {
    id: 's4',
    number: 4,
    title: 'Season 4: Modular Power — Subqueries, CTEs & Views',
    tagline: 'Write clean, layered, recursive SQL pipelines using WITH clauses, EXISTS, and Views.',
    level: 'Intermediate+',
    accent: '#8B5CF6',
    badge: 'CLEAN SQL',
  },
  {
    id: 's5',
    number: 5,
    title: 'Season 5: Window Functions — Pro Analytics',
    tagline: 'Master OVER(), PARTITION BY, ROW_NUMBER, RANK, LAG/LEAD, and moving frames.',
    level: 'Advanced',
    accent: '#EC4899',
    badge: 'INTERVIEW FAV',
  },
  {
    id: 's6',
    number: 6,
    title: 'Season 6: Architecture, ACID & Performance',
    tagline: 'Design tables, enforce constraints, run transactions, tune B-Tree indexes, and scale.',
    level: 'Hero',
    accent: '#10B981',
    badge: 'HERO TIER',
  },
];

export const EPISODES = [
  // ==================== SEASON 1: ZERO ====================
  {
    id: 's1e1',
    season: 1,
    episode: 1,
    title: 'Inside the Relational Vault',
    subtitle: 'Tables, rows, columns, primary keys, and foreign keys',
    level: 'Zero',
    duration: '6 min',
    xp: 100,
    match: '99% Match',
    tags: ['RDBMS', 'Schema', 'PK / FK'],
    visualizer: 'relational-schema',
    summary:
      'Every streaming giant runs on relational tables. Learn how tables store entities, how Primary Keys uniquely identify rows, and how Foreign Keys link tables together.',
    syntax: `-- Inspect table structure & count rows
PRAGMA table_info(titles);
SELECT COUNT(*) AS total_titles FROM titles;`,
    concepts: [
      {
        heading: 'Tables, Rows & Columns',
        body: 'A table is a structured grid: columns define attributes (like name, genre, rating) with strict data types, while each row represents one single record (one movie or series).',
      },
      {
        heading: 'Primary Key (PK) vs Foreign Key (FK)',
        body: 'A Primary Key (e.g. titles.title_id) uniquely identifies each row and can never be NULL. A Foreign Key (e.g. titles.director_id) references a Primary Key in another table to form relationships.',
      },
      {
        heading: 'SQL Dialects Note',
        body: 'Core ANSI SQL works identically across PostgreSQL, MySQL, SQL Server, and SQLite (running live in your browser via WebAssembly!).',
      },
    ],
    starterSql: `-- Explore the directors table
SELECT * FROM directors;`,
    challenge: {
      prompt: 'Fetch all columns and all rows from the actors table to inspect our talent roster.',
      hint: 'Use SELECT * FROM table_name;',
      starterCode: '-- Write your query below\n',
      solutionSql: 'SELECT * FROM actors;',
      ordered: false,
      requiredPattern: 'select\\s+\\*\\s+from\\s+actors',
      patternHint: 'Use SELECT * FROM actors;',
    },
  },
  {
    id: 's1e2',
    season: 1,
    episode: 2,
    title: 'SELECT, FROM & Column Aliases',
    subtitle: 'Pick exact columns, compute expressions, and rename outputs with AS',
    level: 'Zero',
    duration: '7 min',
    xp: 120,
    match: '98% Match',
    tags: ['SELECT', 'FROM', 'AS'],
    visualizer: 'execution-order',
    summary:
      'Avoid SELECT * in production! Learn to project only the columns you need, create derived math columns, and give clean readable names with AS.',
    syntax: `SELECT
  name AS show_title,
  rating,
  duration_min / 60.0 AS hours
FROM titles;`,
    concepts: [
      {
        heading: 'Column Projection',
        body: 'Listing specific columns after SELECT reduces network bandwidth and makes queries self-documenting.',
      },
      {
        heading: 'Computed Expressions & Aliases',
        body: 'You can perform arithmetic (+, -, *, /) or string concatenation (|| in SQLite/Postgres) right inside SELECT, and label the column with AS.',
      },
      {
        heading: 'Logical Execution Order',
        body: 'Even though you write SELECT first, SQL reads FROM first to load the table, then evaluates your SELECT expressions.',
      },
    ],
    starterSql: `SELECT
  name AS title_name,
  genre,
  ROUND(duration_min / 60.0, 2) AS duration_hours
FROM titles;`,
    challenge: {
      prompt: 'Select name, genre, and rating from titles, plus a calculated column rating * 10 aliased as score_100.',
      hint: 'SELECT name, genre, rating, rating * 10 AS score_100 FROM titles;',
      starterCode: 'SELECT \nFROM titles;',
      solutionSql: 'SELECT name, genre, rating, rating * 10 AS score_100 FROM titles;',
      ordered: false,
      requiredPattern: '\\bas\\b',
      patternHint: 'Include an alias using AS score_100.',
    },
  },
  {
    id: 's1e3',
    season: 1,
    episode: 3,
    title: 'WHERE Filtering & Boolean Logic',
    subtitle: 'Filter rows precisely with =, !=, >, <, AND, OR, and NOT',
    level: 'Zero',
    duration: '8 min',
    xp: 140,
    match: '99% Match',
    tags: ['WHERE', 'AND / OR', 'Operators'],
    visualizer: 'filter-scanner',
    summary:
      'Turn huge catalogs into targeted results. Master comparison operators and Boolean precedence (always wrap OR conditions in parentheses when mixing with AND!).',
    syntax: `SELECT name, genre, rating
FROM titles
WHERE (genre = 'Sci-Fi' OR genre = 'Thriller')
  AND rating >= 8.8;`,
    concepts: [
      {
        heading: 'Comparison Operators',
        body: 'Use = for equality (never ==), != or <> for inequality, and >, >=, <, <= for numeric or alphabetical/date comparisons.',
      },
      {
        heading: 'Operator Precedence Trap',
        body: 'AND binds tighter than OR! Without parentheses, A OR B AND C means A OR (B AND C). Always use parentheses for clarity.',
      },
    ],
    starterSql: `SELECT name, type, genre, release_year, rating
FROM titles
WHERE type = 'Series' AND rating >= 8.7;`,
    challenge: {
      prompt: 'Find the name and rating of all Sci-Fi titles released in 2024 or later (release_year >= 2024) with rating > 8.5.',
      hint: 'Combine genre = \'Sci-Fi\', release_year >= 2024, and rating > 8.5 with AND.',
      starterCode: 'SELECT name, rating\nFROM titles\nWHERE ',
      solutionSql: "SELECT name, rating FROM titles WHERE genre = 'Sci-Fi' AND release_year >= 2024 AND rating > 8.5;",
      ordered: false,
      requiredPattern: '\\bwhere\\b',
      patternHint: 'Use a WHERE clause to filter rows.',
    },
  },
  {
    id: 's1e4',
    season: 1,
    episode: 4,
    title: 'Wildcards, Ranges & The NULL Trap',
    subtitle: 'LIKE, IN, BETWEEN, and why = NULL never works',
    level: 'Zero',
    duration: '9 min',
    xp: 150,
    match: '97% Match',
    tags: ['LIKE', 'IN', 'BETWEEN', 'IS NULL'],
    visualizer: 'filter-scanner',
    summary:
      'Search text patterns with % and _, match lists cleanly with IN, check inclusive ranges with BETWEEN, and handle missing values properly with IS NULL.',
    syntax: `SELECT name, budget_m
FROM titles
WHERE genre IN ('Sci-Fi', 'Action')
  AND release_year BETWEEN 2022 AND 2025
  AND budget_m IS NOT NULL;`,
    concepts: [
      {
        heading: 'Pattern Matching with LIKE',
        body: '% matches zero or more characters; _ matches exactly one character. Example: name LIKE \'%Protocol%\' finds Crimson Protocol.',
      },
      {
        heading: 'IN & BETWEEN',
        body: 'IN checks membership in a list cleanly instead of chained ORs. BETWEEN a AND b is inclusive on both ends.',
      },
      {
        heading: 'Three-Valued Logic (NULL)',
        body: 'NULL means unknown, not zero or empty string. NULL = NULL evaluates to UNKNOWN! Always use IS NULL or IS NOT NULL.',
      },
    ],
    starterSql: `SELECT name, genre, budget_m, director_id
FROM titles
WHERE budget_m IS NULL OR director_id IS NULL;`,
    challenge: {
      prompt: 'Find the title_id and name of all titles whose genre is IN (\'Drama\', \'Thriller\') AND name contains the letter \'o\' (LIKE \'%o%\') AND budget_m IS NOT NULL.',
      hint: 'Use genre IN (\'Drama\', \'Thriller\') AND name LIKE \'%o%\' AND budget_m IS NOT NULL.',
      starterCode: 'SELECT title_id, name\nFROM titles\nWHERE ',
      solutionSql: "SELECT title_id, name FROM titles WHERE genre IN ('Drama', 'Thriller') AND name LIKE '%o%' AND budget_m IS NOT NULL;",
      ordered: false,
      requiredPattern: '\\b(in|like|is\\s+not\\s+null)\\b',
      patternHint: 'Use IN, LIKE, and IS NOT NULL.',
    },
  },
  {
    id: 's1e5',
    season: 1,
    episode: 5,
    title: 'Sorting, Deduplication & Pagination',
    subtitle: 'ORDER BY, DISTINCT, LIMIT, and OFFSET',
    level: 'Zero',
    duration: '7 min',
    xp: 150,
    match: '98% Match',
    tags: ['ORDER BY', 'DISTINCT', 'LIMIT'],
    visualizer: 'execution-order',
    summary:
      'Build Top-N leaderboards and paginated feeds. Learn multi-column sorting, unique value extraction with DISTINCT, and pagination with LIMIT & OFFSET.',
    syntax: `SELECT DISTINCT genre
FROM titles
ORDER BY genre ASC
LIMIT 5 OFFSET 0;`,
    concepts: [
      {
        heading: 'ORDER BY Multi-Column Tie-Breaking',
        body: 'Sort by primary column DESC, then secondary column ASC to break ties deterministically: ORDER BY rating DESC, name ASC.',
      },
      {
        heading: 'DISTINCT Deduplication',
        body: 'SELECT DISTINCT removes duplicate rows from the output. Remember it applies to the entire combination of selected columns.',
      },
      {
        heading: 'LIMIT & OFFSET',
        body: 'LIMIT caps returned rows (great for Top-5). OFFSET skips rows for pagination: Page 2 of 5 items is LIMIT 5 OFFSET 5.',
      },
    ],
    starterSql: `SELECT name, genre, rating, release_year
FROM titles
ORDER BY rating DESC, release_year DESC
LIMIT 5;`,
    challenge: {
      prompt: 'Return the top 3 highest-rated Movies (type = \'Movie\'), showing name and rating, ordered by rating DESC and then name ASC for ties.',
      hint: 'Filter WHERE type = \'Movie\', ORDER BY rating DESC, name ASC, and LIMIT 3.',
      starterCode: 'SELECT name, rating\nFROM titles\n',
      solutionSql: "SELECT name, rating FROM titles WHERE type = 'Movie' ORDER BY rating DESC, name ASC LIMIT 3;",
      ordered: true,
      requiredPattern: 'order\\s+by[\\s\\S]*limit\\s+3',
      patternHint: 'Make sure to use ORDER BY ... LIMIT 3.',
    },
  },

  // ==================== SEASON 2: BEGINNER ====================
  {
    id: 's2e1',
    season: 2,
    episode: 1,
    title: 'Aggregate Powerhouse Functions',
    subtitle: 'Summarize entire tables with COUNT, SUM, AVG, MIN, and MAX',
    level: 'Beginner',
    duration: '8 min',
    xp: 170,
    match: '99% Match',
    tags: ['COUNT', 'SUM', 'AVG', 'MIN/MAX'],
    visualizer: 'group-buckets',
    summary:
      'Collapse thousands of rows into executive KPIs. Learn the subtle crucial difference between COUNT(*) and COUNT(column).',
    syntax: `SELECT
  COUNT(*) AS total_titles,
  COUNT(budget_m) AS titles_with_budget,
  ROUND(AVG(rating), 2) AS avg_rating,
  MAX(rating) AS peak_rating
FROM titles;`,
    concepts: [
      {
        heading: 'COUNT(*) vs COUNT(col) vs COUNT(DISTINCT col)',
        body: 'COUNT(*) counts every row including NULLs. COUNT(budget_m) ignores rows where budget_m is NULL! COUNT(DISTINCT genre) counts unique non-null values.',
      },
      {
        heading: 'NULLs in AVG and SUM',
        body: 'All standard aggregates (AVG, SUM, MIN, MAX) silently ignore NULL values—so AVG(budget_m) divides by non-null rows only.',
      },
    ],
    starterSql: `SELECT
  COUNT(*) AS total_catalog,
  COUNT(DISTINCT genre) AS unique_genres,
  ROUND(AVG(rating), 2) AS avg_rating,
  SUM(budget_m) AS total_budget_m
FROM titles;`,
    challenge: {
      prompt: 'Calculate total_reviews (COUNT(*)), avg_score (ROUND(AVG(score), 2)), and highest_score (MAX(score)) from the reviews table.',
      hint: 'SELECT COUNT(*) AS total_reviews, ROUND(AVG(score), 2) AS avg_score, MAX(score) AS highest_score FROM reviews;',
      starterCode: 'SELECT \nFROM reviews;',
      solutionSql: 'SELECT COUNT(*) AS total_reviews, ROUND(AVG(score), 2) AS avg_score, MAX(score) AS highest_score FROM reviews;',
      ordered: false,
      requiredPattern: '(?=[\\s\\S]*count\\()(?=[\\s\\S]*avg\\()(?=[\\s\\S]*max\\()',
      patternHint: 'Use COUNT, AVG, and MAX in your SELECT list.',
    },
  },
  {
    id: 's2e2',
    season: 2,
    episode: 2,
    title: 'GROUP BY & Data Bucketing',
    subtitle: 'Split tables into groups and compute per-group metrics',
    level: 'Beginner',
    duration: '9 min',
    xp: 180,
    match: '99% Match',
    tags: ['GROUP BY', 'Buckets', 'Metrics'],
    visualizer: 'group-buckets',
    summary:
      'Group rows by one or more columns to answer business questions like "average rating per genre" or "watch time per device".',
    syntax: `SELECT
  genre,
  COUNT(*) AS title_count,
  ROUND(AVG(rating), 2) AS avg_rating
FROM titles
GROUP BY genre
ORDER BY avg_rating DESC;`,
    concepts: [
      {
        heading: 'The Golden Rule of GROUP BY',
        body: 'Every non-aggregated column in SELECT MUST appear in the GROUP BY clause. Otherwise the database does not know which row’s value to display for the group.',
      },
      {
        heading: 'Multi-Column Grouping',
        body: 'GROUP BY type, genre creates one summary row for every unique (type, genre) combination.',
      },
    ],
    starterSql: `SELECT
  device,
  COUNT(*) AS sessions,
  SUM(minutes_watched) AS total_minutes
FROM watch_history
GROUP BY device
ORDER BY total_minutes DESC;`,
    challenge: {
      prompt: 'From watch_history, find each user_id and their total minutes_watched (aliased as total_minutes), ordered by total_minutes DESC.',
      hint: 'Group by user_id and use SUM(minutes_watched) AS total_minutes.',
      starterCode: 'SELECT user_id, \nFROM watch_history\n',
      solutionSql: 'SELECT user_id, SUM(minutes_watched) AS total_minutes FROM watch_history GROUP BY user_id ORDER BY total_minutes DESC;',
      ordered: true,
      requiredPattern: 'group\\s+by\\s+user_id',
      patternHint: 'Use GROUP BY user_id.',
    },
  },
  {
    id: 's2e3',
    season: 2,
    episode: 3,
    title: 'HAVING vs WHERE Showdown',
    subtitle: 'Filter rows before grouping vs filtering groups after aggregation',
    level: 'Beginner',
    duration: '8 min',
    xp: 190,
    match: '98% Match',
    tags: ['HAVING', 'WHERE', 'Execution Order'],
    visualizer: 'group-buckets',
    summary:
      'Why does WHERE AVG(rating) > 8.5 throw an error? Learn the exact pipeline separation between WHERE (row-level) and HAVING (group-level).',
    syntax: `SELECT
  genre,
  COUNT(*) AS recent_count,
  ROUND(AVG(rating), 2) AS avg_rating
FROM titles
WHERE release_year >= 2022
GROUP BY genre
HAVING COUNT(*) >= 2
ORDER BY avg_rating DESC;`,
    concepts: [
      {
        heading: 'WHERE Runs Before GROUP BY',
        body: 'WHERE discards individual rows before any buckets are formed. You cannot reference aggregate functions inside WHERE.',
      },
      {
        heading: 'HAVING Runs After GROUP BY',
        body: 'HAVING inspects each completed bucket and keeps only the groups that satisfy your aggregate condition (e.g. HAVING COUNT(*) >= 3).',
      },
    ],
    starterSql: `SELECT
  genre,
  COUNT(*) AS num_titles,
  ROUND(AVG(rating), 2) AS avg_rating
FROM titles
GROUP BY genre
HAVING COUNT(*) >= 2 AND AVG(rating) >= 8.5;`,
    challenge: {
      prompt: 'From titles, group by director_id (ignoring NULL director_id via WHERE) and return director_id and COUNT(*) AS title_count for directors who have at least 2 titles (HAVING COUNT(*) >= 2), ordered by title_count DESC, director_id ASC.',
      hint: 'WHERE director_id IS NOT NULL -> GROUP BY director_id -> HAVING COUNT(*) >= 2.',
      starterCode: 'SELECT director_id, COUNT(*) AS title_count\nFROM titles\n',
      solutionSql: 'SELECT director_id, COUNT(*) AS title_count FROM titles WHERE director_id IS NOT NULL GROUP BY director_id HAVING COUNT(*) >= 2 ORDER BY title_count DESC, director_id ASC;',
      ordered: true,
      requiredPattern: 'having\\s+count',
      patternHint: 'Use HAVING COUNT(*) >= 2.',
    },
  },
  {
    id: 's2e4',
    season: 2,
    episode: 4,
    title: 'CASE WHEN, COALESCE & Conditional Logic',
    subtitle: 'Add branching logic and conditional aggregations inside SQL',
    level: 'Beginner',
    duration: '10 min',
    xp: 200,
    match: '99% Match',
    tags: ['CASE WHEN', 'COALESCE', 'Pivot'],
    visualizer: 'group-buckets',
    summary:
      'Write if-else branches right inside SQL queries, replace NULLs gracefully with COALESCE, and build conditional counts using SUM(CASE WHEN ... THEN 1 ELSE 0 END).',
    syntax: `SELECT
  name,
  rating,
  CASE
    WHEN rating >= 9.0 THEN 'Blockbuster'
    WHEN rating >= 8.0 THEN 'Critically Acclaimed'
    ELSE 'Catalog Hit'
  END AS tier,
  COALESCE(budget_m, 0) AS safe_budget
FROM titles;`,
    concepts: [
      {
        heading: 'Searched CASE Expressions',
        body: 'SQL evaluates WHEN conditions top-to-bottom and returns the first match. Always include ELSE (otherwise unmatched rows become NULL).',
      },
      {
        heading: 'Conditional Aggregation Trick',
        body: 'Count subsets in a single pass: SUM(CASE WHEN completed = 1 THEN 1 ELSE 0 END) AS completed_watches.',
      },
      {
        heading: 'COALESCE & NULLIF',
        body: 'COALESCE(a, b, 0) returns the first non-NULL value. NULLIF(a, b) returns NULL if a = b (life-saver to prevent division by zero: x / NULLIF(y, 0)).',
      },
    ],
    starterSql: `SELECT
  device,
  COUNT(*) AS total_streams,
  SUM(CASE WHEN completed = 1 THEN 1 ELSE 0 END) AS finished_streams
FROM watch_history
GROUP BY device;`,
    challenge: {
      prompt: 'For each title in titles, select name, COALESCE(budget_m, 0) AS budget_m, and a column tier using CASE: \'Mega\' when budget_m >= 100, \'Mid\' when budget_m >= 40, and \'Indie\' otherwise (including NULL). Order by title_id ASC.',
      hint: 'Use COALESCE(budget_m, 0) and CASE WHEN budget_m >= 100 THEN \'Mega\' WHEN budget_m >= 40 THEN \'Mid\' ELSE \'Indie\' END AS tier.',
      starterCode: 'SELECT name, COALESCE(budget_m, 0) AS budget_m,\n  CASE\n  END AS tier\nFROM titles\nORDER BY title_id ASC;',
      solutionSql: "SELECT name, COALESCE(budget_m, 0) AS budget_m, CASE WHEN budget_m >= 100 THEN 'Mega' WHEN budget_m >= 40 THEN 'Mid' ELSE 'Indie' END AS tier FROM titles ORDER BY title_id ASC;",
      ordered: true,
      requiredPattern: '(?=[\\s\\S]*coalesce\\()(?=[\\s\\S]*case[\\s\\S]*when)',
      patternHint: 'Use both COALESCE and CASE WHEN.',
    },
  },
  {
    id: 's2e5',
    season: 2,
    episode: 5,
    title: 'String, Date & Type Casting Mastery',
    subtitle: 'Clean text, extract dates, round numbers, and CAST types',
    level: 'Beginner',
    duration: '8 min',
    xp: 190,
    match: '96% Match',
    tags: ['Strings', 'Dates', 'CAST'],
    visualizer: 'execution-order',
    summary:
      'Real-world data is messy. Learn scalar functions for string normalization, date bucketing with strftime, and explicit type conversions with CAST.',
    syntax: `SELECT
  UPPER(username) AS handle,
  SUBSTR(email, INSTR(email, '@') + 1) AS domain,
  strftime('%Y-%m', signup_date) AS cohort_month
FROM users;`,
    concepts: [
      {
        heading: 'Essential String Functions',
        body: 'UPPER(), LOWER(), TRIM(), LENGTH(), SUBSTR(str, start, len), REPLACE(str, old, new), and || for concatenation.',
      },
      {
        heading: 'Date Extraction',
        body: 'In SQLite use strftime(\'%Y-%m\', date_col) (in Postgres: DATE_TRUNC(\'month\', date_col) or EXTRACT(YEAR FROM date_col)).',
      },
      {
        heading: 'Integer Division Trap & CAST',
        body: 'In SQLite & Postgres, 5 / 2 equals 2 (integer division)! Use CAST(x AS REAL) / y or 1.0 * x / y to get 2.5.',
      },
    ],
    starterSql: `SELECT
  strftime('%Y-%m', watched_at) AS watch_month,
  COUNT(*) AS streams,
  ROUND(AVG(minutes_watched), 1) AS avg_mins
FROM watch_history
GROUP BY watch_month
ORDER BY watch_month;`,
    challenge: {
      prompt: 'From users, select user_id, UPPER(username) AS upper_name, and the signup year using strftime(\'%Y\', signup_date) AS signup_year, ordered by user_id ASC.',
      hint: 'SELECT user_id, UPPER(username) AS upper_name, strftime(\'%Y\', signup_date) AS signup_year FROM users ORDER BY user_id ASC;',
      starterCode: 'SELECT user_id, \nFROM users\nORDER BY user_id ASC;',
      solutionSql: "SELECT user_id, UPPER(username) AS upper_name, strftime('%Y', signup_date) AS signup_year FROM users ORDER BY user_id ASC;",
      ordered: true,
      requiredPattern: 'upper\\([\\s\\S]*strftime\\(',
      patternHint: 'Use UPPER() and strftime().',
    },
  },

  // ==================== SEASON 3: INTERMEDIATE ====================
  {
    id: 's3e1',
    season: 3,
    episode: 1,
    title: 'INNER JOIN & Table Aliases',
    subtitle: 'Merge normalized tables on matching Foreign Keys',
    level: 'Intermediate',
    duration: '10 min',
    xp: 220,
    match: '100% Match',
    tags: ['INNER JOIN', 'ON', 'Aliases'],
    visualizer: 'join-matcher',
    summary:
      'Relational databases split data across normalized tables to avoid duplication. INNER JOIN recombines them whenever keys match on both sides.',
    syntax: `SELECT
  t.name AS title,
  t.genre,
  d.name AS director,
  d.country
FROM titles t
INNER JOIN directors d
  ON t.director_id = d.director_id;`,
    concepts: [
      {
        heading: 'Always Qualify Column Names',
        body: 'Both titles and directors have a column called name! Use table aliases (t.name, d.name) to prevent "ambiguous column name" errors.',
      },
      {
        heading: 'What INNER JOIN Drops',
        body: 'Notice "The Last Algorithm" has director_id = NULL, and director "Viktor Novak" has no titles. INNER JOIN excludes both because there is no matching pair.',
      },
    ],
    starterSql: `SELECT t.name AS title, t.rating, d.name AS director_name
FROM titles t
INNER JOIN directors d ON t.director_id = d.director_id
ORDER BY t.rating DESC;`,
    challenge: {
      prompt: 'Join watch_history (w) with users (u) on user_id to return u.username, w.title_id, and w.minutes_watched for completed watches (w.completed = 1), ordered by w.watch_id ASC.',
      hint: 'INNER JOIN users u ON w.user_id = u.user_id WHERE w.completed = 1 ORDER BY w.watch_id ASC.',
      starterCode: 'SELECT u.username, w.title_id, w.minutes_watched\nFROM watch_history w\n',
      solutionSql: 'SELECT u.username, w.title_id, w.minutes_watched FROM watch_history w INNER JOIN users u ON w.user_id = u.user_id WHERE w.completed = 1 ORDER BY w.watch_id ASC;',
      ordered: true,
      requiredPattern: 'join\\s+users',
      patternHint: 'Use JOIN users to connect watch_history and users.',
    },
  },
  {
    id: 's3e2',
    season: 3,
    episode: 2,
    title: 'LEFT JOIN & Finding Missing Records',
    subtitle: 'Preserve unmatched rows and catch orphans with IS NULL',
    level: 'Intermediate',
    duration: '10 min',
    xp: 240,
    match: '99% Match',
    tags: ['LEFT JOIN', 'Anti-Join', 'NULL Padding'],
    visualizer: 'join-matcher',
    summary:
      'Keep every row from your left table even when there is no match on the right. Plus learn the legendary "Left Anti-Join" pattern to find inactive users or unreviewed movies.',
    syntax: `SELECT d.name AS director, COUNT(t.title_id) AS titles_count
FROM directors d
LEFT JOIN titles t ON d.director_id = t.director_id
GROUP BY d.director_id, d.name;`,
    concepts: [
      {
        heading: 'Left Anti-Join Pattern',
        body: 'Want to find users who have NEVER watched anything? LEFT JOIN watch_history and filter WHERE w.watch_id IS NULL!',
      },
      {
        heading: 'WHERE vs ON Filter Trap in LEFT JOIN',
        body: 'Putting a right-table filter in WHERE (e.g. WHERE t.rating > 8) silently turns your LEFT JOIN into an INNER JOIN! Filter right-table conditions inside ON instead.',
      },
    ],
    starterSql: `-- Left Anti-Join: Find users with zero watch history
SELECT u.user_id, u.username, u.country
FROM users u
LEFT JOIN watch_history w ON u.user_id = w.user_id
WHERE w.watch_id IS NULL;`,
    challenge: {
      prompt: 'Use LEFT JOIN to list ALL directors (d.name) and the count of their titles (COUNT(t.title_id) AS title_count), ordered by title_count DESC, d.name ASC. (Viktor Novak should appear with 0!)',
      hint: 'FROM directors d LEFT JOIN titles t ON d.director_id = t.director_id GROUP BY d.director_id, d.name (note: use COUNT(t.title_id), NOT COUNT(*), so 0 is counted accurately!).',
      starterCode: 'SELECT d.name, \nFROM directors d\n',
      solutionSql: 'SELECT d.name, COUNT(t.title_id) AS title_count FROM directors d LEFT JOIN titles t ON d.director_id = t.director_id GROUP BY d.director_id, d.name ORDER BY title_count DESC, d.name ASC;',
      ordered: true,
      requiredPattern: 'left\\s+(outer\\s+)?join',
      patternHint: 'Use LEFT JOIN.',
    },
  },
  {
    id: 's3e3',
    season: 3,
    episode: 3,
    title: 'FULL OUTER, CROSS & SELF JOINs',
    subtitle: 'Symmetric matching, Cartesian products, and hierarchical self-references',
    level: 'Intermediate',
    duration: '11 min',
    xp: 260,
    match: '97% Match',
    tags: ['FULL JOIN', 'CROSS JOIN', 'SELF JOIN'],
    visualizer: 'join-matcher',
    summary:
      'Go beyond basic joins. Match unmatched rows from BOTH sides with FULL OUTER JOIN, generate combinations with CROSS JOIN, and traverse referral trees with SELF JOIN.',
    syntax: `-- Self Join: Who referred whom?
SELECT
  u.username AS user_name,
  ref.username AS referred_by_user
FROM users u
LEFT JOIN users ref ON u.referred_by = ref.user_id;`,
    concepts: [
      {
        heading: 'SELF JOIN',
        body: 'A table joins to itself using two different aliases! Crucial for org charts (employee -> manager_id) and referral chains (user -> referred_by).',
      },
      {
        heading: 'FULL OUTER JOIN',
        body: 'Keeps all rows from BOTH tables, padding NULLs wherever a match is missing on either side (supported natively in SQLite 3.39+ & Postgres).',
      },
      {
        heading: 'CROSS JOIN',
        body: 'Produces every possible pair (M × N rows) without an ON clause—handy for generating date × category calendars or recommendation matrices.',
      },
    ],
    starterSql: `SELECT
  t.name AS title,
  d.name AS director
FROM titles t
FULL OUTER JOIN directors d
  ON t.director_id = d.director_id
WHERE t.title_id IS NULL OR d.director_id IS NULL;`,
    challenge: {
      prompt: 'Write a SELF JOIN on users (u LEFT JOIN users r ON u.referred_by = r.user_id) returning u.username, and COALESCE(r.username, \'Direct Signup\') AS referrer, ordered by u.user_id ASC.',
      hint: 'Join users u to users r on u.referred_by = r.user_id.',
      starterCode: 'SELECT u.username, \nFROM users u\n',
      solutionSql: "SELECT u.username, COALESCE(r.username, 'Direct Signup') AS referrer FROM users u LEFT JOIN users r ON u.referred_by = r.user_id ORDER BY u.user_id ASC;",
      ordered: true,
      requiredPattern: 'join\\s+users\\s+\\w+',
      patternHint: 'Self-join the users table to itself with an alias.',
    },
  },
  {
    id: 's3e4',
    season: 3,
    episode: 4,
    title: 'Multi-Table & Many-to-Many Joins',
    subtitle: 'Navigate junction tables like title_cast across 3+ tables',
    level: 'Intermediate',
    duration: '10 min',
    xp: 260,
    match: '99% Match',
    tags: ['Many-to-Many', 'Junction Table', '3-Way Join'],
    visualizer: 'join-matcher',
    summary:
      'One movie has many actors, and one actor stars in many movies. Learn to chain JOINs through a bridge (junction) table like title_cast.',
    syntax: `SELECT
  t.name AS title,
  a.name AS actor,
  tc.role_name
FROM titles t
JOIN title_cast tc ON t.title_id = tc.title_id
JOIN actors a ON tc.actor_id = a.actor_id
WHERE tc.billing_order = 1;`,
    concepts: [
      {
        heading: 'Junction / Bridge Tables',
        body: 'Relational databases model Many-to-Many relationships using a middle table holding foreign keys to both sides (title_cast holds title_id and actor_id).',
      },
      {
        heading: 'Chaining Joins Cleanly',
        body: 'Each JOIN builds on the previous result set. Keep join conditions aligned and readable, one table per line.',
      },
    ],
    starterSql: `SELECT
  a.name AS actor_name,
  COUNT(tc.title_id) AS credits,
  ROUND(AVG(t.rating), 2) AS avg_title_rating
FROM actors a
JOIN title_cast tc ON a.actor_id = tc.actor_id
JOIN titles t ON tc.title_id = t.title_id
GROUP BY a.actor_id, a.name
ORDER BY credits DESC;`,
    challenge: {
      prompt: 'Join actors (a), title_cast (tc), and titles (t) to find all titles starring \'Maya Lin\' (a.name = \'Maya Lin\'). Return t.name AS title, tc.role_name, and t.release_year, ordered by t.release_year DESC, t.name ASC.',
      hint: 'JOIN title_cast tc ON a.actor_id = tc.actor_id JOIN titles t ON tc.title_id = t.title_id WHERE a.name = \'Maya Lin\'.',
      starterCode: 'SELECT t.name AS title, tc.role_name, t.release_year\nFROM actors a\n',
      solutionSql: "SELECT t.name AS title, tc.role_name, t.release_year FROM actors a JOIN title_cast tc ON a.actor_id = tc.actor_id JOIN titles t ON tc.title_id = t.title_id WHERE a.name = 'Maya Lin' ORDER BY t.release_year DESC, t.name ASC;",
      ordered: true,
      requiredPattern: 'join\\s+title_cast[\\s\\S]*join\\s+titles',
      patternHint: 'Chain JOIN title_cast and JOIN titles.',
    },
  },
  {
    id: 's3e5',
    season: 3,
    episode: 5,
    title: 'Set Operations: UNION, INTERSECT, EXCEPT',
    subtitle: 'Stack and compare query results vertically',
    level: 'Intermediate',
    duration: '8 min',
    xp: 240,
    match: '95% Match',
    tags: ['UNION ALL', 'INTERSECT', 'EXCEPT'],
    visualizer: 'join-matcher',
    summary:
      'While JOINs combine columns horizontally, Set Operations combine rows vertically! Understand the speed win of UNION ALL over UNION.',
    syntax: `-- Titles watched by user 1 EXCEPT those watched by user 8
SELECT title_id FROM watch_history WHERE user_id = 1
EXCEPT
SELECT title_id FROM watch_history WHERE user_id = 8;`,
    concepts: [
      {
        heading: 'UNION vs UNION ALL',
        body: 'UNION deduplicates rows (requiring an expensive sort/hash). UNION ALL keeps all rows and is significantly faster when duplicates don’t matter or can’t happen.',
      },
      {
        heading: 'INTERSECT & EXCEPT',
        body: 'INTERSECT returns rows present in BOTH queries. EXCEPT (MINUS in Oracle) returns rows in the first query that are missing from the second.',
      },
      {
        heading: 'Rule of Set Operations',
        body: 'Both SELECT statements must return the exact same number of columns with compatible types.',
      },
    ],
    starterSql: `SELECT name AS person_name, 'Director' AS role FROM directors
UNION ALL
SELECT name AS person_name, 'Actor' AS role FROM actors
ORDER BY role, person_name;`,
    challenge: {
      prompt: 'Use INTERSECT to find the title_ids that have been BOTH watched (in watch_history) AND reviewed (in reviews). Order the result by title_id ASC.',
      hint: 'SELECT title_id FROM watch_history INTERSECT SELECT title_id FROM reviews ORDER BY title_id ASC;',
      starterCode: 'SELECT title_id FROM watch_history\n',
      solutionSql: 'SELECT title_id FROM watch_history INTERSECT SELECT title_id FROM reviews ORDER BY title_id ASC;',
      ordered: true,
      requiredPattern: '\\bintersect\\b',
      patternHint: 'Use the INTERSECT operator.',
    },
  },

  // ==================== SEASON 4: INTERMEDIATE+ ====================
  {
    id: 's4e1',
    season: 4,
    episode: 1,
    title: 'Subqueries in WHERE, SELECT & FROM',
    subtitle: 'Nest queries inside queries for dynamic comparisons',
    level: 'Intermediate+',
    duration: '10 min',
    xp: 280,
    match: '98% Match',
    tags: ['Subquery', 'Scalar', 'Derived Table'],
    visualizer: 'cte-pipeline',
    summary:
      'Compare every movie against the dynamic catalog average without hardcoding numbers, or query a derived subtable in FROM.',
    syntax: `SELECT name, genre, rating
FROM titles
WHERE rating > (SELECT AVG(rating) FROM titles)
ORDER BY rating DESC;`,
    concepts: [
      {
        heading: 'Scalar Subqueries',
        body: 'A subquery returning 1 row × 1 column can sit anywhere a constant sits—like inside WHERE rating > (...) or inside SELECT.',
      },
      {
        heading: 'List Subqueries with IN',
        body: 'WHERE user_id IN (SELECT user_id FROM subscriptions WHERE plan = \'Premium\') filters by a dynamic list of IDs.',
      },
    ],
    starterSql: `SELECT
  name,
  rating,
  ROUND(rating - (SELECT AVG(rating) FROM titles), 2) AS diff_from_avg
FROM titles
ORDER BY diff_from_avg DESC;`,
    challenge: {
      prompt: 'Find the name and budget_m of all titles whose budget_m is strictly greater than the average budget_m of all titles, ordered by budget_m DESC.',
      hint: 'WHERE budget_m > (SELECT AVG(budget_m) FROM titles) ORDER BY budget_m DESC;',
      starterCode: 'SELECT name, budget_m\nFROM titles\nWHERE ',
      solutionSql: 'SELECT name, budget_m FROM titles WHERE budget_m > (SELECT AVG(budget_m) FROM titles) ORDER BY budget_m DESC;',
      ordered: true,
      requiredPattern: '\\(\\s*select\\s+avg\\(budget_m\\)',
      patternHint: 'Use a scalar subquery (SELECT AVG(budget_m) FROM titles).',
    },
  },
  {
    id: 's4e2',
    season: 4,
    episode: 2,
    title: 'Correlated Subqueries & EXISTS',
    subtitle: 'Row-by-row checks and short-circuiting with EXISTS / NOT EXISTS',
    level: 'Intermediate+',
    duration: '11 min',
    xp: 300,
    match: '97% Match',
    tags: ['EXISTS', 'NOT EXISTS', 'Correlated'],
    visualizer: 'cte-pipeline',
    summary:
      'Unlike normal subqueries that run once, a correlated subquery references the outer query row. Pair it with EXISTS for ultra-clean, NULL-safe existence checks.',
    syntax: `-- Titles that outperformed their own genre average
SELECT t1.name, t1.genre, t1.rating
FROM titles t1
WHERE t1.rating > (
  SELECT AVG(t2.rating)
  FROM titles t2
  WHERE t2.genre = t1.genre
);`,
    concepts: [
      {
        heading: 'Why EXISTS Beats IN for Large/Nullable Sets',
        body: 'NOT IN breaks completely if the subquery contains even a single NULL! NOT EXISTS handles NULLs safely and short-circuits on the first match.',
      },
      {
        heading: 'Correlated Mechanics',
        body: 'The inner query uses an alias from the outer query (WHERE r.title_id = t.title_id).',
      },
    ],
    starterSql: `SELECT t.title_id, t.name, t.genre
FROM titles t
WHERE NOT EXISTS (
  SELECT 1 FROM reviews r WHERE r.title_id = t.title_id
);`,
    challenge: {
      prompt: 'Use EXISTS to find user_id and username from users (u) for users who have at least one review with score = 10 in reviews (r), ordered by u.user_id ASC.',
      hint: 'WHERE EXISTS (SELECT 1 FROM reviews r WHERE r.user_id = u.user_id AND r.score = 10)',
      starterCode: 'SELECT u.user_id, u.username\nFROM users u\nWHERE ',
      solutionSql: 'SELECT u.user_id, u.username FROM users u WHERE EXISTS (SELECT 1 FROM reviews r WHERE r.user_id = u.user_id AND r.score = 10) ORDER BY u.user_id ASC;',
      ordered: true,
      requiredPattern: '\\bexists\\s*\\(',
      patternHint: 'Use the EXISTS (...) operator.',
    },
  },
  {
    id: 's4e3',
    season: 4,
    episode: 3,
    title: 'CTEs: Common Table Expressions (WITH)',
    subtitle: 'Replace messy nested subqueries with readable step-by-step pipelines',
    level: 'Intermediate+',
    duration: '10 min',
    xp: 310,
    match: '100% Match',
    tags: ['WITH', 'CTE', 'Chained CTEs'],
    visualizer: 'cte-pipeline',
    summary:
      'CTEs are the #1 readability upgrade in modern analytics SQL. Break complex multi-stage logic into named, testable building blocks with WITH.',
    syntax: `WITH user_watch_totals AS (
  SELECT user_id, SUM(minutes_watched) AS total_mins
  FROM watch_history
  GROUP BY user_id
),
power_users AS (
  SELECT user_id, total_mins
  FROM user_watch_totals
  WHERE total_mins >= 200
)
SELECT u.username, p.total_mins
FROM power_users p
JOIN users u ON p.user_id = u.user_id;`,
    concepts: [
      {
        heading: 'Chaining Multiple CTEs',
        body: 'Use a single WITH keyword, then separate CTE definitions with commas: WITH cte1 AS (...), cte2 AS (...). Later CTEs can query earlier CTEs!',
      },
      {
        heading: 'Readability & Maintenance',
        body: 'Instead of reading inside-out through 4 nested parentheses, CTEs read naturally top-to-bottom like Python/JS pipelines.',
      },
    ],
    starterSql: `WITH genre_stats AS (
  SELECT genre, COUNT(*) AS cnt, ROUND(AVG(rating), 2) AS avg_rating
  FROM titles
  GROUP BY genre
)
SELECT * FROM genre_stats
WHERE cnt >= 2
ORDER BY avg_rating DESC;`,
    challenge: {
      prompt: 'Write a CTE named title_views that computes title_id and COUNT(*) AS view_count from watch_history grouped by title_id. Then join it to titles to return t.name and tv.view_count for titles with view_count >= 2, ordered by tv.view_count DESC, t.name ASC.',
      hint: 'WITH title_views AS (SELECT title_id, COUNT(*) AS view_count FROM watch_history GROUP BY title_id) SELECT t.name, tv.view_count FROM title_views tv JOIN titles t ON tv.title_id = t.title_id WHERE tv.view_count >= 2 ...',
      starterCode: 'WITH title_views AS (\n  \n)\nSELECT t.name, tv.view_count\nFROM title_views tv\n',
      solutionSql: 'WITH title_views AS (SELECT title_id, COUNT(*) AS view_count FROM watch_history GROUP BY title_id) SELECT t.name, tv.view_count FROM title_views tv JOIN titles t ON tv.title_id = t.title_id WHERE tv.view_count >= 2 ORDER BY tv.view_count DESC, t.name ASC;',
      ordered: true,
      requiredPattern: '^\\s*with\\s+title_views\\s+as',
      patternHint: 'Start your query with WITH title_views AS (...).',
    },
  },
  {
    id: 's4e4',
    season: 4,
    episode: 4,
    title: 'Recursive CTEs (WITH RECURSIVE)',
    subtitle: 'Traverse trees, referral hierarchies, and generate number series',
    level: 'Intermediate+',
    duration: '12 min',
    xp: 350,
    match: '96% Match',
    tags: ['RECURSIVE', 'Trees', 'Series Gen'],
    visualizer: 'cte-pipeline',
    summary:
      'SQL can loop! Use WITH RECURSIVE to walk arbitrary-depth referral chains, org charts, category trees, or generate calendar sequences on the fly.',
    syntax: `WITH RECURSIVE referral_tree AS (
  -- Anchor member (depth 0)
  SELECT user_id, username, referred_by, 0 AS depth
  FROM users
  WHERE user_id = 1
  UNION ALL
  -- Recursive member
  SELECT u.user_id, u.username, u.referred_by, rt.depth + 1
  FROM users u
  JOIN referral_tree rt ON u.referred_by = rt.user_id
)
SELECT * FROM referral_tree;`,
    concepts: [
      {
        heading: 'Two Mandatory Parts',
        body: 'Every recursive CTE has an Anchor query (base case), UNION ALL, and a Recursive query referencing the CTE itself until 0 new rows are produced.',
      },
      {
        heading: 'Always Guard Against Cycles',
        body: 'In graphs that might loop, track depth (WHERE depth < 10) or path strings to avoid infinite recursion.',
      },
    ],
    starterSql: `-- Generate numbers 1 to 10 in pure SQL
WITH RECURSIVE nums(n) AS (
  SELECT 1
  UNION ALL
  SELECT n + 1 FROM nums WHERE n < 10
)
SELECT n, n * n AS squared FROM nums;`,
    challenge: {
      prompt: 'Using WITH RECURSIVE starting from user_id = 1 (aria_k) with depth = 0, traverse the users.referred_by referral tree and return user_id, username, and depth, ordered by depth ASC, user_id ASC.',
      hint: 'Anchor: SELECT user_id, username, 0 AS depth FROM users WHERE user_id = 1 UNION ALL SELECT u.user_id, u.username, rt.depth + 1 FROM users u JOIN referral_tree rt ON u.referred_by = rt.user_id.',
      starterCode: 'WITH RECURSIVE referral_tree AS (\n  SELECT user_id, username, 0 AS depth\n  FROM users\n  WHERE user_id = 1\n  UNION ALL\n  \n)\nSELECT user_id, username, depth FROM referral_tree ORDER BY depth ASC, user_id ASC;',
      solutionSql: 'WITH RECURSIVE referral_tree AS (SELECT user_id, username, 0 AS depth FROM users WHERE user_id = 1 UNION ALL SELECT u.user_id, u.username, rt.depth + 1 FROM users u JOIN referral_tree rt ON u.referred_by = rt.user_id) SELECT user_id, username, depth FROM referral_tree ORDER BY depth ASC, user_id ASC;',
      ordered: true,
      requiredPattern: 'with\\s+recursive',
      patternHint: 'Use WITH RECURSIVE.',
    },
  },
  {
    id: 's4e5',
    season: 4,
    episode: 5,
    title: 'Views & Reusable Virtual Tables',
    subtitle: 'Encapsulate complex joins and security filters with CREATE VIEW',
    level: 'Intermediate+',
    duration: '8 min',
    xp: 270,
    match: '95% Match',
    tags: ['CREATE VIEW', 'Abstraction', 'Security'],
    visualizer: 'cte-pipeline',
    summary:
      'A View is a saved query that behaves like a virtual table. Share clean metrics across teams and hide sensitive columns like emails without duplicating data.',
    syntax: `CREATE VIEW active_premium_users AS
SELECT u.user_id, u.username, u.country, s.monthly_price
FROM users u
JOIN subscriptions s ON u.user_id = s.user_id
WHERE s.status = 'Active' AND s.plan = 'Premium';

SELECT * FROM active_premium_users;`,
    concepts: [
      {
        heading: 'Zero Storage Overhead',
        body: 'Standard views store only the SQL definition, not a copy of the rows—so querying a view always reflects the latest underlying table data.',
      },
      {
        heading: 'Views vs Materialized Views',
        body: 'In Postgres/Oracle, MATERIALIZED VIEW caches query results on disk for blazing speed on heavy aggregations (refreshed on schedule).',
      },
    ],
    starterSql: `CREATE VIEW IF NOT EXISTS catalog_summary AS
SELECT t.title_id, t.name, t.genre, t.rating, d.name AS director
FROM titles t
LEFT JOIN directors d ON t.director_id = d.director_id;

SELECT * FROM catalog_summary WHERE rating >= 9.0;`,
    challenge: {
      prompt: 'Create a view named scifi_hits containing title_id, name, and rating from titles WHERE genre = \'Sci-Fi\' AND rating >= 8.8.',
      hint: 'CREATE VIEW scifi_hits AS SELECT title_id, name, rating FROM titles WHERE genre = \'Sci-Fi\' AND rating >= 8.8;',
      starterCode: 'CREATE VIEW scifi_hits AS\n',
      solutionSql: "CREATE VIEW scifi_hits AS SELECT title_id, name, rating FROM titles WHERE genre = 'Sci-Fi' AND rating >= 8.8;",
      verifySql: 'SELECT title_id, name, rating FROM scifi_hits ORDER BY title_id ASC;',
      ordered: true,
      requiredPattern: 'create\\s+view\\s+scifi_hits',
      patternHint: 'Create a view named scifi_hits.',
    },
  },

  // ==================== SEASON 5: ADVANCED ====================
  {
    id: 's5e1',
    season: 5,
    episode: 1,
    title: 'Window Functions: OVER() & PARTITION BY',
    subtitle: 'Compute group metrics and running totals WITHOUT collapsing rows',
    level: 'Advanced',
    duration: '12 min',
    xp: 360,
    match: '100% Match',
    tags: ['OVER()', 'PARTITION BY', 'Running Total'],
    visualizer: 'window-frame',
    summary:
      'Unlike GROUP BY, Window Functions keep every single row intact while letting you peer across partitions to compute percentages, genre averages, and running totals.',
    syntax: `SELECT
  name,
  genre,
  rating,
  ROUND(AVG(rating) OVER (PARTITION BY genre), 2) AS genre_avg
FROM titles;`,
    concepts: [
      {
        heading: 'GROUP BY vs OVER (PARTITION BY ...)',
        body: 'GROUP BY collapses 16 titles into 6 genre rows. OVER (PARTITION BY genre) keeps all 16 title rows and attaches each genre’s aggregate right alongside each title!',
      },
      {
        heading: 'Running Totals with ORDER BY Inside OVER()',
        body: 'Adding ORDER BY inside SUM(x) OVER (ORDER BY date) turns a grand total into a cumulative running sum!',
      },
    ],
    starterSql: `SELECT
  watch_id,
  user_id,
  watched_at,
  minutes_watched,
  SUM(minutes_watched) OVER (
    PARTITION BY user_id
    ORDER BY watched_at, watch_id
  ) AS cumulative_user_mins
FROM watch_history
WHERE user_id IN (1, 2);`,
    challenge: {
      prompt: 'For every title in titles, return name, genre, rating, and ROUND(AVG(rating) OVER (PARTITION BY genre), 2) AS genre_avg, ordered by title_id ASC.',
      hint: 'Use AVG(rating) OVER (PARTITION BY genre) wrapped in ROUND(..., 2).',
      starterCode: 'SELECT name, genre, rating,\n  \nFROM titles\nORDER BY title_id ASC;',
      solutionSql: 'SELECT name, genre, rating, ROUND(AVG(rating) OVER (PARTITION BY genre), 2) AS genre_avg FROM titles ORDER BY title_id ASC;',
      ordered: true,
      requiredPattern: 'over\\s*\\(\\s*partition\\s+by\\s+genre',
      patternHint: 'Use OVER (PARTITION BY genre).',
    },
  },
  {
    id: 's5e2',
    season: 5,
    episode: 2,
    title: 'ROW_NUMBER, RANK, DENSE_RANK & NTILE',
    subtitle: 'Master tie-handling and Top-N-per-group leaderboards',
    level: 'Advanced',
    duration: '11 min',
    xp: 380,
    match: '100% Match',
    tags: ['ROW_NUMBER', 'RANK', 'DENSE_RANK'],
    visualizer: 'window-frame',
    summary:
      'The classic FAANG/Netflix SQL interview question! Learn the exact difference between ROW_NUMBER (1,2,3,4), RANK (1,1,3,4), and DENSE_RANK (1,1,2,3).',
    syntax: `SELECT
  name,
  rating,
  ROW_NUMBER() OVER (ORDER BY rating DESC, title_id ASC) AS row_num,
  RANK()       OVER (ORDER BY rating DESC) AS rnk,
  DENSE_RANK() OVER (ORDER BY rating DESC) AS dense_rnk
FROM titles;`,
    concepts: [
      {
        heading: 'How Ties Behave',
        body: 'Suppose two titles tie at 9.2 after 9.4 (rank 1): ROW_NUMBER gives 2, 3. RANK gives 2, 2, then skips to 4! DENSE_RANK gives 2, 2, then 3 (no gaps).',
      },
      {
        heading: 'NTILE(N) Bucketing',
        body: 'NTILE(4) splits sorted rows into 4 quartiles (1 = top 25%, 4 = bottom 25%).',
      },
    ],
    starterSql: `SELECT
  name,
  genre,
  rating,
  ROW_NUMBER() OVER (ORDER BY rating DESC, name ASC) AS row_num,
  RANK() OVER (ORDER BY rating DESC) AS rank_pos,
  DENSE_RANK() OVER (ORDER BY rating DESC) AS dense_pos
FROM titles
LIMIT 8;`,
    challenge: {
      prompt: 'Rank all titles by rating DESC (no partition) returning name, rating, and DENSE_RANK() OVER (ORDER BY rating DESC) AS rnk, ordered by rnk ASC, name ASC.',
      hint: 'SELECT name, rating, DENSE_RANK() OVER (ORDER BY rating DESC) AS rnk FROM titles ORDER BY rnk ASC, name ASC;',
      starterCode: 'SELECT name, rating,\n  \nFROM titles\nORDER BY rnk ASC, name ASC;',
      solutionSql: 'SELECT name, rating, DENSE_RANK() OVER (ORDER BY rating DESC) AS rnk FROM titles ORDER BY rnk ASC, name ASC;',
      ordered: true,
      requiredPattern: 'dense_rank\\(\\)\\s+over',
      patternHint: 'Use DENSE_RANK() OVER (ORDER BY rating DESC).',
    },
  },
  {
    id: 's5e3',
    season: 5,
    episode: 3,
    title: 'LAG, LEAD & Time-Series Deltas',
    subtitle: 'Compare current rows against previous or next rows without self-joins',
    level: 'Advanced',
    duration: '11 min',
    xp: 390,
    match: '99% Match',
    tags: ['LAG', 'LEAD', 'FIRST_VALUE'],
    visualizer: 'window-frame',
    summary:
      'Compute session-over-session differences, retention gaps, and streak durations effortlessly using LAG() and LEAD().',
    syntax: `SELECT
  user_id,
  watched_at,
  minutes_watched,
  LAG(minutes_watched, 1, 0) OVER (
    PARTITION BY user_id ORDER BY watched_at, watch_id
  ) AS prev_session_mins
FROM watch_history;`,
    concepts: [
      {
        heading: 'LAG(col, offset, default)',
        body: 'Peeks backward N rows (default 1) within the partition. Pass a 3rd argument like 0 to replace the NULL on the very first row!',
      },
      {
        heading: 'LEAD(col, offset, default)',
        body: 'Peeks forward N rows—perfect for finding "next title watched" or "days until next purchase".',
      },
    ],
    starterSql: `SELECT
  watch_id,
  user_id,
  title_id,
  watched_at,
  LEAD(title_id) OVER (PARTITION BY user_id ORDER BY watched_at, watch_id) AS next_title_id
FROM watch_history
WHERE user_id IN (1, 2);`,
    challenge: {
      prompt: 'For user_id = 2 in watch_history, return watch_id, watched_at, minutes_watched, and LAG(minutes_watched) OVER (ORDER BY watched_at, watch_id) AS prev_minutes, ordered by watched_at ASC, watch_id ASC.',
      hint: 'Filter WHERE user_id = 2 and apply LAG(minutes_watched) OVER (ORDER BY watched_at, watch_id).',
      starterCode: 'SELECT watch_id, watched_at, minutes_watched,\n  \nFROM watch_history\nWHERE user_id = 2\nORDER BY watched_at ASC, watch_id ASC;',
      solutionSql: 'SELECT watch_id, watched_at, minutes_watched, LAG(minutes_watched) OVER (ORDER BY watched_at, watch_id) AS prev_minutes FROM watch_history WHERE user_id = 2 ORDER BY watched_at ASC, watch_id ASC;',
      ordered: true,
      requiredPattern: 'lag\\(',
      patternHint: 'Use the LAG() window function.',
    },
  },
  {
    id: 's5e4',
    season: 5,
    episode: 4,
    title: 'Window Frames: Rolling & Moving Averages',
    subtitle: 'Control exact sliding ranges with ROWS BETWEEN ... AND ...',
    level: 'Advanced',
    duration: '12 min',
    xp: 410,
    match: '97% Match',
    tags: ['ROWS BETWEEN', 'Moving Avg', 'Frames'],
    visualizer: 'window-frame',
    summary:
      'Unlock the full syntax of window frames! Compute 3-day moving averages, centered windows, and fix the classic LAST_VALUE() frame trap.',
    syntax: `SELECT
  release_year,
  name,
  rating,
  ROUND(AVG(rating) OVER (
    ORDER BY release_year, title_id
    ROWS BETWEEN 2 PRECEDING AND CURRENT ROW
  ), 2) AS rolling_3_avg
FROM titles;`,
    concepts: [
      {
        heading: 'ROWS vs RANGE',
        body: 'ROWS counts exact physical rows (e.g. 2 PRECEDING AND CURRENT ROW = 3-item moving window). RANGE groups ties with identical ORDER BY values together!',
      },
      {
        heading: 'The LAST_VALUE() Gotcha',
        body: 'By default when ORDER BY is present, the frame ends at CURRENT ROW! So LAST_VALUE() returns the current row unless you write ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING.',
      },
    ],
    starterSql: `SELECT
  title_id,
  name,
  release_year,
  rating,
  ROUND(AVG(rating) OVER (
    ORDER BY release_year, title_id
    ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING
  ), 2) AS centered_3_avg
FROM titles
ORDER BY release_year, title_id;`,
    challenge: {
      prompt: 'For watch_history rows of user_id = 2, return watch_id, minutes_watched, and a 2-session rolling sum SUM(minutes_watched) OVER (ORDER BY watched_at, watch_id ROWS BETWEEN 1 PRECEDING AND CURRENT ROW) AS rolling_2_sum, ordered by watched_at ASC, watch_id ASC.',
      hint: 'Use ROWS BETWEEN 1 PRECEDING AND CURRENT ROW inside OVER (...).',
      starterCode: 'SELECT watch_id, minutes_watched,\n  \nFROM watch_history\nWHERE user_id = 2\nORDER BY watched_at ASC, watch_id ASC;',
      solutionSql: 'SELECT watch_id, minutes_watched, SUM(minutes_watched) OVER (ORDER BY watched_at, watch_id ROWS BETWEEN 1 PRECEDING AND CURRENT ROW) AS rolling_2_sum FROM watch_history WHERE user_id = 2 ORDER BY watched_at ASC, watch_id ASC;',
      ordered: true,
      requiredPattern: 'rows\\s+between\\s+1\\s+preceding\\s+and\\s+current\\s+row',
      patternHint: 'Specify ROWS BETWEEN 1 PRECEDING AND CURRENT ROW.',
    },
  },
  {
    id: 's5e5',
    season: 5,
    episode: 5,
    title: 'Top-N Per Group & Analytical Patterns',
    subtitle: 'Combine CTEs + Window Functions for production analytics',
    level: 'Advanced',
    duration: '12 min',
    xp: 450,
    match: '100% Match',
    tags: ['Top-N per Group', 'Dedup', 'CTE + Window'],
    visualizer: 'window-frame',
    summary:
      'You cannot put a Window Function directly in WHERE (because SELECT runs after WHERE!). Learn the CTE + Window filter pattern used every day in analytics engineering.',
    syntax: `WITH ranked AS (
  SELECT
    genre,
    name,
    rating,
    ROW_NUMBER() OVER (PARTITION BY genre ORDER BY rating DESC, title_id ASC) AS rn
  FROM titles
)
SELECT genre, name, rating
FROM ranked
WHERE rn = 1;`,
    concepts: [
      {
        heading: 'Why Wrap Window Functions in a CTE?',
        body: 'Because WHERE executes BEFORE window functions! Wrapping the window calculation in a CTE lets the outer query filter WHERE rn <= 2 cleanly.',
      },
      {
        heading: 'Deduplication Pattern',
        body: 'Need only the latest event per user? Partition by user_id, order by timestamp DESC, assign ROW_NUMBER() = rn, and keep WHERE rn = 1.',
      },
    ],
    starterSql: `WITH latest_watches AS (
  SELECT
    user_id,
    title_id,
    watched_at,
    ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY watched_at DESC, watch_id DESC) AS rn
  FROM watch_history
)
SELECT u.username, t.name AS last_watched, lw.watched_at
FROM latest_watches lw
JOIN users u ON lw.user_id = u.user_id
JOIN titles t ON lw.title_id = t.title_id
WHERE lw.rn = 1
ORDER BY u.user_id;`,
    challenge: {
      prompt: 'Find the #1 highest-rated title per genre using a CTE with ROW_NUMBER() OVER (PARTITION BY genre ORDER BY rating DESC, title_id ASC) AS rn. Return genre, name, and rating for rn = 1, ordered by rating DESC, genre ASC.',
      hint: 'Wrap ROW_NUMBER() in a CTE, then SELECT genre, name, rating FROM cte WHERE rn = 1 ORDER BY rating DESC, genre ASC.',
      starterCode: 'WITH ranked_titles AS (\n  SELECT genre, name, rating,\n    ROW_NUMBER() OVER (PARTITION BY genre ORDER BY rating DESC, title_id ASC) AS rn\n  FROM titles\n)\n',
      solutionSql: 'WITH ranked_titles AS (SELECT genre, name, rating, ROW_NUMBER() OVER (PARTITION BY genre ORDER BY rating DESC, title_id ASC) AS rn FROM titles) SELECT genre, name, rating FROM ranked_titles WHERE rn = 1 ORDER BY rating DESC, genre ASC;',
      ordered: true,
      requiredPattern: 'with[\\s\\S]*row_number\\(\\)\\s+over\\s*\\(\\s*partition\\s+by\\s+genre',
      patternHint: 'Combine a CTE with ROW_NUMBER() OVER (PARTITION BY genre ...).',
    },
  },

  // ==================== SEASON 6: HERO ====================
  {
    id: 's6e1',
    season: 6,
    episode: 1,
    title: 'DDL Mastery: Designing Bulletproof Schemas',
    subtitle: 'CREATE TABLE, constraints (PK, FK, CHECK, UNIQUE), ALTER & DROP',
    level: 'Hero',
    duration: '11 min',
    xp: 450,
    match: '98% Match',
    tags: ['DDL', 'Constraints', 'CREATE TABLE'],
    visualizer: 'btree-acid',
    summary:
      'Great engineers enforce data integrity at the database layer—not just in app code. Master PRIMARY KEY, FOREIGN KEY, NOT NULL, UNIQUE, CHECK, and DEFAULT.',
    syntax: `CREATE TABLE playlists (
  playlist_id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(user_id),
  title TEXT NOT NULL,
  visibility TEXT NOT NULL DEFAULT 'Private'
    CHECK (visibility IN ('Private', 'Public'))
);`,
    concepts: [
      {
        heading: 'Database Constraints Are Guardians',
        body: 'CHECK constraints block bad domain values (e.g. score BETWEEN 1 AND 10). UNIQUE blocks duplicate emails. FOREIGN KEY prevents orphan pointers.',
      },
      {
        heading: 'ALTER TABLE & Schema Evolution',
        body: 'Add columns with ALTER TABLE playlists ADD COLUMN created_at TEXT;—always give a DEFAULT or allow NULL on existing populated tables.',
      },
    ],
    starterSql: `CREATE TABLE IF NOT EXISTS watchlist (
  watchlist_id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(user_id),
  title_id INTEGER NOT NULL REFERENCES titles(title_id),
  priority INTEGER NOT NULL DEFAULT 1 CHECK (priority BETWEEN 1 AND 5),
  UNIQUE (user_id, title_id)
);

PRAGMA table_info(watchlist);`,
    challenge: {
      prompt: 'Create a table named trailers with columns: trailer_id (INTEGER PRIMARY KEY), title_id (INTEGER NOT NULL REFERENCES titles(title_id)), url (TEXT NOT NULL), and duration_sec (INTEGER NOT NULL CHECK (duration_sec > 0)).',
      hint: 'CREATE TABLE trailers (trailer_id INTEGER PRIMARY KEY, title_id INTEGER NOT NULL REFERENCES titles(title_id), url TEXT NOT NULL, duration_sec INTEGER NOT NULL CHECK (duration_sec > 0));',
      starterCode: 'CREATE TABLE trailers (\n  \n);',
      solutionSql: 'CREATE TABLE trailers (trailer_id INTEGER PRIMARY KEY, title_id INTEGER NOT NULL REFERENCES titles(title_id), url TEXT NOT NULL, duration_sec INTEGER NOT NULL CHECK (duration_sec > 0));',
      verifySql: "SELECT name, type, \"notnull\", pk FROM pragma_table_info('trailers') ORDER BY cid;",
      ordered: true,
      requiredPattern: 'create\\s+table\\s+trailers[\\s\\S]*check\\s*\\(',
      patternHint: 'Create table trailers with a CHECK constraint on duration_sec.',
    },
  },
  {
    id: 's6e2',
    season: 6,
    episode: 2,
    title: 'DML Mastery: INSERT, UPDATE, DELETE & UPSERT',
    subtitle: 'Mutate data safely and handle conflicts with ON CONFLICT',
    level: 'Hero',
    duration: '10 min',
    xp: 460,
    match: '99% Match',
    tags: ['INSERT', 'UPDATE', 'DELETE', 'UPSERT'],
    visualizer: 'btree-acid',
    summary:
      'Modify records accurately without wiping production! Always test UPDATE/DELETE filters with SELECT first, and master modern UPSERT (ON CONFLICT DO UPDATE).',
    syntax: `-- Safe UPSERT in SQLite & PostgreSQL
INSERT INTO users (user_id, username, email, country, plan_tier, signup_date)
VALUES (1, 'aria_k', 'aria@stream.io', 'USA', 'Premium', '2022-01-15')
ON CONFLICT(user_id) DO UPDATE SET plan_tier = excluded.plan_tier;`,
    concepts: [
      {
        heading: 'The Golden Rule Before UPDATE/DELETE',
        body: 'Always run SELECT * FROM table WHERE ... before executing DELETE FROM table WHERE ...! Forgetting WHERE updates or deletes every row in the table.',
      },
      {
        heading: 'UPSERT (INSERT ... ON CONFLICT)',
        body: 'Atomically insert a row, or update it if the Primary/Unique key already exists—preventing race conditions.',
      },
    ],
    starterSql: `-- Test an update and read back
UPDATE titles
SET rating = 9.5
WHERE title_id = 115;

SELECT title_id, name, rating FROM titles WHERE title_id = 115;`,
    challenge: {
      prompt: 'Update the subscriptions table so that sub_id = 6 has status = \'Active\' and monthly_price = 19.99 and plan = \'Premium\'.',
      hint: "UPDATE subscriptions SET status = 'Active', monthly_price = 19.99, plan = 'Premium' WHERE sub_id = 6;",
      starterCode: 'UPDATE subscriptions\nSET \nWHERE sub_id = 6;',
      solutionSql: "UPDATE subscriptions SET status = 'Active', monthly_price = 19.99, plan = 'Premium' WHERE sub_id = 6;",
      verifySql: 'SELECT sub_id, plan, monthly_price, status FROM subscriptions WHERE sub_id = 6;',
      ordered: true,
      requiredPattern: 'update\\s+subscriptions\\s+set[\\s\\S]*where\\s+sub_id\\s*=\\s*6',
      patternHint: 'Use UPDATE subscriptions SET ... WHERE sub_id = 6.',
    },
  },
  {
    id: 's6e3',
    season: 6,
    episode: 3,
    title: 'Transactions & ACID Guarantees',
    subtitle: 'BEGIN, COMMIT, ROLLBACK, SAVEPOINT, and isolation',
    level: 'Hero',
    duration: '11 min',
    xp: 480,
    match: '97% Match',
    tags: ['ACID', 'COMMIT', 'ROLLBACK'],
    visualizer: 'btree-acid',
    summary:
      'What happens if a server crashes halfway between charging a user and activating their subscription? Transactions ensure ALL-or-NOTHING Atomicity.',
    syntax: `BEGIN TRANSACTION;
  UPDATE subscriptions SET plan = 'Premium', monthly_price = 19.99 WHERE user_id = 7;
  UPDATE users SET plan_tier = 'Premium' WHERE user_id = 7;
COMMIT;`,
    concepts: [
      {
        heading: 'ACID Acronym',
        body: 'Atomicity (all or nothing), Consistency (valid constraints), Isolation (concurrent transactions don’t corrupt each other), Durability (committed data survives crashes).',
      },
      {
        heading: 'ROLLBACK & SAVEPOINT',
        body: 'ROLLBACK undoes every change since BEGIN. SAVEPOINT sp1 creates a checkpoint inside a transaction so you can ROLLBACK TO sp1.',
      },
    ],
    starterSql: `BEGIN TRANSACTION;
UPDATE titles SET rating = 1.0 WHERE genre = 'Sci-Fi';
-- Oops! Let's undo that mistake:
ROLLBACK;

SELECT name, rating FROM titles WHERE genre = 'Sci-Fi';`,
    challenge: {
      prompt: 'Run a transaction (BEGIN; ... COMMIT;) that updates BOTH users (SET plan_tier = \'Premium\' WHERE user_id = 7) AND subscriptions (SET plan = \'Premium\', monthly_price = 19.99 WHERE user_id = 7).',
      hint: 'Wrap both UPDATE statements between BEGIN; and COMMIT;.',
      starterCode: 'BEGIN;\n  \nCOMMIT;',
      solutionSql: "BEGIN; UPDATE users SET plan_tier = 'Premium' WHERE user_id = 7; UPDATE subscriptions SET plan = 'Premium', monthly_price = 19.99 WHERE user_id = 7; COMMIT;",
      verifySql: 'SELECT u.user_id, u.plan_tier, s.plan, s.monthly_price FROM users u JOIN subscriptions s ON u.user_id = s.user_id WHERE u.user_id = 7;',
      ordered: true,
      requiredPattern: 'begin[\\s\\S]*commit',
      patternHint: 'Wrap your updates in BEGIN ... COMMIT.',
    },
  },
  {
    id: 's6e4',
    season: 6,
    episode: 4,
    title: 'Indexes, B-Trees & EXPLAIN QUERY PLAN',
    subtitle: 'Turn slow O(N) table scans into blazing O(log N) index seeks',
    level: 'Hero',
    duration: '12 min',
    xp: 500,
    match: '100% Match',
    tags: ['INDEX', 'B-Tree', 'EXPLAIN'],
    visualizer: 'btree-acid',
    summary:
      'Why does a query take 4 seconds without an index and 2ms with one? Visualize B-Tree lookups and inspect real execution plans with EXPLAIN QUERY PLAN.',
    syntax: `CREATE INDEX idx_watch_user_date
ON watch_history (user_id, watched_at);

EXPLAIN QUERY PLAN
SELECT * FROM watch_history WHERE user_id = 2;`,
    concepts: [
      {
        heading: 'Composite Index Left-Prefix Rule',
        body: 'An index on (user_id, watched_at) speeds up queries filtering by user_id OR (user_id AND watched_at), but CANNOT efficiently serve queries filtering ONLY by watched_at!',
      },
      {
        heading: 'Index Trade-Offs',
        body: 'Indexes accelerate SELECTs massively, but slightly slow down INSERT/UPDATE/DELETE because the B-Tree must also be maintained.',
      },
      {
        heading: 'SARGable Queries',
        body: 'Wrapping an indexed column in a function like WHERE UPPER(username) = \'ARIA_K\' or strftime(\'%Y\', watched_at) = \'2026\' disables the index! Use range comparisons instead.',
      },
    ],
    starterSql: `EXPLAIN QUERY PLAN
SELECT * FROM watch_history WHERE title_id = 115;`,
    challenge: {
      prompt: 'Create an index named idx_titles_genre_rating on titles (genre, rating), then run EXPLAIN QUERY PLAN SELECT name FROM titles WHERE genre = \'Sci-Fi\' AND rating >= 9.0;',
      hint: "CREATE INDEX idx_titles_genre_rating ON titles (genre, rating); EXPLAIN QUERY PLAN SELECT name FROM titles WHERE genre = 'Sci-Fi' AND rating >= 9.0;",
      starterCode: 'CREATE INDEX idx_titles_genre_rating ON titles (genre, rating);\nEXPLAIN QUERY PLAN\n',
      solutionSql: "CREATE INDEX idx_titles_genre_rating ON titles (genre, rating); EXPLAIN QUERY PLAN SELECT name FROM titles WHERE genre = 'Sci-Fi' AND rating >= 9.0;",
      verifySql: "SELECT name, tbl_name FROM sqlite_master WHERE type = 'index' AND name = 'idx_titles_genre_rating';",
      ordered: true,
      requiredPattern: 'create\\s+index\\s+idx_titles_genre_rating[\\s\\S]*explain\\s+query\\s+plan',
      patternHint: 'Create idx_titles_genre_rating and inspect it with EXPLAIN QUERY PLAN.',
    },
  },
  {
    id: 's6e5',
    season: 6,
    episode: 5,
    title: 'Triggers, Normalization & Security (Hero Finale)',
    subtitle: 'Automate rules with Triggers, 1NF/2NF/3NF, and stop SQL Injection',
    level: 'Hero',
    duration: '12 min',
    xp: 600,
    match: '100% Match',
    tags: ['TRIGGER', '3NF', 'SQL Injection'],
    visualizer: 'btree-acid',
    summary:
      'Complete your Zero-to-Hero journey! Automate audit logs with Triggers, understand 1NF/2NF/3NF database design, and protect apps from SQL injection using parameterized queries.',
    syntax: `CREATE TABLE audit_log (log_id INTEGER PRIMARY KEY, msg TEXT);

CREATE TRIGGER log_new_review
AFTER INSERT ON reviews
BEGIN
  INSERT INTO audit_log (msg) VALUES ('Review added for title ' || NEW.title_id);
END;`,
    concepts: [
      {
        heading: 'Normalization: 1NF, 2NF, 3NF',
        body: '1NF: Atomic values, no comma-separated lists in one cell. 2NF: Every non-key column depends on the WHOLE primary key. 3NF: No transitive dependencies (non-key columns depend ONLY on the key, nothing else).',
      },
      {
        heading: 'Preventing SQL Injection',
        body: "NEVER concatenate user input into SQL strings ('SELECT * FROM users WHERE name = ' + input). Always use parameterized queries / prepared statements (?, $1).",
      },
      {
        heading: 'Database Triggers',
        body: 'Triggers fire automatically BEFORE or AFTER INSERT/UPDATE/DELETE, using NEW and OLD row references for auditing or derived invariants.',
      },
    ],
    starterSql: `CREATE TABLE IF NOT EXISTS review_audit (
  audit_id INTEGER PRIMARY KEY,
  title_id INTEGER,
  score INTEGER
);

CREATE TRIGGER IF NOT EXISTS trg_review_audit
AFTER INSERT ON reviews
BEGIN
  INSERT INTO review_audit (title_id, score) VALUES (NEW.title_id, NEW.score);
END;

INSERT INTO reviews (review_id, title_id, user_id, score, comment, created_at)
VALUES (99, 102, 5, 10, 'Amazing!', '2026-03-01');

SELECT * FROM review_audit;`,
    challenge: {
      prompt: 'Create a trigger named trg_high_score AFTER INSERT ON reviews WHEN NEW.score >= 9 that inserts (NEW.title_id, NEW.score) into a table named top_reviews(title_id INTEGER, score INTEGER). First create top_reviews, create the trigger, and test-insert review_id = 100 for title_id = 101, user_id = 3, score = 10, comment = \'Masterpiece\', created_at = \'2026-03-02\'.',
      hint: 'CREATE TABLE top_reviews (title_id INTEGER, score INTEGER); CREATE TRIGGER trg_high_score AFTER INSERT ON reviews WHEN NEW.score >= 9 BEGIN INSERT INTO top_reviews (title_id, score) VALUES (NEW.title_id, NEW.score); END; INSERT INTO reviews ...;',
      starterCode: 'CREATE TABLE top_reviews (title_id INTEGER, score INTEGER);\n\nCREATE TRIGGER trg_high_score\nAFTER INSERT ON reviews\nWHEN NEW.score >= 9\nBEGIN\n  \nEND;\n\nINSERT INTO reviews (review_id, title_id, user_id, score, comment, created_at)\nVALUES (100, 101, 3, 10, \'Masterpiece\', \'2026-03-02\');',
      solutionSql: "CREATE TABLE top_reviews (title_id INTEGER, score INTEGER); CREATE TRIGGER trg_high_score AFTER INSERT ON reviews WHEN NEW.score >= 9 BEGIN INSERT INTO top_reviews (title_id, score) VALUES (NEW.title_id, NEW.score); END; INSERT INTO reviews (review_id, title_id, user_id, score, comment, created_at) VALUES (100, 101, 3, 10, 'Masterpiece', '2026-03-02');",
      verifySql: 'SELECT title_id, score FROM top_reviews;',
      ordered: true,
      requiredPattern: 'create\\s+trigger\\s+trg_high_score',
      patternHint: 'Create the trigger named trg_high_score.',
    },
  },
];

export const TOP_10_CONCEPTS = [
  { rank: 1, episodeId: 's1e2', title: 'SELECT & Aliases', tag: 'Foundation' },
  { rank: 2, episodeId: 's1e3', title: 'WHERE Filtering', tag: 'Core Logic' },
  { rank: 3, episodeId: 's2e2', title: 'GROUP BY Buckets', tag: 'Analytics' },
  { rank: 4, episodeId: 's3e1', title: 'INNER JOIN', tag: 'Relational' },
  { rank: 5, episodeId: 's3e2', title: 'LEFT Anti-Join', tag: 'Must Know' },
  { rank: 6, episodeId: 's4e3', title: 'CTEs (WITH)', tag: 'Clean Code' },
  { rank: 7, episodeId: 's5e2', title: 'RANK vs DENSE_RANK', tag: 'Interview #1' },
  { rank: 8, episodeId: 's5e3', title: 'LAG & LEAD', tag: 'Time-Series' },
  { rank: 9, episodeId: 's6e3', title: 'ACID Transactions', tag: 'Reliability' },
  { rank: 10, episodeId: 's6e4', title: 'B-Tree Indexing', tag: '100x Speed' },
];
