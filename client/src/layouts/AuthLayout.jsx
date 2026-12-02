import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LogIn, UserPlus, Quote } from 'lucide-react';
import InternTrackLogo from '../components/InternTrackLogo';
import './AuthLayout.css';

function GeminiSparkle({ size = 20, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M14 2C14.7 8.4 19.6 13.3 26 14C19.6 14.7 14.7 19.6 14 26C13.3 19.6 8.4 14.7 2 14C8.4 13.3 13.3 8.4 14 2Z"
        fill="#4F46E5"
      />
    </svg>
  );
}

export default function AuthLayout({
  children,
  badge = 'Student Workspace',
  quote = 'Success is the sum of small efforts, repeated day in and day out.',
  author = 'Robert Collier',
}) {
  const location = useLocation();
  const isRegister = location.pathname === '/register';

  return (
    <div className="gemini-auth-shell">
      <header className="gemini-auth-topbar">
        <Link to="/login" className="gemini-brand">
          <InternTrackLogo size={42} />
          <div className="gemini-brand-text">
            <span className="gemini-brand-name">InternTrack</span>
            <span className="gemini-brand-sub">
              Personalised application tracker and guide
            </span>
          </div>
        </Link>

        <nav className="gemini-portal-switch" aria-label="Authentication navigation">
          <Link
            to="/login"
            className={`gemini-portal-pill ${!isRegister ? 'active' : ''}`}
          >
            <LogIn size={15} aria-hidden="true" />
            <span>Sign In</span>
          </Link>
          <Link
            to="/register"
            className={`gemini-portal-pill ${isRegister ? 'active' : ''}`}
          >
            <UserPlus size={15} aria-hidden="true" />
            <span>Register</span>
          </Link>
        </nav>
      </header>

      <main className="gemini-auth-stage">
        <div className="gemini-auth-grid">
          {/* Left: Brand Title + Tagline + Quote */}
          <section className="gemini-visual-col" aria-label="InternTrack introduction">
            <div className="auth-brand-intro">
              <div className="gemini-eyebrow">
                <GeminiSparkle size={16} />
                <span>{badge}</span>
              </div>

              <h1 className="auth-main-brand-title">InternTrack</h1>
              <p className="auth-main-brand-tagline">
                Personalised application tracker and guide
              </p>
            </div>

            <div className="auth-quote-block">
              <div className="auth-quote-icon" aria-hidden="true">
                <Quote size={22} />
              </div>
              <blockquote className="gemini-hero-title auth-quote-text">
                &ldquo;{quote}&rdquo;
              </blockquote>
              <cite className="auth-quote-author">&mdash; {author}</cite>
            </div>

            <div className="gemini-viz-card">
              <div className="gemini-prompt-chip">
                <GeminiSparkle size={15} />
                <span>Keep climbing &mdash; every step brings a wider view.</span>
              </div>
            </div>
          </section>

          {/* Right: Aligned 2-D Sign-In Surface */}
          <section className="gemini-auth-card">{children}</section>
        </div>
      </main>
    </div>
  );
}
