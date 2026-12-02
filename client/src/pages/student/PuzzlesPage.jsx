import React from 'react';
import { Puzzle, Sparkles } from 'lucide-react';
import ProfilePuzzles from '../../components/ProfilePuzzles';
import './PuzzlesPage.css';

export default function PuzzlesPage() {
  return (
    <div className="page-container">
      <section className="puzzles-page-banner">
        <div className="puzzles-banner-copy">
          <span className="puzzles-banner-pill">
            <Sparkles size={14} aria-hidden="true" /> Separate Puzzles Section
          </span>
          <h1>Matiks &amp; Career Logic Puzzles</h1>
          <p>
            Practice rapid mental math sprints, quantitative number sequences,
            technical word connections, and spatial logic grids.
          </p>
        </div>
        <div className="puzzles-banner-icon" aria-hidden="true">
          <Puzzle size={36} />
        </div>
      </section>

      <ProfilePuzzles title="Play Daily Puzzles" />
    </div>
  );
}

