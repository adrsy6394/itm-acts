import fs from 'fs/promises';
import ExcelJS from 'exceljs';
import {
  Student,
  District,
  Area,
  School,
  User,
  Assignment,
  CallLog,
  ImportBatch,
} from '../models/index.js';
import { logAudit, AUDIT_LOG_FILE } from '../utils/auditLogger.js';

function maskMobile(mobile = '') {
  const s = String(mobile);
  if (s.length <= 4) return '****';
  return `${'*'.repeat(s.length - 4)}${s.slice(-4)}`;
}

function buildStudentFilter(query = {}) {
  const filter = {};
  if (query.session) filter.session = query.session;
  if (query.district) filter.district = query.district;
  if (query.area) filter.area = query.area;
  if (query.schoolName) filter.schoolName = query.schoolName;
  if (query.class) filter.class = query.class;
  if (query.course) filter.course = query.course;
  return filter;
}

export async function getDashboardReport(req, res) {
  try {
    const studentFilter = buildStudentFilter(req.query);
    const hasStudentFilter = Object.keys(studentFilter).length > 0;

    let studentIds = null;
    let totalStudentsPromise;
    if (hasStudentFilter) {
      const matchingStudents = await Student.find(studentFilter).select('_id').lean();
      studentIds = matchingStudents.map((s) => s._id);
      totalStudentsPromise = Promise.resolve(studentIds.length);
    } else {
      totalStudentsPromise = Student.countDocuments();
    }

    const assignFilter = {
      status: { $nin: ['reassigned', 'cancelled'] },
    };
    if (studentIds) assignFilter.studentId = { $in: studentIds };
    if (req.query.facultyId) assignFilter.facultyId = req.query.facultyId;
    if (req.query.assignmentStatus) assignFilter.status = req.query.assignmentStatus;

    const callFilter = {};
    if (studentIds) callFilter.studentId = { $in: studentIds };
    if (req.query.facultyId) callFilter.facultyId = req.query.facultyId;
    if (req.query.callStatus) callFilter.callStatus = req.query.callStatus;
    if (req.query.fromDate || req.query.toDate) {
      callFilter.createdAt = {};
      if (req.query.fromDate) callFilter.createdAt.$gte = new Date(req.query.fromDate);
      if (req.query.toDate) callFilter.createdAt.$lte = new Date(req.query.toDate);
    }

    const [
      totalStudents,
      totalDistricts,
      totalAreas,
      totalSchools,
      totalActiveFaculty,
      assignStats,
      callStats,
      recentImports,
      recentCalls,
      districtDist,
      callProgress,
    ] = await Promise.all([
      totalStudentsPromise,
      District.countDocuments({ status: 'active' }),
      Area.countDocuments({ status: 'active' }),
      School.countDocuments({ status: 'active' }),
      User.countDocuments({ role: 'faculty', status: 'active' }),
      Assignment.aggregate([
        { $match: assignFilter },
        {
          $group: {
            _id: null,
            totalAssigned: { $sum: 1 },
            pendingCalls: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
            inProgressCalls: { $sum: { $cond: [{ $eq: ['$status', 'in_progress'] }, 1, 0] } },
            attemptedCalls: {
              $sum: {
                $cond: [
                  { $in: ['$status', ['result_submitted', 'follow_up_pending', 'retry_required', 'completed']] },
                  1,
                  0,
                ],
              },
            },
            followUpCount: {
              $sum: {
                $cond: [{ $in: ['$status', ['follow_up_pending', 'retry_required']] }, 1, 0],
              },
            },
          },
        },
      ]),
      CallLog.aggregate([
        { $match: callFilter },
        {
          $group: {
            _id: null,
            interestedCount: { $sum: { $cond: [{ $eq: ['$callStatus', 'interested'] }, 1, 0] } },
            notInterestedCount: { $sum: { $cond: [{ $eq: ['$callStatus', 'not_interested'] }, 1, 0] } },
            unsuccessfulCount: {
              $sum: {
                $cond: [
                  { $in: ['$callStatus', ['no_answer', 'busy', 'switched_off', 'network_issue']] },
                  1,
                  0,
                ],
              },
            },
          },
        },
      ]),
      ImportBatch.find()
        .populate('uploadedBy', 'name')
        .sort({ uploadedAt: -1 })
        .limit(5)
        .lean(),
      CallLog.find(callFilter)
        .populate('studentId', 'studentName mobile district area')
        .populate('facultyId', 'name')
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
      Student.aggregate([
        { $match: studentFilter },
        { $group: { _id: '$district', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      CallLog.aggregate([
        { $match: callFilter },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            calls: { $sum: 1 },
            interested: { $sum: { $cond: [{ $eq: ['$callStatus', 'interested'] }, 1, 0] } },
          },
        },
        { $sort: { _id: 1 } },
        { $limit: 30 },
      ]),
    ]);

    const aStats = assignStats[0] || {};
    const cStats = callStats[0] || {};

    const maskedRecentCalls = recentCalls.map((c) => ({
      ...c,
      studentId: c.studentId
        ? { ...c.studentId, mobile: maskMobile(c.studentId.mobile) }
        : null,
    }));

    return res.status(200).json({
      summary: {
        totalStudents,
        totalDistricts,
        totalAreas,
        totalSchools,
        totalActiveFaculty,
        totalAssigned: aStats.totalAssigned || 0,
        pendingCalls: aStats.pendingCalls || 0,
        inProgressCalls: aStats.inProgressCalls || 0,
        attemptedCalls: aStats.attemptedCalls || 0,
        interestedCount: cStats.interestedCount || 0,
        notInterestedCount: cStats.notInterestedCount || 0,
        followUpCount: aStats.followUpCount || 0,
        unsuccessfulCount: cStats.unsuccessfulCount || 0,
      },
      charts: {
        districtDistribution: districtDist.map((d) => ({ district: d._id, count: d.count })),
        callingProgress: callProgress.map((p) => ({
          date: p._id,
          calls: p.calls,
          interested: p.interested,
        })),
      },
      recentActivity: {
        imports: recentImports,
        calls: maskedRecentCalls,
      },
    });
  } catch (error) {
    console.error('getDashboardReport error:', error);
    return res.status(500).json({ message: 'Failed to load dashboard analytics' });
  }
}

export async function getFacultyReport(_req, res) {
  try {
    const facultyList = await User.find({ role: 'faculty' })
      .select('name email status')
      .lean();

    const [assignAgg, callAgg] = await Promise.all([
      Assignment.aggregate([
        { $match: { status: { $nin: ['reassigned', 'cancelled'] } } },
        {
          $group: {
            _id: '$facultyId',
            assigned: { $sum: 1 },
            pending: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
            completed: {
              $sum: { $cond: [{ $in: ['$status', ['result_submitted', 'completed']] }, 1, 0] },
            },
            followUpRequired: {
              $sum: { $cond: [{ $in: ['$status', ['follow_up_pending', 'retry_required']] }, 1, 0] },
            },
          },
        },
      ]),
      CallLog.aggregate([
        {
          $group: {
            _id: '$facultyId',
            attemptedCalls: { $sum: 1 },
            interestedEnquiries: {
              $sum: { $cond: [{ $eq: ['$callStatus', 'interested'] }, 1, 0] },
            },
            notInterested: {
              $sum: { $cond: [{ $eq: ['$callStatus', 'not_interested'] }, 1, 0] },
            },
            lastActivity: { $max: '$createdAt' },
          },
        },
      ]),
    ]);

    const assignMap = new Map(assignAgg.map((a) => [String(a._id), a]));
    const callMap = new Map(callAgg.map((c) => [String(c._id), c]));

    const report = facultyList.map((f) => {
      const a = assignMap.get(String(f._id)) || {};
      const c = callMap.get(String(f._id)) || {};
      const assigned = a.assigned || 0;
      const completed = a.completed || 0;
      return {
        facultyId: f._id,
        facultyName: f.name,
        email: f.email,
        status: f.status,
        assignedRecords: assigned,
        attemptedRecords: c.attemptedCalls || 0,
        pendingRecords: a.pending || 0,
        interestedEnquiries: c.interestedEnquiries || 0,
        notInterested: c.notInterested || 0,
        followUpRequired: a.followUpRequired || 0,
        confirmedAdmissions: 0, // Separate from enquiry interest per FR-ADM-101
        lastActivity: c.lastActivity || null,
        completionPercentage: assigned > 0 ? Math.round((completed / assigned) * 100) : 0,
      };
    });

    return res.status(200).json({ facultyReport: report });
  } catch (error) {
    console.error('getFacultyReport error:', error);
    return res.status(500).json({ message: 'Failed to load faculty report' });
  }
}

export async function getMonitoringList(req, res) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 25));
    const skip = (page - 1) * limit;

    const studentFilter = buildStudentFilter(req.query);
    const hasStudentFilter = Object.keys(studentFilter).length > 0;

    const assignFilter = {
      status: { $nin: ['reassigned', 'cancelled'] },
    };
    if (hasStudentFilter) {
      const matchingStudents = await Student.find(studentFilter).select('_id').lean();
      assignFilter.studentId = { $in: matchingStudents.map((s) => s._id) };
    }
    if (req.query.facultyId) assignFilter.facultyId = req.query.facultyId;
    if (req.query.status) assignFilter.status = req.query.status;

    const [assignments, total] = await Promise.all([
      Assignment.find(assignFilter)
        .populate('studentId', 'srNo studentName schoolName area district class course mobile contact2')
        .populate('facultyId', 'name email')
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Assignment.countDocuments(assignFilter),
    ]);

    const assignIds = assignments.map((a) => a._id);
    const latestLogs = await CallLog.aggregate([
      { $match: { assignmentId: { $in: assignIds } } },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: '$assignmentId',
          attemptCount: { $sum: 1 },
          lastCallStatus: { $first: '$callStatus' },
          lastRemarks: { $first: '$remarks' },
          lastAttemptAt: { $first: '$createdAt' },
          followUpDate: { $first: '$followUpDate' },
        },
      },
    ]);
    const logMap = new Map(latestLogs.map((l) => [String(l._id), l]));

    const records = assignments.map((a) => ({
      ...a,
      latestCall: logMap.get(String(a._id)) || null,
    }));

    return res.status(200).json({
      records,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('getMonitoringList error:', error);
    return res.status(500).json({ message: 'Failed to load calling monitoring data' });
  }
}

