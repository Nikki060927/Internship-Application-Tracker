import express from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { Notification } from '../models/Notification.js';
import { requireAuth, signToken } from '../middleware/auth.js';

const router = express.Router();

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

router.post('/login', async (req, res) => {
  try {
    const { identifier, email, password, expectedRole } = req.body;
    const loginKey = String(identifier ?? email ?? '')
      .trim()
      .toLowerCase();

    if (!loginKey || !password) {
      return res
        .status(400)
        .json({ message: 'Username/email and password are required.' });
    }

    const user = await User.findOne({
      role: expectedRole,
      $or: [{ email: loginKey }, { username: loginKey }],
    });

    if (!user) {
      return res.status(401).json({
        message:
          expectedRole === 'admin'
            ? 'Invalid administrator username or email.'
            : 'Invalid student username or email.',
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res
        .status(401)
        .json({ message: 'Incorrect password. Please verify and try again.' });
    }

    if (user.status === 'Inactive') {
      return res.status(403).json({
        message:
          'Your account is currently deactivated. Please contact your administrator.',
      });
    }

    user.lastLoginAt = todayISO();
    await user.save();

    const token = signToken(user);
    return res.json({ user: user.toJSON(), token });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone, university, major, graduationYear } =
      req.body;
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const username = normalizedEmail.split('@')[0];

    if (!normalizedEmail || !password || !university || !major) {
      return res.status(400).json({ message: 'Missing required fields.' });
    }

    const exists = await User.findOne({
      $or: [{ email: normalizedEmail }, { username }],
    });
    if (exists) {
      return res
        .status(409)
        .json({ message: 'An account with this email or username already exists.' });
    }

    const studentCount = await User.countDocuments({ role: 'student' });
    const passwordHash = await bcrypt.hash(password, 10);
    const today = todayISO();

    const user = await User.create({
      role: 'student',
      username,
      name: name?.trim() || `Student ${String(studentCount + 1).padStart(2, '0')}`,
      email: normalizedEmail,
      passwordHash,
      phone: phone?.trim() || '',
      university: university.trim(),
      major: major.trim(),
      graduationYear: graduationYear || '2027',
      status: 'Active',
      createdAt: today,
      lastLoginAt: today,
    });

    await Notification.create({
      studentId: user._id,
      title: 'Welcome to InternTrack',
      message:
        'Your private internship workspace is ready in MongoDB. Add your first application to track deadlines and rounds.',
      channel: 'In-App',
      scheduleTag: 'Welcome',
      eventDate: today,
      createdAt: new Date().toISOString(),
      read: false,
      relatedAppId: null,
    });

    const token = signToken(user);
    return res.status(201).json({ user: user.toJSON(), token });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.get('/me', requireAuth, (req, res) => {
  return res.json({ user: req.user.toJSON() });
});

router.patch('/profile', requireAuth, async (req, res) => {
  try {
    const allowedFields = [
      'name',
      'phone',
      'university',
      'major',
      'graduationYear',
      'gpa',
      'location',
      'bio',
      'department',
      'title',
    ];
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        req.user[field] = req.body[field];
      }
    });
    await req.user.save();
    return res.json({ user: req.user.toJSON() });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.post('/change-password', requireAuth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const isMatch = await bcrypt.compare(currentPassword, req.user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect.' });
    }
    req.user.passwordHash = await bcrypt.hash(newPassword, 10);
    await req.user.save();
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.post('/forgot-password', async (req, res) => {
  try {
    const key = String(req.body.identifier || req.body.email || '')
      .trim()
      .toLowerCase();
    const found = await User.findOne({
      $or: [{ email: key }, { username: key }],
    });
    if (!found) {
      return res.status(404).json({
        message: 'No registered account found for that username or email.',
      });
    }
    return res.json({ email: found.email, sentAt: new Date().toISOString() });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

export default router;

