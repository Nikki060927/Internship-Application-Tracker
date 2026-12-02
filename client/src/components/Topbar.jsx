import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  User as UserIcon,
  CheckCheck,
} from 'lucide-react';
import InternTrackLogo from './InternTrackLogo';
import './Topbar.css';

export default function Topbar({
  pageTitle,
  user,
  onOpenMobileMenu,
  showNotifications = false,
  unreadCount = 0,
  recentNotifications = [],
  onMarkAllRead,
  profilePath,
  notificationsPath,
  onLogout,
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const roleBadge = 'Student';
  const avatarLabel = 'ST';

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="topbar-menu-btn"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        <Link to="/student/dashboard" className="topbar-brand">
          <InternTrackLogo size={36} />
          <span className="topbar-brand-name">InternTrack</span>
          <span className="topbar-brand-role">{roleBadge}</span>
        </Link>

        <span className="topbar-divider" aria-hidden="true" />

        <div className="topbar-title-group">
          <span className="topbar-title">{pageTitle}</span>
        </div>
      </div>

      <div className="topbar-right">
        {showNotifications && (
          <div className="topbar-dropdown-wrap" ref={notifRef}>
            <button
              type="button"
              className="topbar-icon-btn"
              onClick={() => {
                setNotifOpen((prev) => !prev);
                setProfileOpen(false);
              }}
              aria-label={`Notifications (${unreadCount} unread)`}
              aria-expanded={notifOpen}
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="topbar-notif-badge">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="topbar-popover topbar-notif-popover">
                <div className="popover-header">
                  <span className="popover-title">Notifications</span>
                  {unreadCount > 0 && onMarkAllRead && (
                    <button
                      type="button"
                      className="popover-action-link"
                      onClick={onMarkAllRead}
                    >
                      <CheckCheck size={14} />
                      <span>Mark all read</span>
                    </button>
                  )}
                </div>

                <div className="popover-list">
                  {recentNotifications.length === 0 ? (
                    <div className="popover-empty">
                      All caught up. No unread notifications.
                    </div>
                  ) : (
                    recentNotifications.slice(0, 4).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className={`popover-notif-item ${!item.read ? 'unread' : ''}`}
                        onClick={() => {
                          setNotifOpen(false);
                          navigate(notificationsPath);
                        }}
                      >
                        <div className="popover-notif-top">
                          <span className="popover-notif-tag">{item.scheduleTag}</span>
                          {!item.read && <span className="popover-unread-dot" />}
                        </div>
                        <div className="popover-notif-title">{item.title}</div>
                        <div className="popover-notif-msg">{item.message}</div>
                      </button>
                    ))
                  )}
                </div>

                <Link
                  to={notificationsPath}
                  className="popover-footer-link"
                  onClick={() => setNotifOpen(false)}
                >
                  Open Notification Centre
                </Link>
              </div>
            )}
          </div>
        )}

        <div className="topbar-dropdown-wrap" ref={profileRef}>
          <button
            type="button"
            className="topbar-profile-btn"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            aria-expanded={profileOpen}
          >
            <span className="topbar-avatar">{avatarLabel}</span>
            <span className="topbar-profile-meta">
              <span className="topbar-profile-name">
                {user?.name || roleBadge}
              </span>
              <span className="topbar-profile-role">
                {user?.username || user?.email}
              </span>
            </span>
            <ChevronDown size={15} className="topbar-chevron" />
          </button>

          {profileOpen && (
            <div className="topbar-popover topbar-profile-popover">
              <div className="popover-profile-header">
                <strong>{user?.name || roleBadge}</strong>
                <span>{user?.email}</span>
              </div>
              <Link
                to={profilePath}
                className="popover-menu-item"
                onClick={() => setProfileOpen(false)}
              >
                <UserIcon size={16} />
                <span>Profile &amp; Settings</span>
              </Link>
              <button
                type="button"
                className="popover-menu-item popover-menu-danger"
                onClick={() => {
                  setProfileOpen(false);
                  onLogout();
                }}
              >
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