export async function exportReport(req, res) {
  try {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Faculty Report');

    sheet.addRow([
      'Faculty Name',
      'Email',
      'Status',
      'Assigned',
      'Attempted',
      'Pending',
      'Interested Enquiries',
      'Not Interested',
      'Follow-up Required',
      'Completion %',
    ]);
    sheet.getRow(1).font = { bold: true };

    const facultyList = await User.find({ role: 'faculty' }).select('name email status').lean();
    for (const f of facultyList) {
      const [assigned, pending, completed, followUp, interested, notInterested, attempted] =
        await Promise.all([
          Assignment.countDocuments({ facultyId: f._id, status: { $nin: ['reassigned', 'cancelled'] } }),
          Assignment.countDocuments({ facultyId: f._id, status: 'pending' }),
          Assignment.countDocuments({ facultyId: f._id, status: { $in: ['result_submitted', 'completed'] } }),
          Assignment.countDocuments({ facultyId: f._id, status: { $in: ['follow_up_pending', 'retry_required'] } }),
          CallLog.countDocuments({ facultyId: f._id, callStatus: 'interested' }),
          CallLog.countDocuments({ facultyId: f._id, callStatus: 'not_interested' }),
          CallLog.countDocuments({ facultyId: f._id }),
        ]);

      sheet.addRow([
        f.name,
        f.email,
        f.status,
        assigned,
        attempted,
        pending,
        interested,
        notInterested,
        followUp,
        assigned > 0 ? Math.round((completed / assigned) * 100) : 0,
      ]);
    }

    await logAudit({
      actorId: req.user._id,
      actorRole: req.user.role,
      action: 'REPORT_EXPORTED',
      entityType: 'Report',
      afterValue: { reportType: 'faculty_report' },
    });

    const buffer = await workbook.xlsx.writeBuffer();
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader('Content-Disposition', 'attachment; filename="itm_faculty_report.xlsx"');
    return res.send(Buffer.from(buffer));
  } catch (error) {
    console.error('exportReport error:', error);
    return res.status(500).json({ message: 'Failed to export report' });
  }
}

export async function listAuditLogs(req, res) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 25));
    const skip = (page - 1) * limit;

    let raw = '';
    try {
      raw = await fs.readFile(AUDIT_LOG_FILE, 'utf8');
    } catch (err) {
      if (err.code === 'ENOENT') {
        return res.status(200).json({
          logs: [],
          pagination: { page, limit, total: 0, totalPages: 1 },
        });
      }
      throw err;
    }

    let entries = raw
      .split('\n')
      .filter((line) => line.trim())
      .map((line) => {
        try {
          return JSON.parse(line);
        } catch {
          return null;
        }
      })
      .filter(Boolean)
      .reverse();

    if (req.query.action) {
      entries = entries.filter((e) => e.action === req.query.action);
    }
    if (req.query.entityType) {
      entries = entries.filter((e) => e.entityType === req.query.entityType);
    }
    if (req.query.actorId) {
      entries = entries.filter((e) => String(e.actorId) === String(req.query.actorId));
    }

    const total = entries.length;
    const logs = entries.slice(skip, skip + limit);

    return res.status(200).json({
      logs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    console.error('listAuditLogs error:', error);
    return res.status(500).json({ message: 'Failed to load audit logs' });
  }
}
