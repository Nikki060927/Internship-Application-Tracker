import React from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { StudentDataProvider } from './context/StudentDataContext';
import { useAuth } from './hooks/useAuth';

import StudentLayout from './layouts/StudentLayout';

import StudentLoginPage from './pages/auth/StudentLoginPage';
import StudentRegisterPage from './pages/auth/StudentRegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';

import StudentDashboardPage from './pages/student/StudentDashboardPage';
import PuzzlesPage from './pages/student/PuzzlesPage';
import ApplicationsPage from './pages/student/ApplicationsPage';
import ApplicationDetailsPage from './pages/student/ApplicationDetailsPage';
import MockInterviewsPage from './pages/student/MockInterviewsPage';
import CalendarPage from './pages/student/CalendarPage';
import DocumentVaultPage from './pages/student/DocumentVaultPage';
import NotificationsPage from './pages/student/NotificationsPage';
import StudentProfilePage from './pages/student/StudentProfilePage';

function StudentGuard({ children }) {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated || user?.role !== 'student') {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function PublicAuthRedirect({ children }) {
  const { user, isAuthenticated } = useAuth();
  if (isAuthenticated && user?.role === 'student') {
    return <Navigate to="/student/dashboard" replace />;
  }
  return children;
}

function HomeRedirect() {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated || user?.role !== 'student') {
    return <Navigate to="/login" replace />;
  }
  return <Navigate to="/student/dashboard" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <StudentDataProvider>
            <Routes>
              <Route path="/" element={<HomeRedirect />} />

              {/* Student Authentication Routes */}
              <Route
                path="/login"
                element={
                  <PublicAuthRedirect>
                    <StudentLoginPage />
                  </PublicAuthRedirect>
                }
              />
              <Route
                path="/register"
                element={
                  <PublicAuthRedirect>
                    <StudentRegisterPage />
                  </PublicAuthRedirect>
                }
              />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />

              {/* Student Workspace */}
              <Route
                path="/student"
                element={
                  <StudentGuard>
                    <StudentLayout />
                  </StudentGuard>
                }
              >
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<StudentDashboardPage />} />
                <Route path="puzzles" element={<PuzzlesPage />} />
                <Route path="applications" element={<ApplicationsPage />} />
                <Route
                  path="applications/:id"
                  element={<ApplicationDetailsPage />}
                />
                <Route path="mock-interviews" element={<MockInterviewsPage />} />
                <Route path="calendar" element={<CalendarPage />} />
                <Route path="documents" element={<DocumentVaultPage />} />
                <Route path="notifications" element={<NotificationsPage />} />
                <Route path="profile" element={<StudentProfilePage />} />
              </Route>

              <Route path="*" element={<HomeRedirect />} />
            </Routes>
          </StudentDataProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
