import React, { useEffect } from 'react';

export default function NetflixIntro({ onDone }) {
  useEffect(() => {
    const timer = setTimeout(onDone, 1950);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <div className="nf-intro-overlay" role="dialog" aria-label="SQLFLIX Intro">
      <div className="nf-intro-glow" />
      <div className="nf-intro-logo-wrap">
        <div className="nf-intro-wordmark">
          <span>S</span>
          <span>Q</span>
          <span>L</span>
          <span className="light-bar">F</span>
          <span>L</span>
          <span>I</span>
          <span>X</span>
        </div>
        <div className="nf-intro-sub">ZERO TO HERO • INTERACTIVE SQL STUDIO</div>
      </div>
    </div>
  );
}
