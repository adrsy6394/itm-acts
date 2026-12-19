import bcrypt from 'bcryptjs';
import { User, Assignment } from '../models/index.js';
import { logAudit } from '../utils/auditLogger.js';

export async function createFaculty(req, res) {
  try {
    const { name, email, mobile, temporaryPassword, assignedDistricts, assignedAreas } = req.body || {};

    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const cleanMobile = typeof mobile === 'string' ? mobile.trim() : '';

    if (!cleanName || !cleanEmail || !temporaryPassword || temporaryPassword.length < 8) {
      return res.status(400).json({
        message: 'Name, valid email, and temporaryPassword (min 8 chars) are required',
      });
    }

    const existing = await User.findOne({ email: cleanEmail });
    if (existing) {
      return res.status(409).json({ message: 'A user with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(temporaryPassword, 10);

    const faculty = await User.create({
      name: cleanName,
      email: cleanEmail,
      password: hashedPassword,
      role: 'faculty',
      mobile: cleanMobile,
      status: 'active',
      assignedDistricts: Array.isArray(assignedDistricts) ? assignedDistricts : [],
      assignedAreas: Array.isArray(assignedAreas) ? assignedAreas : [],
      mustChangePassword: true,
      createdBy: req.user._id,
    });

    await logAudit({
      actorId: req.user._id,
      actorRole: req.user.role,
      action: 'FACULTY_CREATED',
      entityType: 'User',
      entityId: faculty._id,
      afterValue: {
        name: faculty.name,
        email: faculty.email,
        mobile: faculty.mobile,
        status: faculty.status,
      },
    });

    const safeFaculty = faculty.toObject();
    delete safeFaculty.password;

    return res.status(201).json({ faculty: safeFaculty });
  } catch (error) {
    console.error('createFaculty error:', error);
    return res.status(500).json({ message: 'Failed to create faculty account' });
  }
}

export async function listFaculty(req, res) {
  try {
    const filter = { role: 'faculty' };
    if (req.query.status && ['active', 'inactive', 'suspended'].includes(req.query.status)) {
      filter.status = req.query.status;
    }
    if (req.query.search) {
      const q = req.query.search.trim();
      filter.$or = [
        { name: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
        { mobile: { $regex: q, $options: 'i' } },
      ];
    }

    const facultyList = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .lean();

    const facultyIds = facultyList.map((f) => f._id);
    const workloadAgg = await Assignment.aggregate([
      { $match: { facultyId: { $in: facultyIds }, status: { $nin: ['reassigned', 'cancelled'] } } },
      {
        $group: {
          _id: '$facultyId',
          assigned: { $sum: 1 },
          pending: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
          inProgress: { $sum: { $cond: [{ $eq: ['$status', 'in_progress'] }, 1, 0] } },
          attempted: {
            $sum: {
              $cond: [
                {
                  $in: [
                    '$status',
                    ['result_submitted', 'follow_up_pending', 'retry_required', 'completed'],
                  ],
                },
                1,
                0,
              ],
            },
          },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
        },
      },
    ]);

    const workloadMap = new Map(workloadAgg.map((w) => [String(w._id), w]));

    const enriched = facultyList.map((f) => {
      const w = workloadMap.get(String(f._id)) || {
        assigned: 0,
        pending: 0,
        inProgress: 0,
        attempted: 0,
        completed: 0,
      };
      return {
        ...f,
        workload: {
          assigned: w.assigned,
          pending: w.pending,
          inProgress: w.inProgress,
          attempted: w.attempted,
          completed: w.completed,
        },
      };
    });

    return res.status(200).json({ faculty: enriched });
  } catch (error) {
    console.error('listFaculty error:', error);
    return res.status(500).json({ message: 'Failed to load faculty list' });
  }
}

export async function updateFaculty(req, res) {
  try {
    const faculty = await User.findOne({ _id: req.params.id, role: 'faculty' });
    if (!faculty) {
      return res.status(404).json({ message: 'Faculty account not found' });
    }

    const beforeValue = {
      name: faculty.name,
      email: faculty.email,
      mobile: faculty.mobile,
      status: faculty.status,
      assignedDistricts: faculty.assignedDistricts,
      assignedAreas: faculty.assignedAreas,
    };

    const { name, email, mobile, status, assignedDistricts, assignedAreas, resetPassword } = req.body || {};

    if (typeof name === 'string' && name.trim()) faculty.name = name.trim();
    if (typeof mobile === 'string') faculty.mobile = mobile.trim();

    if (typeof email === 'string' && email.trim()) {
      const nextEmail = email.trim().toLowerCase();
      const dup = await User.findOne({ email: nextEmail, _id: { $ne: faculty._id } });
      if (dup) {
        return res.status(409).json({ message: 'Another user with this email already exists' });
      }
      faculty.email = nextEmail;
    }

    if (Array.isArray(assignedDistricts)) faculty.assignedDistricts = assignedDistricts;
    if (Array.isArray(assignedAreas)) faculty.assignedAreas = assignedAreas;

    if (status && ['active', 'inactive', 'suspended'].includes(status)) {
      faculty.status = status;
    }

    let passwordResetPerformed = false;
    if (typeof resetPassword === 'string' && resetPassword.length >= 8) {
      faculty.password = await bcrypt.hash(resetPassword, 10);
      faculty.mustChangePassword = true;
      passwordResetPerformed = true;
    }

    await faculty.save();

    await logAudit({
      actorId: req.user._id,
      actorRole: req.user.role,
      action: passwordResetPerformed ? 'FACULTY_PASSWORD_RESET' : 'FACULTY_UPDATED',
      entityType: 'User',
      entityId: faculty._id,
      beforeValue,
      afterValue: {
        name: faculty.name,
        email: faculty.email,
        mobile: faculty.mobile,
        status: faculty.status,
        assignedDistricts: faculty.assignedDistricts,
        assignedAreas: faculty.assignedAreas,
      },
    });

    const safeFaculty = faculty.toObject();
    delete safeFaculty.password;

    return res.status(200).json({ faculty: safeFaculty });
  } catch (error) {
    console.error('updateFaculty error:', error);
    return res.status(500).json({ message: 'Failed to update faculty account' });
  }
}
