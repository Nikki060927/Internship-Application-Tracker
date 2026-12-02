import React, { useEffect, useMemo, useState } from 'react';
import {
  Mic,
  Play,
  Pause,
  RotateCcw,
  Lightbulb,
  CheckCircle2,
  Clock,
  Trash2,
  BookmarkCheck,
} from 'lucide-react';
import Button from '../../components/Button';
import StatCard from '../../components/StatCard';
import EmptyState from '../../components/EmptyState';
import { PillTag } from '../../components/Badge';
import { FormField, SelectInput, TextAreaInput } from '../../components/FormField';
import { useStudentData } from '../../hooks/useStudentData';
import { useToast } from '../../hooks/useToast';
import { formatDate } from '../../utils/formatters';
import './MockInterviewsPage.css';

const MOCK_QUESTIONS = [
  {
    id: 'mq_1',
    category: 'Technical / DSA',
    difficulty: 'Medium',
    prompt:
      'Design a rate limiter or LRU cache in O(1) time per operation. Walk through your data structures and edge cases.',
    keyPoints: [
      'Combine a Hash Map for O(1) lookup with a Doubly Linked List for O(1) eviction/promotion.',
      'Clarify capacity=0, duplicate key updates, and thread-safety considerations.',
      'Analyze both time complexity O(1) and space complexity O(capacity).',
    ],
  },
  {
    id: 'mq_2',
    category: 'Technical / DSA',
    difficulty: 'Easy',
    prompt:
      'Given an array of meeting time intervals, determine the minimum number of conference rooms required.',
    keyPoints: [
      'Sort intervals by start time and maintain a min-heap of end times.',
      'Alternatively, sort start and end arrays separately with two pointers.',
      'Discuss O(n log n) time and O(n) space.',
    ],
  },
  {
    id: 'mq_3',
    category: 'Frontend & React',
    difficulty: 'Medium',
    prompt:
      'How do you diagnose and optimize unnecessary re-renders in a large React dashboard with real-time filters?',
    keyPoints: [
      'Measure first using React DevTools Profiler before premature memoization.',
      'Co-locate state, split context providers, and stabilize callback props.',
      'Use list virtualization for large tables and debounce search inputs.',
    ],
  },
  {
    id: 'mq_4',
    category: 'Frontend & React',
    difficulty: 'Easy',
    prompt:
      'Explain how accessibility (keyboard navigation, focus trapping, ARIA roles) should be built into a modal dialog.',
    keyPoints: [
      'Use role="dialog", aria-modal="true", and aria-labelledby.',
      'Trap Tab focus inside the modal and close cleanly on Escape.',
      'Restore focus to the triggering element upon dismissal.',
    ],
  },
  {
    id: 'mq_5',
    category: 'Backend & Systems',
    difficulty: 'Hard',
    prompt:
      'How would you design an idempotent payment or application submission endpoint so retries never create duplicate records?',
    keyPoints: [
      'Accept a client-generated Idempotency-Key header stored in a unique DB index.',
      'Wrap state transition and key recording inside an atomic transaction.',
      'Return the cached original response on duplicate retries with matching payload.',
    ],
  },
  {
    id: 'mq_6',
    category: 'Backend & Systems',
    difficulty: 'Medium',
    prompt:
      'Compare SQL indexing strategies for filtering internship applications by studentId, status, and applicationDate.',
    keyPoints: [
      'Create a composite index ordered by equality predicates first (studentId, status) then range/sort (applicationDate).',
      'Explain B-tree selectivity and read vs. write amplification trade-offs.',
    ],
  },
  {
    id: 'mq_7',
    category: 'Behavioral / HR',
    difficulty: 'Easy',
    prompt:
      'Tell me about a time you hit an unexpected technical blocker close to a deadline. How did you resolve it?',
    keyPoints: [
      'Structure clearly using STAR: Situation, Task, Action, Result.',
      'Highlight root-cause debugging, communication with teammates, and measurable outcome.',
    ],
  },
  {
    id: 'mq_8',
    category: 'Behavioral / HR',
    difficulty: 'Medium',
    prompt:
      'Describe a project where you received critical feedback on your code or design. What did you change?',
    keyPoints: [
      'Show openness to feedback without defensiveness.',
      'Explain the concrete refactor or architectural improvement you applied.',
    ],
  },
];

const CATEGORIES = [
  'All',
  'Technical / DSA',
  'Frontend & React',
  'Backend & Systems',
  'Behavioral / HR',
];

const DIFFICULTIES = ['All', 'Easy', 'Medium', 'Hard'];

