import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Pencil, Trash2, ArrowUpRight } from 'lucide-react';
import { EventTypeBadge } from './Badge';
import './CalendarEventItem.css';

export default function CalendarEventItem({
  event,
  onEditReminder,
  onDeleteReminder,
}) {
  return (
    <div className={`cal-event-card cal-event-type-${event.type}`}>
      <div className="cal-event-top">
        <EventTypeBadge type={event.type} />
        {event.time && (
          <span className="cal-event-time">
            <Clock size={12} aria-hidden="true" />
            <span>{event.time}</span>
          </span>
        )}
      </div>

      <h4 className="cal-event-title">{event.title}</h4>
      {event.subtitle && <p className="cal-event-sub">{event.subtitle}</p>}
      {event.notes && <p className="cal-event-notes">{event.notes}</p>}

      <div className="cal-event-footer">
        {event.appId ? (
          <Link
            to={`/student/applications/${event.appId}`}
            className="cal-event-link"
          >
            <span>Open Application</span>
            <ArrowUpRight size={14} />
          </Link>
        ) : (
          <div className="cal-reminder-actions">
            {onEditReminder && (
              <button
                type="button"
                className="cal-action-btn"
                onClick={() => onEditReminder(event.rawReminder)}
              >
                <Pencil size={13} />
                <span>Edit</span>
              </button>
            )}
            {onDeleteReminder && (
              <button
                type="button"
                className="cal-action-btn cal-action-danger"
                onClick={() => onDeleteReminder(event.rawReminder)}
              >
                <Trash2 size={13} />
                <span>Delete</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

