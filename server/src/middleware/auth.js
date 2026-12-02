import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

export function signToken(user) {
  return jwt.sign(
    { id: user.id || user._id.toString(), role: user.role },
    process.env.JWT_SECRET || 'interntrack_local_dev_secret_2026',
    { expiresIn: '7d' }
  );
}

export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7)
      : null;

    if (!token) {
      return res.status(401).json({ message: 'Authentication token required.' });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'interntrack_local_dev_secret_2026'
    );

    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: 'User account not found.' });
    }
    if (user.status === 'Inactive') {
      return res
        .status(403)
        .json({ message: 'Account is deactivated. Contact administrator.' });
    }

    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired session token.' });
  }
}

export function requireRole(expectedRole) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== expectedRole) {
      return res.status(403).json({
        message: `Access restricted to ${expectedRole} accounts.`,
      });
    }
    next();
  };
}

