import express from 'express';
import { Application } from '../models/Application.js';
import { DocumentItem } from '../models/Document.js';
import { Reminder } from '../models/Reminder.js';
import { Notification } from '../models/Notification.js';
import { MockSession } from '../models/MockSession.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

// All student routes strictly enforce student role & scope queries to req.user._id
router.use(requireAuth, requireRole('student'));

// ---- Applications ----
router.get('/applications', async (req, res) => {
  const items = await Application.find({ studentId: req.user._id }).sort({
    applicationDate: -1,
  });
  res.json(items.map((doc) => doc.toJSON()));
});

router.post('/applications', async (req, res) => {
  const body = req.body;
  const app = await Application.create({
    studentId: req.user._id,
    companyName: body.companyName.trim(),
    role: body.role.trim(),
    website: body.website?.trim() || '',
    applicationLink: body.applicationLink?.trim() || '',
    applicationDate: body.applicationDate,
    deadlineDate: body.deadlineDate || '',
    workMode: body.workMode || 'Remote',
    stipendType: body.stipendType || 'Paid',
    stipendAmount:
      body.stipendType === 'Paid' ? body.stipendAmount?.trim() || '' : '',
    status: body.status || 'Applied',
    priority: body.priority || 'Medium',
    notes: body.notes?.trim() || '',
    jdAttachment: body.jdAttachment || null,
    timeline: [
      {
        title: 'Application submitted',
        date: body.applicationDate,
        type: 'round',
        status: 'Completed',
        notes: 'Initial internship application recorded.',
      },
    ],
  });
  res.status(201).json(app.toJSON());
});

router.patch('/applications/:id', async (req, res) => {
  const app = await Application.findOne({
    _id: req.params.id,
    studentId: req.user._id,
  });
  if (!app) return res.status(404).json({ message: 'Application not found.' });

  const fields = [
    'companyName',
    'role',
    'website',
    'applicationLink',
    'applicationDate',
    'deadlineDate',
    'workMode',
    'stipendType',
    'stipendAmount',
    'status',
    'priority',
    'notes',
    'jdAttachment',
  ];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) app[f] = req.body[f];
  });
  if (app.stipendType === 'Unpaid') app.stipendAmount = '';
  await app.save();
  res.json(app.toJSON());
});

router.delete('/applications/:id', async (req, res) => {
  await Application.deleteOne({ _id: req.params.id, studentId: req.user._id });
  res.json({ ok: true });
});

// ---- Timeline Stages ----
router.post('/applications/:id/timeline', async (req, res) => {
  const app = await Application.findOne({
    _id: req.params.id,
    studentId: req.user._id,
  });
  if (!app) return res.status(404).json({ message: 'Application not found.' });

  app.timeline.push({
    title: req.body.title.trim(),
    date: req.body.date,
    type: req.body.type || 'round',
    status: req.body.status || 'Scheduled',
    notes: req.body.notes?.trim() || '',
  });
  app.timeline.sort((a, b) => a.date.localeCompare(b.date));
  await app.save();
  res.json(app.toJSON());
});

router.patch('/applications/:id/timeline/:stageId', async (req, res) => {
  const app = await Application.findOne({
    _id: req.params.id,
    studentId: req.user._id,
  });
  if (!app) return res.status(404).json({ message: 'Application not found.' });

  const stage = app.timeline.id(req.params.stageId);
  if (!stage) return res.status(404).json({ message: 'Stage not found.' });

  ['title', 'date', 'type', 'status', 'notes'].forEach((f) => {
    if (req.body[f] !== undefined) stage[f] = req.body[f];
  });
  app.timeline.sort((a, b) => a.date.localeCompare(b.date));
  await app.save();
  res.json(app.toJSON());
});

router.delete('/applications/:id/timeline/:stageId', async (req, res) => {
  const app = await Application.findOne({
    _id: req.params.id,
    studentId: req.user._id,
  });
  if (!app) return res.status(404).json({ message: 'Application not found.' });

  app.timeline.pull({ _id: req.params.stageId });
  await app.save();
  res.json(app.toJSON());
});

// ---- Document Vault ----
router.get('/documents', async (req, res) => {
  const docs = await DocumentItem.find({ studentId: req.user._id }).sort({
    uploadedAt: -1,
  });
  res.json(docs.map((d) => d.toJSON()));
});

