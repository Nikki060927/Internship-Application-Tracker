import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { studentService } from '../services/studentService';
import { useAuthContext } from './AuthContext';

const StudentDataContext = createContext(null);

export function StudentDataProvider({ children }) {
  const { user } = useAuthContext();
  const studentId = user?.role === 'student' ? user.id : null;

  const [applications, setApplications] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [mockSessions, setMockSessions] = useState([]);
  const [loading, setLoading] = useState(false);

  const refreshData = useCallback(async () => {
    if (!studentId) {
      setApplications([]);
      setDocuments([]);
      setReminders([]);
      setNotifications([]);
      setMockSessions([]);
      return;
    }
    setLoading(true);
    try {
      const [apps, docs, rems, notifs, mocks] = await Promise.all([
        studentService.getApplications(),
        studentService.getDocuments(),
        studentService.getReminders(),
        studentService.getNotifications(),
        studentService.getMockSessions(),
      ]);
      setApplications(apps);
      setDocuments(docs);
      setReminders(rems);
      setNotifications(notifs);
      setMockSessions(mocks);
    } finally {
      setLoading(false);
    }
  }, [studentId]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Applications
  const createApplication = useCallback(async (payload) => {
    const created = await studentService.createApplication(payload);
    setApplications((prev) => [created, ...prev]);
    return created;
  }, []);

  const updateApplication = useCallback(async (appId, updates) => {
    const updated = await studentService.updateApplication(appId, updates);
    setApplications((prev) => prev.map((a) => (a.id === appId ? updated : a)));
    return updated;
  }, []);

  const deleteApplication = useCallback(async (appId) => {
    await studentService.deleteApplication(appId);
    setApplications((prev) => prev.filter((a) => a.id !== appId));
  }, []);

  // Timeline stages
  const addTimelineStage = useCallback(async (appId, stage) => {
    const updated = await studentService.addTimelineStage(appId, stage);
    setApplications((prev) => prev.map((a) => (a.id === appId ? updated : a)));
    return updated;
  }, []);

  const updateTimelineStage = useCallback(async (appId, stageId, updates) => {
    const updated = await studentService.updateTimelineStage(
      appId,
      stageId,
      updates
    );
    setApplications((prev) => prev.map((a) => (a.id === appId ? updated : a)));
    return updated;
  }, []);

  const deleteTimelineStage = useCallback(async (appId, stageId) => {
    const updated = await studentService.deleteTimelineStage(appId, stageId);
    setApplications((prev) => prev.map((a) => (a.id === appId ? updated : a)));
    return updated;
  }, []);

  // Documents
  const uploadDocument = useCallback(async (payload) => {
    const created = await studentService.uploadDocument(payload);
    setDocuments((prev) => [created, ...prev]);
    return created;
  }, []);

  const renameDocument = useCallback(async (docId, newTitle) => {
    const updated = await studentService.renameDocument(docId, newTitle);
    setDocuments((prev) => prev.map((d) => (d.id === docId ? updated : d)));
    return updated;
  }, []);

  const deleteDocument = useCallback(async (docId) => {
    await studentService.deleteDocument(docId);
    setDocuments((prev) => prev.filter((d) => d.id !== docId));
  }, []);

  // Personal Reminders
  const createReminder = useCallback(async (payload) => {
    const created = await studentService.createReminder(payload);
    setReminders((prev) => [created, ...prev]);
    return created;
  }, []);

  const updateReminder = useCallback(async (remId, updates) => {
    const updated = await studentService.updateReminder(remId, updates);
    setReminders((prev) => prev.map((r) => (r.id === remId ? updated : r)));
    return updated;
  }, []);

  const deleteReminder = useCallback(async (remId) => {
    await studentService.deleteReminder(remId);
    setReminders((prev) => prev.filter((r) => r.id !== remId));
  }, []);

  // Notifications
  const markNotificationAsRead = useCallback(async (notifId) => {
    const updated = await studentService.markNotificationAsRead(notifId);
    setNotifications((prev) =>
      prev.map((n) => (n.id === notifId ? updated : n))
    );
  }, []);

  const markAllNotificationsAsRead = useCallback(async () => {
    await studentService.markAllNotificationsAsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  // Mock Interviews
  const saveMockSession = useCallback(async (payload) => {
    const created = await studentService.saveMockSession(payload);
    setMockSessions((prev) => [created, ...prev]);
    return created;
  }, []);

  const deleteMockSession = useCallback(async (sessionId) => {
    await studentService.deleteMockSession(sessionId);
    setMockSessions((prev) => prev.filter((s) => s.id !== sessionId));
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <StudentDataContext.Provider
      value={{
        loading,
        applications,
        documents,
        reminders,
        notifications,
        mockSessions,
        unreadCount,
        refreshData,
        createApplication,
        updateApplication,
        deleteApplication,
        addTimelineStage,
        updateTimelineStage,
        deleteTimelineStage,
        uploadDocument,
        renameDocument,
        deleteDocument,
        createReminder,
        updateReminder,
        deleteReminder,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        saveMockSession,
        deleteMockSession,
      }}
    >
      {children}
    </StudentDataContext.Provider>
  );
}

export function useStudentDataContext() {
  const ctx = useContext(StudentDataContext);
  if (!ctx) {
    throw new Error('useStudentDataContext must be used inside StudentDataProvider');
  }
  return ctx;
}
