import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import {
  ACCESS_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
} from '../middleware/authMiddleware.js';
import { logAudit } from '../utils/auditLogger.js';
import {
  validateLoginInput,
  validateChangePasswordInput,
} from '../validators/authValidator.js';

const ACCESS_TTL_MS = 15 * 60 * 1000; // 15 minutes
const REFRESH_TTL_MS = 2 * 24 * 60 * 60 * 1000; // 2 days

function getCookieOptions(maxAge) {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge,
    path: '/',
  };
}

function toSafeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    mobile: user.mobile,
    status: user.status,
    mustChangePassword: Boolean(user.mustChangePassword),
    profilePhoto: user.profilePhoto || '',
  };
}

function signAccessToken(user) {
  return jwt.sign(
    { userId: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '15m' }
  );
}

function signRefreshToken(user) {
  const refreshSecret = process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET;
  return jwt.sign(
    { userId: user._id, type: 'refresh' },
    refreshSecret,
    { expiresIn: '2d' }
  );
}

export async function login(req, res) {
  try {
    const { isValid, errors, data } = validateLoginInput(req.body);
    if (!isValid) {
      return res.status(400).json({ message: 'Validation failed', errors });
    }

    const user = await User.findOne({ email: data.email }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (user.status !== 'active') {
      await logAudit({
        actorId: user._id,
        actorRole: user.role,
        action: 'AUTH_LOGIN_BLOCKED_INACTIVE',
        entityType: 'User',
        entityId: user._id,
        reason: `Account status is ${user.status}`,
      });
      return res.status(403).json({ message: 'Account is inactive or suspended' });
    }

    const isMatch = await bcrypt.compare(data.password, user.password);
    if (!isMatch) {
      await logAudit({
        actorId: user._id,
        actorRole: user.role,
        action: 'AUTH_LOGIN_FAILED',
        entityType: 'User',
        entityId: user._id,
      });
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ message: 'Server authentication configuration error' });
    }

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);

    res.cookie(ACCESS_COOKIE_NAME, accessToken, getCookieOptions(ACCESS_TTL_MS));
    res.cookie(REFRESH_COOKIE_NAME, refreshToken, getCookieOptions(REFRESH_TTL_MS));

    await logAudit({
      actorId: user._id,
      actorRole: user.role,
      action: 'AUTH_LOGIN_SUCCESS',
      entityType: 'User',
      entityId: user._id,
    });

    return res.status(200).json({
      message: 'Login successful',
      user: toSafeUser(user),
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: 'Unable to complete login' });
  }
}

export async function refresh(req, res) {
  try {
    const token = req.cookies?.[REFRESH_COOKIE_NAME];
    if (!token) {
      return res.status(401).json({ message: 'Refresh token missing' });
    }

    const refreshSecret = process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET;
    if (!refreshSecret) {
      return res.status(500).json({ message: 'Server authentication configuration error' });
    }

    const decoded = jwt.verify(token, refreshSecret);
    if (decoded.type !== 'refresh') {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }

    const user = await User.findById(decoded.userId).select('-password');
    if (!user || user.status !== 'active') {
      return res.status(401).json({ message: 'Session is no longer active' });
    }

    const newAccessToken = signAccessToken(user);
    res.cookie(ACCESS_COOKIE_NAME, newAccessToken, getCookieOptions(ACCESS_TTL_MS));

    return res.status(200).json({
      message: 'Access token refreshed',
      user: toSafeUser(user),
    });
  } catch {
    return res.status(401).json({ message: 'Invalid or expired refresh token' });
  }
}

export async function logout(req, res) {
  try {
    if (req.user) {
      await logAudit({
        actorId: req.user._id,
        actorRole: req.user.role,
        action: 'AUTH_LOGOUT',
        entityType: 'User',
        entityId: req.user._id,
      });
    }

    const isProd = process.env.NODE_ENV === 'production';
    const clearOpts = {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? 'none' : 'lax',
      path: '/',
    };

    res.clearCookie(ACCESS_COOKIE_NAME, clearOpts);
    res.clearCookie(REFRESH_COOKIE_NAME, clearOpts);

    return res.status(200).json({ message: 'Logged out successfully' });
  } catch (error) {
    console.error('Logout error:', error);
    return res.status(500).json({ message: 'Unable to complete logout' });
  }
}

export async function me(req, res) {
  return res.status(200).json({ user: toSafeUser(req.user) });
}

export async function changePassword(req, res) {
  try {
    const { isValid, errors, data } = validateChangePasswordInput(req.body);
    if (!isValid) {
      return res.status(400).json({ message: 'Validation failed', errors });
    }

    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const isMatch = await bcrypt.compare(data.currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(data.newPassword, salt);
    user.mustChangePassword = false;
    await user.save();

    await logAudit({
      actorId: user._id,
      actorRole: user.role,
      action: 'AUTH_PASSWORD_CHANGED',
      entityType: 'User',
      entityId: user._id,
    });

    return res.status(200).json({
      message: 'Password updated successfully',
      user: toSafeUser(user),
    });
  } catch (error) {
    console.error('Change password error:', error);
    return res.status(500).json({ message: 'Unable to update password' });
  }
}

export async function uploadProfilePhoto(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please select an image file' });
    }

    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const base64 = req.file.buffer.toString('base64');
    user.profilePhoto = `data:${req.file.mimetype};base64,${base64}`;
    await user.save();

    return res.status(200).json({
      message: 'Profile photo updated',
      user: toSafeUser(user),
    });
  } catch (error) {
    console.error('uploadProfilePhoto error:', error);
    return res.status(500).json({ message: 'Failed to upload profile photo' });
  }
}
