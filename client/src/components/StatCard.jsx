import React from 'react';
import './StatCard.css';

export default function StatCard({
  label,
  value,
  subtext,
  icon: Icon,
  tone = 'coffee',
  onClick,
}) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      className={`stat-card ${onClick ? 'stat-card-interactive' : ''}`}
      onClick={onClick}
    >
      <div className="stat-card-top">
        <span className="stat-card-label">{label}</span>
        {Icon && (
          <div className={`stat-card-icon stat-icon-${tone}`}>
            <Icon size={19} strokeWidth={2} aria-hidden="true" />
          </div>
        )}
      </div>
      <div className="stat-card-value">{value}</div>
      {subtext && <div className="stat-card-subtext">{subtext}</div>}
    </Tag>
  );
}

