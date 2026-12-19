import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

export const ACCESS_COOKIE_NAME = 'itm_acts_access';
export const REFRESH_COOKIE_NAME = 'itm_acts_refresh';

export async function verifyToken(req, res, next) {
  try {
    const token = req.cookies?.[ACCESS_COOKIE_NAME];
    if (!token) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({ message: 'Server authentication configuration error' });
    }

    const decoded = jwt.verify(token, secret);
    const user = await User.findById(decoded.userId).select('-password');

    if (!user) {
      return res.status(401).json({ message: 'Invalid authentication session' });
    }

    if (user.status !== 'active') {
      return res.status(403).json({ message: 'Account is inactive or suspended' });
    }

    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired authentication token' });
  }
}

export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
}

export function requireFaculty(req, res, next) {
  if (!req.user || req.user.role !== 'faculty') {
    return res.status(403).json({ message: 'Faculty access required' });
  }
  next();
}
