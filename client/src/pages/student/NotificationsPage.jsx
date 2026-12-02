import React from 'react';
import { Bell, CheckCheck, Mail, Clock } from 'lucide-react';
import Button from '../../components/Button';
import EmptyState from '../../components/EmptyState';
import NotificationItem from '../../components/NotificationItem';
import { useStudentData } from '../../hooks/useStudentData';
import { useToast } from '../../hooks/useToast';
import './NotificationsPage.css';

export default function NotificationsPage() {
  const {
    notifications,
    unreadCount,
    markNotificationAsRead,
    markAllNotificationsAsRead,
  } = useStudentData();
  const { showToast } = useToast();

  const unreadList = notifications.filter((n) => !n.read);
  const readList = notifications.filter((n) => n.read);

  const handleMarkOne = (id) => {
    markNotificationAsRead(id);
    showToast('Notification marked as read.', 'success');
  };

  const handleMarkAll = () => {
    markAllNotificationsAsRead();
    showToast('All unread notifications marked as read.', 'success');
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="page-header-text">
          <h1>Notification Centre</h1>
          <p>
            Stay ahead of application deadlines and scheduled recruitment rounds.
          </p>
        </div>

        <div className="page-header-actions">
          {unreadCount > 0 && (
            <Button icon={CheckCheck} onClick={handleMarkAll}>
              Mark All as Read ({unreadCount})
            </Button>
          )}
        </div>
      </div>

      {/* Reminder Schedule Policy Card */}
      <section className="card schedule-policy-card">
        <div className="schedule-policy-grid">
          <div className="schedule-policy-block">
            <div className="policy-icon-wrap">
              <Bell size={18} />
            </div>
            <div>
              <h3>In-App Notification Cadence</h3>
              <p>
                Triggered automatically <strong>5 days before</strong>,{' '}
                <strong>3 days before</strong>, <strong>1 day before</strong>, and{' '}
                <strong>on the event day</strong>.
              </p>
            </div>
          </div>

          <div className="schedule-policy-block">
            <div className="policy-icon-wrap">
              <Mail size={18} />
            </div>
            <div>
              <h3>Email Reminder Cadence</h3>
              <p>
                Digest alerts dispatched <strong>5 days before</strong> and{' '}
                <strong>1 day before</strong> key interviews and deadlines.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Unread Section */}
      <section className="notif-section">
        <div className="notif-section-header">
          <h2>Unread Notifications ({unreadList.length})</h2>
        </div>

        {unreadList.length === 0 ? (
          <EmptyState
            compact
            icon={CheckCheck}
            title="You are all caught up"
            description="No unread notifications right now. Upcoming deadline reminders will appear here."
          />
        ) : (
          <div className="notif-list">
            {unreadList.map((notif) => (
              <NotificationItem
                key={notif.id}
                notification={notif}
                onMarkRead={handleMarkOne}
              />
            ))}
          </div>
        )}
      </section>

      {/* Notification History (Read) */}
      <section className="notif-section">
        <div className="notif-section-header">
          <div className="notif-history-heading">
            <Clock size={17} color="#81776F" aria-hidden="true" />
            <h2>Notification History ({readList.length})</h2>
          </div>
          <span className="text-xs text-muted">
            Historical alerts are retained for audit and reference
          </span>
        </div>

        {readList.length === 0 ? (
          <EmptyState
            compact
            icon={Bell}
            title="No read notification history yet"
            description="Notifications you mark as read move into this permanent history list."
          />
        ) : (
          <div className="notif-list">
            {readList.map((notif) => (
              <NotificationItem
                key={notif.id}
                notification={notif}
                onMarkRead={handleMarkOne}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

