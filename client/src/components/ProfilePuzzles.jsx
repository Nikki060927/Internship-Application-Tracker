import React, { useEffect, useMemo, useState } from 'react';
import {
  Crown,
  Lightbulb,
  RotateCcw,
  CheckCircle2,
  Waypoints,
  Sparkles,
  Undo2,
  Calculator,
  Binary,
  Play,
  Timer,
  Trophy,
} from 'lucide-react';
import Button from './Button';
import './ProfilePuzzles.css';

const STORAGE_PUZZLES_KEY = 'interntrack_puzzles_solved_v2';
const STORAGE_MATIKS_BEST_KEY = 'interntrack_matiks_best_v2';

function loadSolvedState() {
  try {
    const raw = localStorage.getItem(STORAGE_PUZZLES_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveSolvedState(state) {
  localStorage.setItem(STORAGE_PUZZLES_KEY, JSON.stringify(state));
}

function loadMatiksBest() {
  try {
    const raw = localStorage.getItem(STORAGE_MATIKS_BEST_KEY);
    return raw ? Number(raw) || 0 : 0;
  } catch {
    return 0;
  }
}

/* ---------- Puzzle 1: Matiks-Style Math Sprint ---------- */
function generateMathQuestion() {
  const kind = Math.floor(Math.random() * 4);
  let prompt = '';
  let answer = 0;

  if (kind === 0) {
    // Two-digit addition / subtraction
    const a = 18 + Math.floor(Math.random() * 75);
    const b = 12 + Math.floor(Math.random() * 55);
    if (Math.random() > 0.45) {
      prompt = `${a} + ${b} = ?`;
      answer = a + b;
    } else {
      const hi = Math.max(a, b) + 15;
      const lo = Math.min(a, b);
      prompt = `${hi} - ${lo} = ?`;
      answer = hi - lo;
    }
  } else if (kind === 1) {
    // Multiplication
    const a = 6 + Math.floor(Math.random() * 14);
    const b = 4 + Math.floor(Math.random() * 12);
    prompt = `${a} × ${b} = ?`;
    answer = a * b;
  } else if (kind === 2) {
    // Missing factor
    const factor = 4 + Math.floor(Math.random() * 11);
    const missing = 3 + Math.floor(Math.random() * 12);
    const product = factor * missing;
    prompt = `${factor} × ? = ${product}`;
    answer = missing;
  } else {
    // Clean percentage
    const percents = [10, 20, 25, 50];
    const p = percents[Math.floor(Math.random() * percents.length)];
    const base = (2 + Math.floor(Math.random() * 18)) * 20;
    prompt = `${p}% of ${base} = ?`;
    answer = (p * base) / 100;
  }

  const optionsSet = new Set([answer]);
  while (optionsSet.size < 4) {
    const offsetChoices = [-10, -4, -2, -1, 1, 2, 4, 6, 10, 12];
    const delta = offsetChoices[Math.floor(Math.random() * offsetChoices.length)];
    const candidate = answer + delta;
    if (candidate > 0) optionsSet.add(candidate);
  }

  const options = Array.from(optionsSet).sort(() => Math.random() - 0.5);
  return { prompt, answer, options };
}

function MatiksSprintPuzzle({ onSolve }) {
  const [question, setQuestion] = useState(() => generateMathQuestion());
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestScore, setBestScore] = useState(() => loadMatiksBest());
  const [timeLeft, setTimeLeft] = useState(45);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [lastResult, setLastResult] = useState(null);

  useEffect(() => {
    if (!running) return undefined;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [running]);

  const startSprint = () => {
    setScore(0);
    setStreak(0);
    setTimeLeft(45);
    setFinished(false);
    setLastResult(null);
    setQuestion(generateMathQuestion());
    setRunning(true);
  };

  const handlePickOption = (choice) => {
    if (finished) return;
    if (!running) setRunning(true);

    const correct = choice === question.answer;
    if (correct) {
      const nextScore = score + 1;
      const nextStreak = streak + 1;
      setScore(nextScore);
      setStreak(nextStreak);
      setLastResult('correct');
      if (nextScore > bestScore) {
        setBestScore(nextScore);
        localStorage.setItem(STORAGE_MATIKS_BEST_KEY, String(nextScore));
      }
      if (nextScore >= 5) {
        onSolve('matiks');
      }
    } else {
      setStreak(0);
      setLastResult('wrong');
    }
    setQuestion(generateMathQuestion());
  };

  return (
    <div className="puzzle-stage">
      <div className="puzzle-instructions">
        <p>
          Solve rapid mental math &amp; aptitude questions in <strong>45 seconds</strong>.
          Score 5+ in a sprint to mark today&rsquo;s Matiks Sprint complete.
        </p>
        <div className="puzzle-meta-actions">
          <span className="puzzle-round-pill">
            <Timer size={13} style={{ marginRight: 4, verticalAlign: 'middle' }} />
            {timeLeft}s
          </span>
          <span className="puzzle-round-pill">Score: {score}</span>
          <span className="puzzle-round-pill">
            <Trophy size={13} style={{ marginRight: 4, verticalAlign: 'middle' }} />
            Best: {bestScore}
          </span>
          <Button
            variant="outline"
            size="sm"
            icon={running ? RotateCcw : Play}
            onClick={startSprint}
          >
            {running ? 'Restart' : 'Start 45s Sprint'}
          </Button>
        </div>
      </div>

      {finished ? (
        <div className="matiks-finish-box">
          <h3>Sprint Complete</h3>
          <p>
            You solved <strong>{score}</strong> equation{score === 1 ? '' : 's'} in 45
            seconds. Personal best: <strong>{bestScore}</strong>.
          </p>
          <Button icon={Play} onClick={startSprint}>
            Play Another Sprint
          </Button>
        </div>
      ) : (
        <div className="matiks-arena">
          <div className="matiks-status-row">
            <span>Streak: {streak}</span>
            {lastResult === 'correct' && (
              <span className="matiks-tag-good">Correct</span>
            )}
            {lastResult === 'wrong' && (
              <span className="matiks-tag-bad">Missed &mdash; keep going</span>
            )}
          </div>

          <div className="matiks-equation">{question.prompt}</div>

          <div className="matiks-options-grid">
            {question.options.map((opt) => (
              <button
                key={opt}
                type="button"
                className="matiks-option-btn"
                onClick={() => handlePickOption(opt)}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Puzzle 2: Matiks Number Sequence ---------- */
const SEQUENCE_ROUNDS = [
  {
    id: 'seq_1',
    terms: ['3', '7', '15', '31', '?'],
    answer: '63',
    hint: 'Double each number and add 1 (2n + 1).',
  },
  {
    id: 'seq_2',
    terms: ['2', '6', '12', '20', '30', '?'],
    answer: '42',
    hint: 'Differences increase by 2 each step (+4, +6, +8, +10, +12).',
  },
  {
    id: 'seq_3',
    terms: ['5', '11', '23', '47', '?'],
    answer: '95',
    hint: 'Multiply by 2 and add 1.',
  },
  {
    id: 'seq_4',
    terms: ['81', '27', '9', '3', '?'],
    answer: '1',
    hint: 'Divide each term by 3.',
  },
];

function MatiksSequencePuzzle({ isSolved, onSolve }) {
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [showHint, setShowHint] = useState(false);

  const current = SEQUENCE_ROUNDS[idx];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    if (input.trim() === current.answer) {
      setFeedback({ type: 'success', text: `Correct! ${current.hint}` });
      onSolve('sequence');
    } else {
      setFeedback({ type: 'error', text: 'Not quite. Check the pattern or use Hint.' });
    }
  };

  const nextSequence = () => {
    setIdx((prev) => (prev + 1) % SEQUENCE_ROUNDS.length);
    setInput('');
    setFeedback(null);
    setShowHint(false);
  };

  return (
    <div className="puzzle-stage">
      <div className="puzzle-instructions">
        <p>Find the missing number that completes the quantitative sequence.</p>
        <div className="puzzle-meta-actions">
          <span className="puzzle-round-pill">
            Pattern {idx + 1} of {SEQUENCE_ROUNDS.length}
          </span>
          <Button variant="outline" size="sm" onClick={nextSequence}>
            Next Pattern
          </Button>
        </div>
      </div>

      <div className="sequence-strip">
        {current.terms.map((term, i) => (
          <div
            key={`${current.id}-${i}`}
            className={`sequence-tile ${term === '?' ? 'sequence-missing' : ''}`}
          >
            {term}
          </div>
        ))}
      </div>

      <form className="pinpoint-form" onSubmit={handleSubmit}>
        <input
          type="text"
          className="pinpoint-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter missing number..."
          aria-label="Missing sequence value"
        />
        <Button type="submit">Check Answer</Button>
        <Button
          type="button"
          variant="outline"
          icon={Lightbulb}
          onClick={() => setShowHint((prev) => !prev)}
        >
          {showHint ? 'Hide Hint' : 'Hint'}
        </Button>
      </form>

      {showHint && !feedback && (
        <div className="puzzle-feedback puzzle-feedback-info">
          <Lightbulb size={17} />
          <span>Hint: {current.hint}</span>
        </div>
      )}

      {feedback && (
        <div
          className={`puzzle-feedback ${
            feedback.type === 'success'
              ? 'puzzle-feedback-success'
              : 'puzzle-feedback-error'
          }`}
        >
          {feedback.type === 'success' && <CheckCircle2 size={17} />}
          <span>{feedback.text}</span>
        </div>
      )}

      {isSolved && !feedback && (
        <div className="puzzle-feedback puzzle-feedback-info">
          <CheckCircle2 size={17} />
          <span>Completed earlier today. Try Next Pattern for extra practice.</span>
        </div>
      )}
    </div>
  );
}

/* ---------- Puzzle 3: Pinpoint (Word Connection) ---------- */
const PINPOINT_ROUNDS = [
  {
    id: 'pp_1',
    clues: ['Branch', 'Commit', 'Merge', 'Clone', 'Repository'],
    answers: ['git', 'version control', 'github', 'gitlab'],
    displayAnswer: 'Git / Version Control',
  },
  {
    id: 'pp_2',
    clues: ['Endpoint', 'Payload', 'Latency', 'Rate Limit', 'REST'],
    answers: ['api', 'apis', 'web api', 'rest api', 'backend'],
    displayAnswer: 'API (Application Programming Interface)',
  },
  {
    id: 'pp_3',
    clues: ['Schema', 'Index', 'Primary Key', 'Join', 'Query'],
    answers: ['database', 'sql', 'db', 'relational database'],
    displayAnswer: 'SQL / Relational Database',
  },
];

function PinpointPuzzle({ isSolved, onSolve }) {
  const [roundIndex, setRoundIndex] = useState(0);
  const [revealedCount, setRevealedCount] = useState(1);
  const [guess, setGuess] = useState('');
  const [feedback, setFeedback] = useState('');
  const [roundSolved, setRoundSolved] = useState(false);

  const round = PINPOINT_ROUNDS[roundIndex];

  const handleGuess = (e) => {
    e.preventDefault();
    const clean = guess.trim().toLowerCase();
    if (!clean) return;

    if (round.answers.some((ans) => clean.includes(ans))) {
      setRoundSolved(true);
      setRevealedCount(round.clues.length);
      setFeedback(`Correct! The common theme is ${round.displayAnswer}.`);
      onSolve('pinpoint');
    } else {
      setFeedback('Not quite. Try another guess or reveal the next clue.');
      if (revealedCount < round.clues.length) {
        setRevealedCount((c) => c + 1);
      }
    }
  };

  const handleNextRound = () => {
    const nextIdx = (roundIndex + 1) % PINPOINT_ROUNDS.length;
    setRoundIndex(nextIdx);
    setRevealedCount(1);
    setGuess('');
    setFeedback('');
    setRoundSolved(false);
  };

  return (
    <div className="puzzle-stage">
      <div className="puzzle-instructions">
        <p>
          Guess the single technical concept connecting all clues.
        </p>
        <div className="puzzle-meta-actions">
          <span className="puzzle-round-pill">
            Round {roundIndex + 1} of {PINPOINT_ROUNDS.length}
          </span>
          <Button variant="outline" size="sm" onClick={handleNextRound}>
            Next Topic
          </Button>
        </div>
      </div>

      <div className="pinpoint-clues-list">
        {round.clues.map((clue, idx) => {
          const visible = idx < revealedCount;
          return (
            <div
              key={clue}
              className={`pinpoint-clue-box ${visible ? 'revealed' : 'locked'}`}
            >
              <span className="pinpoint-clue-num">Clue {idx + 1}</span>
              <strong>{visible ? clue : 'Hidden Clue'}</strong>
            </div>
          );
        })}
      </div>

      {!roundSolved && (
        <form className="pinpoint-form" onSubmit={handleGuess}>
          <input
            type="text"
            className="pinpoint-input"
            value={guess}
            onChange={(e) => setGuess(e.target.value)}
            placeholder="Type the connecting concept (e.g., Git, API, SQL)..."
            aria-label="Your guess"
          />
          <Button type="submit" size="md">
            Check Answer
          </Button>
          {revealedCount < round.clues.length && (
            <Button
              type="button"
              variant="outline"
              size="md"
              icon={Lightbulb}
              onClick={() => setRevealedCount((c) => c + 1)}
            >
              Reveal Clue
            </Button>
          )}
        </form>
      )}

      {(feedback || isSolved) && (
        <div
          className={`puzzle-feedback ${
            roundSolved ? 'puzzle-feedback-success' : 'puzzle-feedback-info'
          }`}
        >
          {roundSolved ? <CheckCircle2 size={17} /> : <Lightbulb size={17} />}
          <span>
            {feedback ||
              'Previously solved! Play any round again anytime to stay sharp.'}
          </span>
        </div>
      )}
    </div>
  );
}

/* ---------- Puzzle 4: Mini Queens (4x4 Logic Grid) ---------- */
const QUEENS_REGIONS = [
  ['A', 'A', 'A', 'B'],
  ['A', 'C', 'B', 'B'],
  ['C', 'C', 'D', 'B'],
  ['C', 'D', 'D', 'D'],
];

function MiniQueensPuzzle({ isSolved, onSolve }) {
  const [queens, setQueens] = useState([]);

  const hasQueen = (r, c) => queens.some((q) => q.r === r && q.c === c);

  const conflicts = useMemo(() => {
    const badKeys = new Set();
    for (let i = 0; i < queens.length; i += 1) {
      for (let j = i + 1; j < queens.length; j += 1) {
        const a = queens[i];
        const b = queens[j];
        const sameRow = a.r === b.r;
        const sameCol = a.c === b.c;
        const sameRegion =
          QUEENS_REGIONS[a.r][a.c] === QUEENS_REGIONS[b.r][b.c];
        const touchDiag =
          Math.abs(a.r - b.r) <= 1 && Math.abs(a.c - b.c) <= 1;

        if (sameRow || sameCol || sameRegion || touchDiag) {
          badKeys.add(`${a.r}-${a.c}`);
          badKeys.add(`${b.r}-${b.c}`);
        }
      }
    }
    return badKeys;
  }, [queens]);

  const isBoardWon = queens.length === 4 && conflicts.size === 0;

  const toggleCell = (r, c) => {
    setQueens((prev) => {
      const exists = prev.some((q) => q.r === r && q.c === c);
      const next = exists
        ? prev.filter((q) => !(q.r === r && q.c === c))
        : [...prev, { r, c }];

      if (next.length === 4) {
        let valid = true;
        for (let i = 0; i < next.length; i += 1) {
          for (let j = i + 1; j < next.length; j += 1) {
            const a = next[i];
            const b = next[j];
            if (
              a.r === b.r ||
              a.c === b.c ||
              QUEENS_REGIONS[a.r][a.c] === QUEENS_REGIONS[b.r][b.c] ||
              (Math.abs(a.r - b.r) <= 1 && Math.abs(a.c - b.c) <= 1)
            ) {
              valid = false;
            }
          }
        }
        if (valid) onSolve('queens');
      }
      return next;
    });
  };

  return (
    <div className="puzzle-stage">
      <div className="puzzle-instructions">
        <p>
          Place <strong>4 crowns</strong>: one per row, column, and color region,
          with no two crowns touching (even diagonally).
        </p>
        <div className="puzzle-meta-actions">
          <span className="puzzle-round-pill">{queens.length} / 4 Crowns</span>
          <Button
            variant="outline"
            size="sm"
            icon={RotateCcw}
            onClick={() => setQueens([])}
          >
            Reset
          </Button>
        </div>
      </div>

      <div className="queens-board-wrap">
        <div className="queens-grid" role="grid" aria-label="Mini Queens 4 by 4 grid">
          {QUEENS_REGIONS.map((row, rIdx) =>
            row.map((region, cIdx) => {
              const placed = hasQueen(rIdx, cIdx);
              const isConflict = conflicts.has(`${rIdx}-${cIdx}`);
              return (
                <button
                  key={`${rIdx}-${cIdx}`}
                  type="button"
                  onClick={() => toggleCell(rIdx, cIdx)}
                  className={`queens-cell region-${region} ${
                    placed ? 'has-queen' : ''
                  } ${isConflict ? 'queen-conflict' : ''}`}
                  aria-label={`Row ${rIdx + 1} Column ${cIdx + 1}, Region ${region}${
                    placed ? ', Crown placed' : ''
                  }`}
                >
                  {placed && <Crown size={22} strokeWidth={2.2} />}
                </button>
              );
            })
          )}
        </div>
      </div>

      {isBoardWon ? (
        <div className="puzzle-feedback puzzle-feedback-success">
          <CheckCircle2 size={17} />
          <span>Solved! All 4 crowns placed with zero conflicts.</span>
        </div>
      ) : conflicts.size > 0 ? (
        <div className="puzzle-feedback puzzle-feedback-error">
          <span>
            Conflict detected: crowns cannot share a row, column, color region,
            or touch diagonally.
          </span>
        </div>
      ) : isSolved ? (
        <div className="puzzle-feedback puzzle-feedback-info">
          <CheckCircle2 size={17} />
          <span>Completed earlier today. Tap cells to replay anytime.</span>
        </div>
      ) : null}
    </div>
  );
}

/* ---------- Puzzle 5: Zip Path (4x4 Checkpoint Trail) ---------- */
const ZIP_CHECKPOINTS = {
  '0-0': 1,
  '1-1': 2,
  '2-2': 3,
  '3-0': 4,
};

function ZipPathPuzzle({ isSolved, onSolve }) {
  const [path, setPath] = useState([{ r: 0, c: 0 }]);

  const last = path[path.length - 1];
  const visitedSet = useMemo(
    () => new Set(path.map((p) => `${p.r}-${p.c}`)),
    [path]
  );

  const maxCheckpointReached = useMemo(() => {
    let maxCp = 1;
    path.forEach((p) => {
      const cp = ZIP_CHECKPOINTS[`${p.r}-${p.c}`];
      if (cp && cp > maxCp) maxCp = cp;
    });
    return maxCp;
  }, [path]);

  const isWon =
    path.length === 16 &&
    last.r === 3 &&
    last.c === 0 &&
    maxCheckpointReached === 4;

  const handleCellClick = (r, c) => {
    const key = `${r}-${c}`;
    if (
      path.length > 1 &&
      path[path.length - 2].r === r &&
      path[path.length - 2].c === c
    ) {
      setPath((prev) => prev.slice(0, -1));
      return;
    }

    if (visitedSet.has(key)) return;

    const isAdjacent = Math.abs(last.r - r) + Math.abs(last.c - c) === 1;
    if (!isAdjacent) return;

    const targetCp = ZIP_CHECKPOINTS[key];
    if (targetCp && targetCp !== maxCheckpointReached + 1) {
      return;
    }

    const nextPath = [...path, { r, c }];
    setPath(nextPath);

    if (nextPath.length === 16 && r === 3 && c === 0) {
      onSolve('zip');
    }
  };

  return (
    <div className="puzzle-stage">
      <div className="puzzle-instructions">
        <p>
          Trace one continuous path through all <strong>16 cells</strong>, hitting
          checkpoints <strong>1 &rarr; 2 &rarr; 3 &rarr; 4</strong> in order.
        </p>
        <div className="puzzle-meta-actions">
          <span className="puzzle-round-pill">{path.length} / 16 Cells</span>
          <Button
            variant="outline"
            size="sm"
            icon={Undo2}
            disabled={path.length <= 1}
            onClick={() => setPath((prev) => prev.slice(0, -1))}
          >
            Undo
          </Button>
          <Button
            variant="outline"
            size="sm"
            icon={RotateCcw}
            onClick={() => setPath([{ r: 0, c: 0 }])}
          >
            Reset
          </Button>
        </div>
      </div>

      <div className="queens-board-wrap">
        <div className="zip-grid" role="grid" aria-label="Zip Path 4 by 4 grid">
          {[0, 1, 2, 3].map((r) =>
            [0, 1, 2, 3].map((c) => {
              const key = `${r}-${c}`;
              const stepIdx = path.findIndex((p) => p.r === r && p.c === c);
              const isVisited = stepIdx !== -1;
              const isTip = last.r === r && last.c === c;
              const cp = ZIP_CHECKPOINTS[key];
              const isNextCandidate =
                !isVisited &&
                Math.abs(last.r - r) + Math.abs(last.c - c) === 1 &&
                (!cp || cp === maxCheckpointReached + 1);

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleCellClick(r, c)}
                  className={`zip-cell ${isVisited ? 'visited' : ''} ${
                    isTip ? 'tip' : ''
                  } ${isNextCandidate ? 'candidate' : ''}`}
                  aria-label={`Row ${r + 1} Column ${c + 1}${
                    cp ? `, Checkpoint ${cp}` : ''
                  }`}
                >
                  {cp ? (
                    <span className="zip-checkpoint">{cp}</span>
                  ) : isVisited ? (
                    <span className="zip-step-dot">{stepIdx + 1}</span>
                  ) : null}
                </button>
              );
            })
          )}
        </div>
      </div>

      {isWon ? (
        <div className="puzzle-feedback puzzle-feedback-success">
          <CheckCircle2 size={17} />
          <span>Solved! Complete 16-cell path traced through all checkpoints.</span>
        </div>
      ) : isSolved ? (
        <div className="puzzle-feedback puzzle-feedback-info">
          <CheckCircle2 size={17} />
          <span>Solved earlier today. Reset anytime for another run.</span>
        </div>
      ) : null}
    </div>
  );
}

/* ---------- Main Career & Aptitude Puzzles Widget ---------- */
const PUZZLE_TABS = [
  { id: 'matiks', label: 'Matiks Math', icon: Calculator },
  { id: 'sequence', label: 'Number Sequence', icon: Binary },
  { id: 'pinpoint', label: 'Pinpoint', icon: Sparkles },
  { id: 'queens', label: 'Mini Queens', icon: Crown },
  { id: 'zip', label: 'Zip Path', icon: Waypoints },
];

export default function ProfilePuzzles({ title = 'Aptitude & Brain Puzzles' }) {
  const [activeTab, setActiveTab] = useState('matiks');
  const [solvedMap, setSolvedMap] = useState(() => loadSolvedState());

  const handleSolve = (puzzleId) => {
    setSolvedMap((prev) => {
      if (prev[puzzleId]) return prev;
      const next = { ...prev, [puzzleId]: true };
      saveSolvedState(next);
      return next;
    });
  };

  const solvedCount = PUZZLE_TABS.filter((t) => solvedMap[t.id]).length;

  return (
    <section className="card puzzles-card" aria-label={title}>
      <div className="puzzles-header">
        <div>
          <span className="puzzles-eyebrow">Daily Aptitude &amp; Matiks Practice</span>
          <h2 className="card-title">{title}</h2>
          <p className="card-subtitle">
            Mental math sprints, quantitative sequences, and logic puzzles for
            interview readiness.
          </p>
        </div>

        <div className="puzzles-score-pill">
          <CheckCircle2 size={16} />
          <span>
            {solvedCount} / {PUZZLE_TABS.length} Solved
          </span>
        </div>
      </div>

      <div className="puzzles-tab-bar" role="tablist" aria-label="Select puzzle">
        {PUZZLE_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          const done = Boolean(solvedMap[tab.id]);
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`puzzle-tab-btn ${active ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
              {done && <span className="puzzle-done-dot" aria-label="Solved" />}
            </button>
          );
        })}
      </div>

      {activeTab === 'matiks' && <MatiksSprintPuzzle onSolve={handleSolve} />}
      {activeTab === 'sequence' && (
        <MatiksSequencePuzzle
          isSolved={Boolean(solvedMap.sequence)}
          onSolve={handleSolve}
        />
      )}
      {activeTab === 'pinpoint' && (
        <PinpointPuzzle
          isSolved={Boolean(solvedMap.pinpoint)}
          onSolve={handleSolve}
        />
      )}
      {activeTab === 'queens' && (
        <MiniQueensPuzzle
          isSolved={Boolean(solvedMap.queens)}
          onSolve={handleSolve}
        />
      )}
      {activeTab === 'zip' && (
        <ZipPathPuzzle
          isSolved={Boolean(solvedMap.zip)}
          onSolve={handleSolve}
        />
      )}
    </section>
  );
}
