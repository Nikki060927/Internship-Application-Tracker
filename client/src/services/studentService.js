import api from './api';

export const APPLICATION_STATUSES = [
  'Applied',
  'In Progress',
  'Assessment',
  'Interview Scheduled',
  'Yet to Hear',
  'Selected',
  'Rejected',
];

export const PRIORITIES = ['High', 'Medium', 'Low'];
export const WORK_MODES = ['Remote', 'On-site', 'Hybrid'];
export const DOCUMENT_CATEGORIES = [
  'Certificate',
  'Cover Letter',
  'Academic Document',
  'ID Proof',
  'Other',
];

export const studentService = {
  // ---- Applications ----
  async getApplications() {
    const { data } = await api.get('/applications');
    return data;
  },

  async createApplication(payload) {
    const { data } = await api.post('/applications', payload);
    return data;
  },

  async updateApplication(appId, updates) {
    const { data } = await api.patch(`/applications/${appId}`, updates);
    return data;
  },

  async deleteApplication(appId) {
    await api.delete(`/applications/${appId}`);
  },

  // ---- Timeline Stages ----
  async addTimelineStage(appId, stage) {
    const { data } = await api.post(`/applications/${appId}/timeline`, stage);
    return data;
  },

  async updateTimelineStage(appId, stageId, updates) {
    const { data } = await api.patch(
      `/applications/${appId}/timeline/${stageId}`,
      updates
    );
    return data;
  },

  async deleteTimelineStage(appId, stageId) {
    const { data } = await api.delete(
      `/applications/${appId}/timeline/${stageId}`
    );
    return data;
  },

  // ---- Document Vault ----
  async getDocuments() {
    const { data } = await api.get('/documents');
    return data;
  },

  async uploadDocument(payload) {
    const { data } = await api.post('/documents', payload);
    return data;
  },

  async renameDocument(docId, newTitle) {
    const { data } = await api.patch(`/documents/${docId}`, { title: newTitle });
    return data;
  },

  async deleteDocument(docId) {
    await api.delete(`/documents/${docId}`);
  },

  // ---- Personal Reminders ----
  async getReminders() {
    const { data } = await api.get('/reminders');
    return data;
  },

  async createReminder(payload) {
    const { data } = await api.post('/reminders', payload);
    return data;
  },

  async updateReminder(remId, updates) {
    const { data } = await api.patch(`/reminders/${remId}`, updates);
    return data;
  },

  async deleteReminder(remId) {
    await api.delete(`/reminders/${remId}`);
  },

  // ---- Notifications ----
  async getNotifications() {
    const { data } = await api.get('/notifications');
    return data;
  },

  async markNotificationAsRead(notifId) {
    const { data } = await api.patch(`/notifications/${notifId}/read`);
    return data;
  },

  async markAllNotificationsAsRead() {
    await api.post('/notifications/mark-all-read');
  },

  // ---- Mock Interviews ----
  async getMockSessions() {
    const { data } = await api.get('/mock-interviews');
    return data;
  },

  async saveMockSession(payload) {
    const { data } = await api.post('/mock-interviews', payload);
    return data;
  },

  async deleteMockSession(sessionId) {
    await api.delete(`/mock-interviews/${sessionId}`);
  },
};
