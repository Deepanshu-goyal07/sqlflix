import React, { useEffect } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Clock,
  Award,
  BookOpen,
  Code2,
} from 'lucide-react';
import ConceptVisualizer from './ConceptVisualizer.jsx';
import SqlSandbox from './SqlSandbox.jsx';

export default function EpisodeModal({
  episode,
  allEpisodes,
  completedIds,
  savedAnswers = {},
  totalXp = 0,
  onDeductXp = () => {},
  onSaveAnswer = () => {},
  onClose,
  onSelectEpisode,
  onComplete,
}) {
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

  if (!episode) return null;

  const idx = allEpisodes.findIndex((e) => e.id === episode.id);
  const prevEp = idx > 0 ? allEpisodes[idx - 1] : null;
  const nextEp = idx < allEpisodes.length - 1 ? allEpisodes[idx + 1] : null;
  const isDone = completedIds.includes(episode.id);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="episode-studio-modal" onClick={(e) => e.stopPropagation()}>
        {/* Top Studio Bar */}
        <header className="studio-topbar">
          <div className="studio-crumb">
            <span className="nf-series-n">N</span>
            <span className="studio-ep-code">
              SEASON {episode.season} • EPISODE {episode.episode}
            </span>
            <span className="match-badge">{episode.match}</span>
            <span className="level-pill">{episode.level}</span>
            {isDone && (
              <span className="done-pill">
                <CheckCircle2 size={13} /> Completed
              </span>
            )}
          </div>

          <div className="studio-nav-actions">
            <span className="modal-xp-pill" title="Your current total XP">
              <Award size={14} className="text-amber" /> {totalXp} XP
            </span>
            <button
              type="button"
              className="nf-btn nf-btn-glass sm"
              disabled={!prevEp}
              onClick={() => prevEp && onSelectEpisode(prevEp)}
            >
              <ChevronLeft size={15} /> Prev
            </button>
            <button
              type="button"
              className="nf-btn nf-btn-glass sm"
              disabled={!nextEp}
              onClick={() => nextEp && onSelectEpisode(nextEp)}
            >
              Next Episode <ChevronRight size={15} />
            </button>
            <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close">
              <X size={20} />
            </button>
          </div>
        </header>

        {/* Split Learning Workspace */}
        <div className="studio-body">
          {/* Left: Theory + Interactive Animation */}
          <section className="studio-lesson-pane">
            <div className="lesson-hero-meta">
              <h1>{episode.title}</h1>
              <p className="lesson-subtitle">{episode.subtitle}</p>
              <div className="lesson-stats-row">
                <span><Clock size={13} /> {episode.duration}</span>
                <span><Award size={13} className="text-amber" /> +{episode.xp} XP</span>
                <div className="tag-row">
                  {episode.tags.map((t) => (
                    <span key={t} className="nf-tag">{t}</span>
                  ))}
                </div>
              </div>
            </div>

            <p className="lesson-summary">{episode.summary}</p>

            {/* Animated Interactive Concept Visualizer */}
            <ConceptVisualizer type={episode.visualizer} />

            {/* Syntax Blueprint */}
            <div className="syntax-card">
              <div className="syntax-title">
                <Code2 size={14} className="text-red" /> Syntax Blueprint
              </div>
              <pre className="syntax-pre"><code>{episode.syntax}</code></pre>
            </div>

            {/* Key Concepts */}
            <div className="concepts-list">
              <div className="concepts-section-title">
                <BookOpen size={15} className="text-red" /> Key Takeaways & Pitfalls
              </div>
              {episode.concepts.map((c) => (
                <div key={c.heading} className="concept-card">
                  <h3>{c.heading}</h3>
                  <p>{c.body}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Right: Real SQLite Interactive Sandbox */}
          <section className="studio-sandbox-pane">
            <SqlSandbox
              key={episode.id}
              episode={episode}
              isCompleted={isDone}
              savedAnswer={savedAnswers?.[episode.id]}
              totalXp={totalXp}
              onDeductXp={onDeductXp}
              onSaveAnswer={onSaveAnswer}
              onComplete={onComplete}
            />
          </section>
        </div>
      </div>
    </div>
  );
}
