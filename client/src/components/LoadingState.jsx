import React from 'react';
import './LoadingState.css';

export default function LoadingState({ message = 'Loading workspace...' }) {
  return (
    <div className="loading-state" role="status" aria-live="polite">
      <div className="loading-spinner" aria-hidden="true" />
      <p className="loading-text">{message}</p>
    </div>
  );
}

