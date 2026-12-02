import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Flag,
  Send,
  XCircle,
  CalendarClock,
  Sparkles,
} from 'lucide-react';
import './Badge.css';

const STATUS_MAP = {
  Applied: { tone: 'info', icon: Send },
  'In Progress': { tone: 'warning', icon: Clock },
  Assessment: { tone: 'warning', icon: Clock },
  'Interview Scheduled': { tone: 'accent', icon: CalendarClock },
  'Yet to Hear': { tone: 'neutral', icon: Clock },
  Selected: { tone: 'success', icon: CheckCircle2 },
  Offer: { tone: 'success', icon: Sparkles },
  Rejected: { tone: 'danger', icon: XCircle },
  Withdrawn: { tone: 'neutral', icon: AlertCircle },
};

const PRIORITY_MAP = {
  High: { tone: 'danger', label: 'High Priority' },
  Medium: { tone: 'warning', label: 'Medium Priority' },
  Low: { tone: 'neutral', label: 'Low Priority' },
};

const ACCOUNT_STATUS_MAP = {
  Active: { tone: 'success' },
  Inactive: { tone: 'danger' },
};

const EVENT_TYPE_MAP = {
  interview: { tone: 'accent', label: 'Interview' },
  assessment: { tone: 'warning', label: 'Assessment' },
  deadline: { tone: 'danger', label: 'Deadline' },
  round: { tone: 'info', label: 'Recruitment Round' },
  reminder: { tone: 'neutral', label: 'Personal Reminder' },
};

export function StatusBadge({ status }) {
  const config = STATUS_MAP[status] || { tone: 'neutral', icon: Clock };
  const Icon = config.icon;
  return (
    <span className={`badge badge-${config.tone}`}>
      <Icon size={13} strokeWidth={2.2} aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}

export function PriorityBadge({ priority, compact = false }) {
  const config = PRIORITY_MAP[priority] || { tone: 'neutral', label: priority };
  return (
    <span className={`badge badge-${config.tone}`}>
      <Flag size={12} strokeWidth={2.2} aria-hidden="true" />
      <span>{compact ? priority : config.label}</span>
    </span>
  );
}

export function AccountStatusBadge({ status }) {
  const config = ACCOUNT_STATUS_MAP[status] || { tone: 'neutral' };
  return (
    <span className={`badge badge-${config.tone}`}>
      <span className="badge-dot" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}

export function EventTypeBadge({ type }) {
  const config = EVENT_TYPE_MAP[type] || { tone: 'neutral', label: type };
  return (
    <span className={`badge badge-${config.tone}`}>
      <span className="badge-dot" aria-hidden="true" />
      <span>{config.label}</span>
    </span>
  );
}

export function PillTag({ children, tone = 'neutral' }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