router.post('/documents', async (req, res) => {
  const isResume = req.body.category === 'Resume';
  const existingResumes = isResume
    ? await DocumentItem.countDocuments({
        studentId: req.user._id,
        category: 'Resume',
      })
    : 0;
  const today = new Date().toISOString().slice(0, 10);

  const doc = await DocumentItem.create({
    studentId: req.user._id,
    category: req.body.category,
    versionLabel: isResume
      ? req.body.versionLabel?.trim() || `Resume V${existingResumes + 1}`
      : '',
    title: req.body.title.trim(),
    fileName: req.body.fileName,
    fileType: req.body.fileType || 'PDF',
    size: req.body.size || 102400,
    uploadedAt: today,
    description: req.body.description?.trim() || '',
    previewContent:
      req.body.previewContent ||
      `Document Title: ${req.body.title.trim()}\nFile Name: ${req.body.fileName}\nUploaded: ${today}`,
    fileDataUrl: req.body.fileDataUrl || '',
  });
  res.status(201).json(doc.toJSON());
});

router.patch('/documents/:id', async (req, res) => {
  const doc = await DocumentItem.findOneAndUpdate(
    { _id: req.params.id, studentId: req.user._id },
    { title: req.body.title.trim() },
    { new: true }
  );
  if (!doc) return res.status(404).json({ message: 'Document not found.' });
  res.json(doc.toJSON());
});

router.delete('/documents/:id', async (req, res) => {
  await DocumentItem.deleteOne({ _id: req.params.id, studentId: req.user._id });
  res.json({ ok: true });
});

// ---- Personal Reminders ----
router.get('/reminders', async (req, res) => {
  const items = await Reminder.find({ studentId: req.user._id }).sort({
    date: 1,
  });
  res.json(items.map((r) => r.toJSON()));
});

router.post('/reminders', async (req, res) => {
  const rem = await Reminder.create({
    studentId: req.user._id,
    title: req.body.title.trim(),
    date: req.body.date,
    time: req.body.time || '09:00',
    notes: req.body.notes?.trim() || '',
  });
  res.status(201).json(rem.toJSON());
});

router.patch('/reminders/:id', async (req, res) => {
  const rem = await Reminder.findOneAndUpdate(
    { _id: req.params.id, studentId: req.user._id },
    req.body,
    { new: true }
  );
  if (!rem) return res.status(404).json({ message: 'Reminder not found.' });
  res.json(rem.toJSON());
});

router.delete('/reminders/:id', async (req, res) => {
  await Reminder.deleteOne({ _id: req.params.id, studentId: req.user._id });
  res.json({ ok: true });
});

// ---- Notifications (Read/Unread only - No delete route) ----
router.get('/notifications', async (req, res) => {
  const items = await Notification.find({ studentId: req.user._id }).sort({
    createdAt: -1,
  });
  res.json(items.map((n) => n.toJSON()));
});

router.patch('/notifications/:id/read', async (req, res) => {
  const notif = await Notification.findOneAndUpdate(
    { _id: req.params.id, studentId: req.user._id },
    { read: true },
    { new: true }
  );
  if (!notif) return res.status(404).json({ message: 'Notification not found.' });
  res.json(notif.toJSON());
});

router.post('/notifications/mark-all-read', async (req, res) => {
  await Notification.updateMany(
    { studentId: req.user._id, read: false },
    { read: true }
  );
  res.json({ ok: true });
});

// ---- Mock Interview Practice Sessions ----
router.get('/mock-interviews', async (req, res) => {
  const items = await MockSession.find({ studentId: req.user._id }).sort({
    practicedAt: -1,
  });
  res.json(items.map((s) => s.toJSON()));
});

router.post('/mock-interviews', async (req, res) => {
  const sess = await MockSession.create({
    studentId: req.user._id,
    questionId: req.body.questionId,
    category: req.body.category,
    difficulty: req.body.difficulty,
    prompt: req.body.prompt,
    answerNotes: req.body.answerNotes?.trim() || '',
    durationSeconds: req.body.durationSeconds || 0,
    confidence: req.body.confidence || 'Confident',
    practicedAt: new Date().toISOString(),
  });
  res.status(201).json(sess.toJSON());
});

router.delete('/mock-interviews/:id', async (req, res) => {
  await MockSession.deleteOne({ _id: req.params.id, studentId: req.user._id });
  res.json({ ok: true });
});

export default router;

