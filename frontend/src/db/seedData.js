export const SEED_SQL = `
PRAGMA foreign_keys = ON;

DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS title_cast;
DROP TABLE IF EXISTS watch_history;
DROP TABLE IF EXISTS subscriptions;
DROP TABLE IF EXISTS actors;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS titles;
DROP TABLE IF EXISTS directors;

CREATE TABLE directors (
  director_id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  country TEXT NOT NULL,
  awards INTEGER DEFAULT 0
);

CREATE TABLE titles (
  title_id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('Movie', 'Series')),
  genre TEXT NOT NULL,
  release_year INTEGER NOT NULL,
  rating REAL NOT NULL,
  duration_min INTEGER NOT NULL,
  budget_m REAL,
  director_id INTEGER REFERENCES directors(director_id),
  maturity_rating TEXT NOT NULL,
  is_original INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE users (
  user_id INTEGER PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  country TEXT NOT NULL,
  plan_tier TEXT NOT NULL CHECK (plan_tier IN ('Basic', 'Standard', 'Premium')),
  signup_date TEXT NOT NULL,
  referred_by INTEGER REFERENCES users(user_id)
);

CREATE TABLE subscriptions (
  sub_id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(user_id),
  plan TEXT NOT NULL,
  monthly_price REAL NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Active', 'Cancelled', 'Paused')),
  started_at TEXT NOT NULL,
  ended_at TEXT
);

CREATE TABLE watch_history (
  watch_id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(user_id),
  title_id INTEGER NOT NULL REFERENCES titles(title_id),
  watched_at TEXT NOT NULL,
  minutes_watched INTEGER NOT NULL,
  completed INTEGER NOT NULL CHECK (completed IN (0, 1)),
  device TEXT NOT NULL
);

CREATE TABLE actors (
  actor_id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  birth_year INTEGER NOT NULL,
  nationality TEXT NOT NULL
);

CREATE TABLE title_cast (
  title_id INTEGER NOT NULL REFERENCES titles(title_id),
  actor_id INTEGER NOT NULL REFERENCES actors(actor_id),
  role_name TEXT NOT NULL,
  billing_order INTEGER NOT NULL,
  PRIMARY KEY (title_id, actor_id)
);

CREATE TABLE reviews (
  review_id INTEGER PRIMARY KEY,
  title_id INTEGER NOT NULL REFERENCES titles(title_id),
  user_id INTEGER NOT NULL REFERENCES users(user_id),
  score INTEGER NOT NULL CHECK (score BETWEEN 1 AND 10),
  comment TEXT,
  created_at TEXT NOT NULL
);

INSERT INTO directors (director_id, name, country, awards) VALUES
  (1, 'Elena Vance', 'USA', 14),
  (2, 'Kenji Takahashi', 'Japan', 19),
  (3, 'Sofia Lindqvist', 'Sweden', 9),
  (4, 'Mateo Alvarez', 'Mexico', 11),
  (5, 'Priya Nair', 'India', 7),
  (6, 'Lucas Moreau', 'France', 12),
  (7, 'Amina Okonkwo', 'Nigeria', 5),
  (8, 'Viktor Novak', 'Czechia', 3);

INSERT INTO titles (title_id, name, type, genre, release_year, rating, duration_min, budget_m, director_id, maturity_rating, is_original) VALUES
  (101, 'Crimson Protocol', 'Series', 'Sci-Fi', 2024, 9.2, 58, 120.0, 1, 'TV-MA', 1),
  (102, 'Neon Samurai', 'Movie', 'Action', 2023, 8.9, 134, 95.5, 2, 'R', 1),
  (103, 'Midnight Fjords', 'Series', 'Thriller', 2022, 8.7, 52, 65.0, 3, 'TV-MA', 1),
  (104, 'Echoes of Oaxaca', 'Movie', 'Drama', 2024, 9.2, 118, 28.0, 4, 'PG-13', 1),
  (105, 'Quantum Monsoon', 'Series', 'Sci-Fi', 2025, 8.5, 49, 110.0, 5, 'TV-14', 1),
  (106, 'Velvet Heist', 'Movie', 'Thriller', 2021, 7.8, 112, 54.0, 6, 'R', 0),
  (107, 'Lagos Horizon', 'Movie', 'Drama', 2023, 8.4, 126, 22.0, 7, 'PG-13', 1),
  (108, 'Binary Ghost', 'Series', 'Sci-Fi', 2023, 8.9, 45, 88.0, 1, 'TV-MA', 1),
  (109, 'Paper Lanterns', 'Movie', 'Romance', 2020, 7.4, 104, 15.0, 2, 'PG', 0),
  (110, 'Zero Hour Berlin', 'Series', 'Action', 2024, 8.6, 55, 102.0, 3, 'TV-MA', 1),
  (111, 'Laugh Track Mafia', 'Series', 'Comedy', 2022, 7.9, 32, 30.0, 4, 'TV-14', 1),
  (112, 'The Last Algorithm', 'Movie', 'Documentary', 2025, 8.8, 94, 8.5, NULL, 'PG', 1),
  (113, 'Silicon Shadows', 'Series', 'Thriller', 2025, 9.0, 50, 76.0, 6, 'TV-MA', 1),
  (114, 'Mumbai Express', 'Movie', 'Comedy', 2021, 7.1, 108, 19.0, 5, 'PG-13', 0),
  (115, 'Orbital Drift', 'Movie', 'Sci-Fi', 2026, 9.4, 142, 185.0, 1, 'PG-13', 1),
  (116, 'Nordic Silence', 'Movie', 'Documentary', 2023, 8.1, 86, NULL, 3, 'G', 1);

INSERT INTO users (user_id, username, email, country, plan_tier, signup_date, referred_by) VALUES
  (1, 'aria_k', 'aria@stream.io', 'USA', 'Premium', '2022-01-15', NULL),
  (2, 'dev_rohan', 'rohan@stream.io', 'India', 'Standard', '2022-03-22', 1),
  (3, 'yuki_m', 'yuki@stream.io', 'Japan', 'Premium', '2022-06-10', 1),
  (4, 'carlos_v', 'carlos@stream.io', 'Mexico', 'Basic', '2023-02-04', 2),
  (5, 'chloe_b', 'chloe@stream.io', 'France', 'Premium', '2023-05-19', 2),
  (6, 'sven_n', 'sven@stream.io', 'Sweden', 'Standard', '2023-08-30', 3),
  (7, 'zara_o', 'zara@stream.io', 'Nigeria', 'Basic', '2024-01-11', 4),
  (8, 'liam_t', 'liam@stream.io', 'UK', 'Premium', '2024-04-08', 5),
  (9, 'maya_s', 'maya@stream.io', 'India', 'Standard', '2024-09-14', 2),
  (10, 'noah_w', 'noah@stream.io', 'USA', 'Basic', '2025-01-27', 8),
  (11, 'elena_r', 'elena_r@stream.io', 'Spain', 'Premium', '2025-06-03', NULL),
  (12, 'ghost_viewer', 'ghost@stream.io', 'Canada', 'Basic', '2026-01-05', 11);

INSERT INTO subscriptions (sub_id, user_id, plan, monthly_price, status, started_at, ended_at) VALUES
  (1, 1, 'Premium', 19.99, 'Active', '2022-01-15', NULL),
  (2, 2, 'Standard', 13.99, 'Active', '2022-03-22', NULL),
  (3, 3, 'Premium', 19.99, 'Active', '2022-06-10', NULL),
  (4, 4, 'Basic', 7.99, 'Cancelled', '2023-02-04', '2024-08-01'),
  (5, 5, 'Premium', 19.99, 'Active', '2023-05-19', NULL),
  (6, 6, 'Standard', 13.99, 'Paused', '2023-08-30', NULL),
  (7, 7, 'Basic', 7.99, 'Active', '2024-01-11', NULL),
  (8, 8, 'Premium', 19.99, 'Active', '2024-04-08', NULL),
  (9, 9, 'Standard', 13.99, 'Active', '2024-09-14', NULL),
  (10, 10, 'Basic', 7.99, 'Cancelled', '2025-01-27', '2025-11-15'),
  (11, 11, 'Premium', 19.99, 'Active', '2025-06-03', NULL),
  (12, 12, 'Basic', 7.99, 'Active', '2026-01-05', NULL);

INSERT INTO watch_history (watch_id, user_id, title_id, watched_at, minutes_watched, completed, device) VALUES
  (1, 1, 101, '2026-01-10', 58, 1, 'TV'),
  (2, 1, 102, '2026-01-12', 134, 1, 'TV'),
  (3, 1, 115, '2026-02-01', 142, 1, 'TV'),
  (4, 2, 101, '2026-01-11', 42, 0, 'Laptop'),
  (5, 2, 105, '2026-01-18', 49, 1, 'Mobile'),
  (6, 2, 112, '2026-02-03', 94, 1, 'Laptop'),
  (7, 2, 114, '2026-02-10', 60, 0, 'Mobile'),
  (8, 3, 102, '2026-01-15', 134, 1, 'TV'),
  (9, 3, 108, '2026-01-20', 45, 1, 'Tablet'),
  (10, 3, 113, '2026-02-05', 50, 1, 'TV'),
  (11, 4, 104, '2026-01-22', 118, 1, 'Mobile'),
  (12, 4, 111, '2026-01-25', 32, 1, 'Mobile'),
  (13, 5, 106, '2026-01-28', 112, 1, 'Laptop'),
  (14, 5, 113, '2026-02-07', 50, 1, 'TV'),
  (15, 5, 115, '2026-02-14', 95, 0, 'TV'),
  (16, 6, 103, '2026-01-30', 52, 1, 'Laptop'),
  (17, 6, 110, '2026-02-08', 55, 1, 'Laptop'),
  (18, 7, 107, '2026-02-02', 126, 1, 'Mobile'),
  (19, 8, 101, '2026-02-04', 58, 1, 'TV'),
  (20, 8, 108, '2026-02-09', 45, 1, 'TV'),
  (21, 8, 115, '2026-02-16', 142, 1, 'TV'),
  (22, 9, 105, '2026-02-11', 49, 1, 'Tablet'),
  (23, 9, 112, '2026-02-15', 94, 1, 'Laptop'),
  (24, 10, 109, '2026-02-12', 40, 0, 'Mobile'),
  (25, 11, 104, '2026-02-17', 118, 1, 'TV'),
  (26, 11, 115, '2026-02-18', 142, 1, 'TV');

INSERT INTO actors (actor_id, name, birth_year, nationality) VALUES
  (1, 'Maya Lin', 1991, 'American'),
  (2, 'Ren Sato', 1988, 'Japanese'),
  (3, 'Freja Holm', 1994, 'Swedish'),
  (4, 'Diego Luna', 1985, 'Mexican'),
  (5, 'Aarav Kapoor', 1990, 'Indian'),
  (6, 'Camille Laurent', 1993, 'French'),
  (7, 'Tunde Adeyemi', 1989, 'Nigerian'),
  (8, 'Marcus Vance', 1982, 'British');

INSERT INTO title_cast (title_id, actor_id, role_name, billing_order) VALUES
  (101, 1, 'Commander Nova', 1),
  (101, 8, 'Director Kael', 2),
  (102, 2, 'Kuro', 1),
  (102, 1, 'Agent Iris', 2),
  (103, 3, 'Inspector Astrid', 1),
  (104, 4, 'Mateo', 1),
  (105, 5, 'Dr. Vikram', 1),
  (105, 1, 'Dr. Vega', 2),
  (106, 6, 'Claire', 1),
  (107, 7, 'Kofi', 1),
  (108, 1, 'Echo-7', 1),
  (108, 2, 'Zero', 2),
  (110, 3, 'Katrin', 1),
  (110, 8, 'Vance', 2),
  (113, 6, 'Soren', 1),
  (115, 1, 'Captain Lyra', 1),
  (115, 5, 'Pilot Arjun', 2);

INSERT INTO reviews (review_id, title_id, user_id, score, comment, created_at) VALUES
  (1, 101, 1, 10, 'Mind-bending sci-fi masterpiece.', '2026-01-11'),
  (2, 101, 2, 9, 'Incredible visuals and pacing.', '2026-01-12'),
  (3, 101, 8, 9, 'Best original series this year.', '2026-02-05'),
  (4, 102, 1, 9, 'Kinetic sword choreography.', '2026-01-13'),
  (5, 102, 3, 10, 'Instant classic.', '2026-01-16'),
  (6, 103, 6, 9, 'Atmospheric Nordic noir.', '2026-02-01'),
  (7, 104, 4, 10, 'Deeply moving cinematography.', '2026-01-23'),
  (8, 104, 11, 9, 'Unforgettable story.', '2026-02-18'),
  (9, 105, 2, 8, 'Clever time-loop physics.', '2026-01-19'),
  (10, 107, 7, 9, 'Vibrant and authentic.', '2026-02-03'),
  (11, 108, 3, 9, 'Cyberpunk perfection.', '2026-01-21'),
  (12, 112, 2, 9, 'Eye-opening AI documentary.', '2026-02-04'),
  (13, 113, 5, 10, 'Edge-of-your-seat thriller.', '2026-02-08'),
  (14, 115, 1, 10, 'Cinema at its peak.', '2026-02-02'),
  (15, 115, 8, 10, 'Worth every second.', '2026-02-17'),
  (16, 115, 11, 9, 'Spectacular finale.', '2026-02-19');
`;
