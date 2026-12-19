import { Assignment, CallLog, Student } from '../models/index.js';
import { logAudit } from '../utils/auditLogger.js';
import { emitEvent } from '../utils/socket.js';

export const CALL_RESULT_CATEGORIES = [
  'interested',
  'not_interested',
  'no_answer',
  'busy',
  'switched_off',
  'network_issue',
  'wrong_number',
  'call_back_required',
];

const RETRY_OUTCOMES = new Set([
  'no_answer',
  'busy',
  'switched_off',
  'network_issue',
]);

export async function getMyAssignments(facultyId, query = {}) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 25));
  const skip = (page - 1) * limit;

  const assignFilter = {
    facultyId,
    status: { $nin: ['reassigned', 'cancelled'] },
  };
  if (query.status) {
    assignFilter.status = query.status;
  }

  if (query.school || query.class || query.course) {
    const studentFilter = {};
    if (query.school) studentFilter.schoolName = query.school;
    if (query.class) studentFilter.class = query.class;
    if (query.course) studentFilter.course = query.course;
    const matchingStudents = await Student.find(studentFilter).select('_id').lean();
    assignFilter.studentId = { $in: matchingStudents.map((s) => s._id) };
  }

  const [assignments, total] = await Promise.all([
    Assignment.find(assignFilter)
      .populate('studentId')
      .sort({ status: 1, assignedAt: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Assignment.countDocuments(assignFilter),
  ]);

  return {
    assignments,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getNextStudent(facultyId) {
  // 1. Check if faculty already has an in_progress assignment
  let current = await Assignment.findOne({
    facultyId,
    status: 'in_progress',
  })
    .populate('studentId')
    .lean();

  // 2. Otherwise atomically claim the next eligible pending assignment
  if (!current) {
    current = await Assignment.findOneAndUpdate(
      {
        facultyId,
        status: 'pending',
        isLocked: false,
      },
      {
        $set: {
          status: 'in_progress',
          isLocked: true,
          lockedAt: new Date(),
        },
      },
      {
        new: true,
        sort: { assignedAt: 1 },
      }
    )
      .populate('studentId')
      .lean();
  }

  // 3. If no pending, check retry_required or due follow_up_pending
  if (!current) {
    current = await Assignment.findOneAndUpdate(
      {
        facultyId,
        status: { $in: ['retry_required', 'follow_up_pending'] },
        isLocked: false,
      },
      {
        $set: {
          status: 'in_progress',
          isLocked: true,
          lockedAt: new Date(),
        },
      },
      {
        new: true,
        sort: { updatedAt: 1 },
      }
    )
      .populate('studentId')
      .lean();
  }

  const [totalAssigned, completedCount] = await Promise.all([
    Assignment.countDocuments({
      facultyId,
      status: { $nin: ['reassigned', 'cancelled'] },
    }),
    Assignment.countDocuments({
      facultyId,
      status: { $in: ['result_submitted', 'completed'] },
    }),
  ]);

  if (!current) {
    return {
      assignment: null,
      student: null,
      previousCalls: [],
      progress: {
        completed: completedCount,
        totalAssigned,
      },
    };
  }

  const previousCalls = await CallLog.find({
    studentId: current.studentId?._id,
    facultyId,
  })
    .sort({ createdAt: -1 })
    .lean();

  return {
    assignment: current,
    student: current.studentId,
    previousCalls,
    progress: {
      completed: completedCount,
      totalAssigned,
    },
  };
}

export async function submitCallResult({
  facultyId,
  assignmentId,
  callStatus,
  remarks,
  followUpRequired = false,
  followUpDate = null,
}) {
  if (!assignmentId) {
    const err = new Error('assignmentId is required');
    err.statusCode = 400;
    throw err;
  }

  if (!CALL_RESULT_CATEGORIES.includes(callStatus)) {
    const err = new Error('Invalid calling result category');
    err.statusCode = 400;
    throw err;
  }

  const cleanRemarks = typeof remarks === 'string' ? remarks.trim() : '';
  if (!cleanRemarks) {
    const err = new Error('Remarks are required before submitting');
    err.statusCode = 400;
    throw err;
  }

  // Atomically verify ownership and in_progress state to prevent duplicate submissions
  const assignment = await Assignment.findOne({
    _id: assignmentId,
    facultyId,
    status: 'in_progress',
  });

  if (!assignment) {
    const err = new Error('Assignment not found, not owned by you, or already submitted');
    err.statusCode = 409;
    throw err;
  }

  const previousAttempts = await CallLog.countDocuments({
    studentId: assignment.studentId,
    facultyId,
  });

  const needsFollowUp =
    Boolean(followUpRequired) ||
    callStatus === 'call_back_required';

  const callLog = await CallLog.create({
    studentId: assignment.studentId,
    facultyId,
    assignmentId: assignment._id,
    callStatus,
    remarks: cleanRemarks,
    followUpRequired: needsFollowUp,
    followUpDate: needsFollowUp && followUpDate ? new Date(followUpDate) : null,
    callAttempt: previousAttempts + 1,
  });

  let nextStatus = 'completed';
  if (RETRY_OUTCOMES.has(callStatus)) {
    nextStatus = needsFollowUp ? 'follow_up_pending' : 'retry_required';
  } else if (needsFollowUp) {
    nextStatus = 'follow_up_pending';
  }

  assignment.status = nextStatus;
  assignment.isLocked = false;
  assignment.lockedAt = null;
  if (nextStatus === 'completed') {
    assignment.completedAt = new Date();
  }
  await assignment.save();

  await logAudit({
    actorId: facultyId,
    actorRole: 'faculty',
    action: 'CALL_RESULT_SUBMITTED',
    entityType: 'CallLog',
    entityId: callLog._id,
    afterValue: {
      assignmentId: assignment._id,
      studentId: assignment.studentId,
      callStatus,
      nextAssignmentStatus: nextStatus,
      callAttempt: callLog.callAttempt,
    },
  });

  emitEvent('calling:updated', {
    facultyId: String(facultyId),
    callStatus,
    assignmentId: String(assignment._id),
  });

  return { callLog, assignment };
}

export async function getCallingHistory(facultyId, query = {}) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 25));
  const skip = (page - 1) * limit;

  const filter = { facultyId };
  if (query.callStatus) filter.callStatus = query.callStatus;
  if (query.fromDate || query.toDate) {
    filter.createdAt = {};
    if (query.fromDate) filter.createdAt.$gte = new Date(query.fromDate);
    if (query.toDate) filter.createdAt.$lte = new Date(query.toDate);
  }

  if (query.school || query.class || query.course) {
    const studentFilter = {};
    if (query.school) studentFilter.schoolName = query.school;
    if (query.class) studentFilter.class = query.class;
    if (query.course) studentFilter.course = query.course;
    const matchingStudents = await Student.find(studentFilter).select('_id').lean();
    filter.studentId = { $in: matchingStudents.map((s) => s._id) };
  }

  const [logs, total] = await Promise.all([
    CallLog.find(filter)
      .populate('studentId')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    CallLog.countDocuments(filter),
  ]);

  return {
    logs,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getFacultyFollowUps(facultyId) {
  const assignments = await Assignment.find({
    facultyId,
    status: { $in: ['follow_up_pending', 'retry_required'] },
  })
    .populate('studentId')
    .sort({ updatedAt: -1 })
    .lean();

  return assignments;
}

export async function getFacultyPerformance(facultyId) {
  const [totalAssigned, pending, inProgress, completed, followUps, interested, notInterested, unsuccessful] =
    await Promise.all([
      Assignment.countDocuments({ facultyId, status: { $nin: ['reassigned', 'cancelled'] } }),
      Assignment.countDocuments({ facultyId, status: 'pending' }),
      Assignment.countDocuments({ facultyId, status: 'in_progress' }),
      Assignment.countDocuments({ facultyId, status: { $in: ['result_submitted', 'completed'] } }),
      Assignment.countDocuments({ facultyId, status: { $in: ['follow_up_pending', 'retry_required'] } }),
      CallLog.countDocuments({ facultyId, callStatus: 'interested' }),
      CallLog.countDocuments({ facultyId, callStatus: 'not_interested' }),
      CallLog.countDocuments({
        facultyId,
        callStatus: { $in: ['no_answer', 'busy', 'switched_off', 'network_issue'] },
      }),
    ]);

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const todayCalls = await CallLog.countDocuments({
    facultyId,
    createdAt: { $gte: startOfDay },
  });

  const attempted = totalAssigned - pending;
  const completionPercentage =
    totalAssigned > 0 ? Math.round((completed / totalAssigned) * 100) : 0;

  return {
    totalAssigned,
    pending,
    inProgress,
    attempted,
    completed,
    followUps,
    interested,
    notInterested,
    unsuccessful,
    todayCalls,
    completionPercentage,
  };
}
