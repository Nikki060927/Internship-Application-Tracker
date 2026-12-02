/**
 * LocalStorage persistence helpers with automatic one-time seeding for InternTrack.
 */
import {
  SEED_USERS,
  SEED_APPLICATIONS,
  SEED_DOCUMENTS,
  SEED_REMINDERS,
  SEED_NOTIFICATIONS,
} from './mockData';

export const STORAGE_KEYS = {
  USERS: 'interntrack_users_v3',
  SESSION: 'interntrack_session_v3',
  TOKEN: 'interntrack_auth_token',
  APPLICATIONS: 'interntrack_applications_v3',
  DOCUMENTS: 'interntrack_documents_v3',
  REMINDERS: 'interntrack_reminders_v3',
  NOTIFICATIONS: 'interntrack_notifications_v3',
  MOCK_INTERVIEWS: 'interntrack_mock_interviews_v3',
};

function readStore(key, seedData) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) {
      localStorage.setItem(key, JSON.stringify(seedData));
      return structuredClone(seedData);
    }
    return JSON.parse(raw);
  } catch {
    return structuredClone(seedData);
  }
}

function writeStore(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

export function getStoredUsers() {
  return readStore(STORAGE_KEYS.USERS, SEED_USERS);
}

export function saveStoredUsers(users) {
  writeStore(STORAGE_KEYS.USERS, users);
}

export function getStoredApplications() {
  return readStore(STORAGE_KEYS.APPLICATIONS, SEED_APPLICATIONS);
}

export function saveStoredApplications(apps) {
  writeStore(STORAGE_KEYS.APPLICATIONS, apps);
}

export function getStoredDocuments() {
  return readStore(STORAGE_KEYS.DOCUMENTS, SEED_DOCUMENTS);
}

export function saveStoredDocuments(docs) {
  writeStore(STORAGE_KEYS.DOCUMENTS, docs);
}

export function getStoredReminders() {
  return readStore(STORAGE_KEYS.REMINDERS, SEED_REMINDERS);
}

export function saveStoredReminders(reminders) {
  writeStore(STORAGE_KEYS.REMINDERS, reminders);
}

export function getStoredNotifications() {
  return readStore(STORAGE_KEYS.NOTIFICATIONS, SEED_NOTIFICATIONS);
}

export function saveStoredNotifications(notifications) {
  writeStore(STORAGE_KEYS.NOTIFICATIONS, notifications);
}

export function getStoredMockSessions() {
  return readStore(STORAGE_KEYS.MOCK_INTERVIEWS, []);
}

export function saveStoredMockSessions(sessions) {
  writeStore(STORAGE_KEYS.MOCK_INTERVIEWS, sessions);
}
