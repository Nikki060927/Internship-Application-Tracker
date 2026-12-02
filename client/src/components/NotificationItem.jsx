import React from 'react';
import { Link } from 'react-router-dom';
import { Bell, Mail, Check, Calendar, ArrowRight } from 'lucide-react';
import Button from './Button';
import { PillTag } from './Badge';
import { formatDate } from '../utils/formatters';
import './NotificationItem.css';

export default function NotificationItem({ notification, onMarkRead }) {
  const isUnread = !notification.read;
  const hasEmail = notification.channel?.includes('Email');

  return (
    <article className={`notif-item ${isUnread ? 'notif-item-unread' : ''}`}>
      <div className="notif-item-icon" aria-hidden="true">
        {hasEmail ? <Mail size={18} /> : <Bell size={18} />}
      </div>

      <div className="notif-item-body">
        <div className="notif-item-top">
          <div className="notif-tags-group">
            <PillTag tone={isUnread ? 'accent' : 'neutral'}>
              {notification.scheduleTag}
            </PillTag>
            <PillTag tone={hasEmail ? 'info' : 'neutral'}>
              {notification.channel}
            </PillTag>
          </div>
          <span className="notif-timestamp">
            <Calendar size={13} aria-hidden="true" />
            <span>Event: {formatDate(notification.eventDate)}</span>
          </span>
        </div>

        <h3 className="notif-item-title">{notification.title}</h3>
        <p className="notif-item-msg">{notification.message}</p>

        <div className="notif-item-footer">
          {notification.relatedAppId ? (
            <Link
              to={`/student/applications/${notification.relatedAppId}`}
              className="notif-app-link"
            >
              <span>View Application</span>
              <ArrowRight size={13} />
            </Link>
          ) : (
            <span className="text-xs text-muted">Workspace update</span>
          )}

          {isUnread && (
            <Button
              variant="outline"
              size="sm"
              icon={Check}
              onClick={() => onMarkRead(notification.id)}
            >
              Mark as read
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}