function formatTimer(totalSeconds) {
  const mins = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const secs = String(totalSeconds % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export default function MockInterviewsPage() {
  const { mockSessions, saveMockSession, deleteMockSession } = useStudentData();
  const { showToast } = useToast();

  const [categoryFilter, setCategoryFilter] = useState('All');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [selectedQuestionId, setSelectedQuestionId] = useState(MOCK_QUESTIONS[0].id);

  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showKeyPoints, setShowKeyPoints] = useState(false);
  const [answerNotes, setAnswerNotes] = useState('');
  const [confidence, setConfidence] = useState('Confident');

  useEffect(() => {
    if (!timerRunning) return undefined;
    const id = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  const filteredQuestions = useMemo(() => {
    return MOCK_QUESTIONS.filter((q) => {
      if (categoryFilter !== 'All' && q.category !== categoryFilter) return false;
      if (difficultyFilter !== 'All' && q.difficulty !== difficultyFilter) {
        return false;
      }
      return true;
    });
  }, [categoryFilter, difficultyFilter]);

  const activeQuestion =
    filteredQuestions.find((q) => q.id === selectedQuestionId) ||
    filteredQuestions[0] ||
    MOCK_QUESTIONS[0];

  const handleSelectQuestion = (q) => {
    setSelectedQuestionId(q.id);
    setTimerRunning(false);
    setElapsedSeconds(0);
    setShowKeyPoints(false);
    setAnswerNotes('');
  };

  const handleSaveAttempt = async (e) => {
    e.preventDefault();
    if (!answerNotes.trim()) {
      showToast('Write a quick outline or response before saving.', 'error');
      return;
    }
    try {
      await saveMockSession({
        questionId: activeQuestion.id,
        category: activeQuestion.category,
        difficulty: activeQuestion.difficulty,
        prompt: activeQuestion.prompt,
        answerNotes,
        durationSeconds: elapsedSeconds,
        confidence,
      });
      setTimerRunning(false);
      setElapsedSeconds(0);
      setAnswerNotes('');
      showToast('Mock interview attempt saved to MongoDB.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to save mock session.', 'error');
    }
  };

  const confidentCount = mockSessions.filter(
    (s) => s.confidence === 'Confident'
  ).length;
  const totalMinutes = Math.round(
    mockSessions.reduce((acc, s) => acc + (s.durationSeconds || 0), 0) / 60
  );

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="page-header-text">
          <h1>Mock Interview Practice</h1>
          <p>
            Practice timed technical, frontend, systems, and behavioral interview
            questions.
          </p>
        </div>
      </div>

      {/* Practice Readiness Stats */}
      <section className="stats-grid-3">
        <StatCard
          label="Mock Sessions Saved"
          value={mockSessions.length}
          subtext="Completed practice rounds"
          icon={Mic}
          tone="orange"
        />
        <StatCard
          label="Confident Answers"
          value={confidentCount}
          subtext="Self-rated interview ready"
          icon={CheckCircle2}
          tone="success"
        />
        <StatCard
          label="Total Practice Time"
          value={`${totalMinutes} min`}
          subtext="Timed response training"
          icon={Clock}
          tone="coffee"
        />
      </section>

      {/* Filter Bar */}
      <div className="card card-compact mock-filter-bar">
        <div className="mock-category-pills" role="group" aria-label="Question category">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`mock-cat-btn ${categoryFilter === cat ? 'active' : ''}`}
              onClick={() => setCategoryFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="mock-diff-select">
          <SelectInput
            id="mock-diff-filter"
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            options={DIFFICULTIES.map((d) => ({
              value: d,
              label: d === 'All' ? 'All Difficulties' : d,
            }))}
          />
        </div>
      </div>

      {/* Main Split: Question List + Practice Stage */}
      <div className="mock-workspace">
        <section className="card mock-questions-panel">
          <div className="card-header">
            <div>
              <h2 className="card-title">
                Interview Prompts ({filteredQuestions.length})
              </h2>
              <p className="card-subtitle">Select a question to start a timed mock</p>
            </div>
          </div>

          {filteredQuestions.length === 0 ? (
            <EmptyState
              compact
              title="No matching questions"
              description="Reset category or difficulty filters."
            />
          ) : (
            <ul className="mock-question-list">
              {filteredQuestions.map((q) => {
                const selected = activeQuestion.id === q.id;
                const practicedCount = mockSessions.filter(
                  (s) => s.questionId === q.id
                ).length;
                return (
                  <li key={q.id}>
                    <button
                      type="button"
                      className={`mock-q-item ${selected ? 'selected' : ''}`}
                      onClick={() => handleSelectQuestion(q)}
                    >
                      <div className="mock-q-meta">
                        <PillTag tone="info">{q.category}</PillTag>
                        <PillTag
                          tone={
                            q.difficulty === 'Hard'
                              ? 'danger'
                              : q.difficulty === 'Medium'
                                ? 'warning'
                                : 'success'
                          }
                        >
                          {q.difficulty}
                        </PillTag>
                      </div>
                      <p className="mock-q-text">{q.prompt}</p>
                      {practicedCount > 0 && (
                        <span className="mock-q-done">
                          <BookmarkCheck size={13} /> Practiced {practicedCount}x
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Active Practice Stage */}
        <section className="card mock-stage-panel">
          <div className="mock-stage-top">
            <div className="mock-q-meta">
              <PillTag tone="accent">{activeQuestion.category}</PillTag>
              <PillTag tone="neutral">{activeQuestion.difficulty}</PillTag>
            </div>

            <div className="mock-timer-box">
              <span className="mock-timer-readout">{formatTimer(elapsedSeconds)}</span>
              <Button
                variant="outline"
                size="sm"
                icon={timerRunning ? Pause : Play}
                onClick={() => setTimerRunning((r) => !r)}
              >
                {timerRunning ? 'Pause' : 'Start Timer'}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                icon={RotateCcw}
                onClick={() => {
                  setTimerRunning(false);
                  setElapsedSeconds(0);
                }}
              >
                Reset
              </Button>
            </div>
          </div>

          <h2 className="mock-active-prompt">{activeQuestion.prompt}</h2>

          <div>
            <Button
              variant="outline"
              size="sm"
              icon={Lightbulb}
              onClick={() => setShowKeyPoints((prev) => !prev)}
            >
              {showKeyPoints ? 'Hide Key Talking Points' : 'Show Key Talking Points'}
            </Button>

            {showKeyPoints && (
              <ul className="mock-keypoints-box">
                {activeQuestion.keyPoints.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
            )}
          </div>

          <form className="mock-answer-form" onSubmit={handleSaveAttempt}>
            <FormField
              label="Your Answer Outline / Notes"
              htmlFor="mock-answer-pad"
              hint="Draft STAR points, complexity analysis, or architecture notes while speaking aloud."
            >
              <TextAreaInput
                id="mock-answer-pad"
                value={answerNotes}
                onChange={(e) => setAnswerNotes(e.target.value)}
                placeholder="Write your structured answer here..."
                rows={5}
              />
            </FormField>

            <div className="mock-submit-row">
              <div className="mock-confidence-wrap">
                <FormField label="Self-Rating" htmlFor="mock-confidence">
                  <SelectInput
                    id="mock-confidence"
                    value={confidence}
                    onChange={(e) => setConfidence(e.target.value)}
                    options={['Confident', 'Needs Review']}
                  />
                </FormField>
              </div>

              <Button type="submit" icon={CheckCircle2}>
                Save Practice Attempt
              </Button>
            </div>
          </form>
        </section>
      </div>

      {/* Saved Practice Log */}
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              Practice History ({mockSessions.length})
            </h2>
            <p className="card-subtitle">Review your recorded mock interview notes</p>
          </div>
        </div>

        {mockSessions.length === 0 ? (
          <EmptyState
            compact
            icon={Mic}
            title="No saved practice sessions yet"
            description="Complete a timed answer above and click Save Practice Attempt to build your prep log."
          />
        ) : (
          <div className="mock-history-list">
            {mockSessions.map((sess) => (
              <article key={sess.id} className="mock-history-item">
                <div className="mock-history-top">
                  <div className="mock-q-meta">
                    <PillTag tone="info">{sess.category}</PillTag>
                    <PillTag
                      tone={sess.confidence === 'Confident' ? 'success' : 'warning'}
                    >
                      {sess.confidence}
                    </PillTag>
                    <span className="text-xs text-muted">
                      {formatTimer(sess.durationSeconds)} &middot;{' '}
                      {formatDate(sess.practicedAt)}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="card-icon-btn card-icon-btn-danger"
                    onClick={() => {
                      deleteMockSession(sess.id);
                      showToast('Removed practice log entry.', 'info');
                    }}
                    aria-label="Delete practice log"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <h3 className="mock-history-prompt">{sess.prompt}</h3>
                <p className="mock-history-notes">{sess.answerNotes}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

