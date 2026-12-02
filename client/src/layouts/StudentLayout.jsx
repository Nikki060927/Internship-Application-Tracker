import React, { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Briefcase,
  CalendarDays,
  FolderLock,
  Bell,
  UserCog,
  Mic,
  Puzzle,
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import { useAuth } from '../hooks/useAuth';
import { useStudentData } from '../hooks/useStudentData';
import { useToast } from '../hooks/useToast';
import './AppLayout.css';

const PAGE_TITLES = [
  { prefix: '/student/dashboard', title: 'Dashboard' },
  { prefix: '/student/puzzles', title: 'Puzzles Arena' },
  { prefix: '/student/applications/', title: 'Application Details' },
  { prefix: '/student/applications', title: 'Applications' },
  { prefix: '/student/mock-interviews', title: 'Mock Interviews' },
  { prefix: '/student/calendar', title: 'Calendar & Reminders' },
  { prefix: '/student/documents', title: 'Document Vault' },
  { prefix: '/student/notifications', title: 'Notification Centre' },
  { prefix: '/student/profile', title: 'Profile & Settings' },
];

export default function StudentLayout() {
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAllNotificationsAsRead } = useStudentData();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  // Default to collapsed on tablet (768-1023px) so content has generous breathing room
  const [collapsed, setCollapsed] = useState(
    () => typeof window !== 'undefined' && window.innerWidth >= 768 && window.innerWidth < 1024
  );
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768 && window.innerWidth < 1024) {
        setCollapsed(true);
      } else if (window.innerWidth >= 1200) {
        setCollapsed(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const navItems = [
    { to: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/student/puzzles', label: 'Puzzles', icon: Puzzle },
    { to: '/student/applications', label: 'Applications', icon: Briefcase },
    { to: '/student/mock-interviews', label: 'Mock Interviews', icon: Mic },
    { to: '/student/calendar', label: 'Calendar', icon: CalendarDays },
    { to: '/student/documents', label: 'Document Vault', icon: FolderLock },
    {
      to: '/student/notifications',
      label: 'Notifications',
      icon: Bell,
      badge: unreadCount,
    },
    { to: '/student/profile', label: 'Profile & Settings', icon: UserCog },
  ];

  const matchedTitle =
    PAGE_TITLES.find((item) => location.pathname.startsWith(item.prefix))?.title ||
    'Student Workspace';

  const handleLogout = () => {
    logout();
    showToast('Signed out of your student workspace.', 'info');
    navigate('/login');
  };

  return (
    <div className="app-layout">
      <Sidebar
        navItems={navItems}
        brandSubtitle="Student Workspace"
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onLogout={handleLogout}
      />

      <div
        className={`app-main-wrapper ${collapsed ? 'sidebar-is-collapsed' : ''}`}
      >
        <Topbar
          pageTitle={matchedTitle}
          user={user}
          onOpenMobileMenu={() => setMobileOpen(true)}
          showNotifications
          unreadCount={unreadCount}
          recentNotifications={notifications}
          onMarkAllRead={() => {
            markAllNotificationsAsRead();
            showToast('All notifications marked as read.', 'success');
          }}
          profilePath="/student/profile"
          notificationsPath="/student/notifications"
          onLogout={handleLogout}
        />

        <main className="app-main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

