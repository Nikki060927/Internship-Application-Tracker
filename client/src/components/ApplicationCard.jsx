import React from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Calendar,
  MapPin,
  Wallet,
  ExternalLink,
  Pencil,
  Trash2,
  ArrowRight,
  Paperclip,
} from 'lucide-react';
import { StatusBadge, PriorityBadge } from './Badge';
import { formatDate, formatRelativeDays, normalizeUrl } from '../utils/formatters';
import './ApplicationCard.css';

export default function ApplicationCard({
  application,
  onEdit,
  onDelete,
  onStatusChange,
  statusOptions = [],
}) {
  const nextStage = (application.timeline || []).find(
    (s) => s.status === 'Scheduled' || s.status === 'Pending'
  );

  return (
    <article className="app-card">
      <div className="app-card-top">
        <div className="app-card-company-row">
          <div className="app-card-avatar" aria-hidden="true">
            {application.companyName.slice(0, 2).toUpperCase()}
          </div>
          <div className="app-card-heading">
            <Link
              to={`/student/applications/${application.id}`}
              className="app-card-company-link"
            >
              <h3>{application.role}</h3>
            </Link>
            <div className="app-card-company-meta">
              <Building2 size={14} aria-hidden="true" />
              <span>{application.companyName}</span>
              {application.website && (
                <a
                  href={normalizeUrl(application.website)}
                  target="_blank"
                  rel="noreferrer"
                  className="app-card-ext"
                  aria-label={`Visit ${application.companyName} website`}
                >
                  <ExternalLink size={13} />
                </a>
              )}
            </div>
          </div>
        </div>

        <PriorityBadge priority={application.priority} compact />
      </div>

      <div className="app-card-badges">
        <StatusBadge status={application.status} />
        <span className="app-meta-chip">
          <MapPin size={13} aria-hidden="true" />
          <span>{application.workMode}</span>
        </span>
        <span className="app-meta-chip">
          <Wallet size={13} aria-hidden="true" />
          <span>
            {application.stipendType === 'Paid'
              ? application.stipendAmount || 'Paid'
              : 'Unpaid'}
          </span>
        </span>
      </div>

      <div className="app-card-details">
        <div className="app-detail-row">
          <Calendar size={14} aria-hidden="true" />
          <span>Applied {formatDate(application.applicationDate)}</span>
        </div>
        {application.deadlineDate && (
          <div className="app-detail-row">
            <span className="app-deadline-label">
              Deadline: {formatDate(application.deadlineDate)} (
              {formatRelativeDays(application.deadlineDate)})
            </span>
          </div>
        )}
        {nextStage && (
          <div className="app-next-stage">
            Next round: <strong>{nextStage.title}</strong> ({formatDate(nextStage.date)})
          </div>
        )}
        {application.jdAttachment && (
          <div className="app-attachment-tag">
            <Paperclip size={13} aria-hidden="true" />
            <span className="truncate">{application.jdAttachment.name}</span>
          </div>
        )}
      </div>

      <div className="app-card-footer">
        {onStatusChange && statusOptions.length > 0 && (
          <select
            className="app-card-status-select"
            value={application.status}
            onChange={(e) => onStatusChange(application.id, e.target.value)}
            aria-label={`Change status for ${application.companyName}`}
          >
            {statusOptions.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        )}

        <div className="app-card-actions">
          <button
            type="button"
            className="card-icon-btn"
            onClick={() => onEdit(application)}
            aria-label={`Edit ${application.companyName} application`}
            title="Edit application"
          >
            <Pencil size={15} />
          </button>
          <button
            type="button"
            className="card-icon-btn card-icon-btn-danger"
            onClick={() => onDelete(application)}
            aria-label={`Delete ${application.companyName} application`}
            title="Delete application"
          >
            <Trash2 size={15} />
          </button>
          <Link
            to={`/student/applications/${application.id}`}
            className="app-card-view-link"
          >
            <span>Details</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </article>
  );
}

