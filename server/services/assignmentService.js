import { Assignment, Student, User } from '../models/index.js';
import { logAudit } from '../utils/auditLogger.js';
import { emitEvent } from '../utils/socket.js';

export async function allocateStudents({
  facultyId,
  assignedBy,
  studentIds,
  filters = {},
  limit = null,
  session = '2026--27',
}) {
  const faculty = await User.findOne({ _id: facultyId, role: 'faculty', status: 'active' });
  if (!faculty) {
    const err = new Error('Target faculty account not found or inactive');
    err.statusCode = 404;
    throw err;
  }

  const studentQuery = {};
  if (Array.isArray(studentIds) && studentIds.length > 0) {
    studentQuery._id = { $in: studentIds };
  } else {
    if (filters.session) studentQuery.session = filters.session;
    if (filters.district) studentQuery.district = filters.district;
    if (filters.area) studentQuery.area = filters.area;
    if (filters.schoolName) studentQuery.schoolName = filters.schoolName;
    if (filters.class) studentQuery.class = filters.class;
    if (filters.course) studentQuery.course = filters.course;
  }

  const matchedStudents = await Student.find(studentQuery).select('_id session').lean();
  const matchedIds = matchedStudents.map((s) => s._id);
  const sessionMap = new Map(matchedStudents.map((s) => [String(s._id), s.session || session]));

  if (matchedIds.length === 0) {
    return {
      totalMatched: 0,
      alreadyAssignedCount: 0,
      newlyAssignedCount: 0,
      assignments: [],
    };
  }

  const existingActive = await Assignment.find({
    studentId: { $in: matchedIds },
    status: { $nin: ['reassigned', 'cancelled'] },
  })
    .select('studentId')
    .lean();

  const assignedSet = new Set(existingActive.map((a) => String(a.studentId)));
  let unassignedIds = matchedIds.filter((id) => !assignedSet.has(String(id)));

  if (limit && Number.isInteger(Number(limit)) && Number(limit) > 0) {
    unassignedIds = unassignedIds.slice(0, Number(limit));
  }

  const now = new Date();
  const docsToInsert = unassignedIds.map((studentId) => ({
    studentId,
    facultyId,
    session: sessionMap.get(String(studentId)) || session,
    assignedBy,
    assignedAt: now,
    status: 'pending',
    isLocked: false,
  }));

  const created = docsToInsert.length > 0 ? await Assignment.insertMany(docsToInsert) : [];

  await logAudit({
    actorId: assignedBy,
    actorRole: 'admin',
    action: 'STUDENTS_ALLOCATED',
    entityType: 'Assignment',
    afterValue: {
      facultyId,
      session,
      totalMatched: matchedIds.length,
      alreadyAssignedCount: assignedSet.size,
      newlyAssignedCount: created.length,
    },
  });

  if (created.length > 0) {
    emitEvent('assignment:updated', { facultyId: String(facultyId), count: created.length });
  }

  return {
    totalMatched: matchedIds.length,
    alreadyAssignedCount: assignedSet.size,
    newlyAssignedCount: created.length,
    assignments: created,
  };
}

export async function reassignAssignments({
  assignmentIds,
  toFacultyId,
  adminId,
  reason = '',
}) {
  const targetFaculty = await User.findOne({
    _id: toFacultyId,
    role: 'faculty',
    status: 'active',
  });
  if (!targetFaculty) {
    const err = new Error('Target faculty account not found or inactive');
    err.statusCode = 404;
    throw err;
  }

  const oldAssignments = await Assignment.find({
    _id: { $in: assignmentIds },
    status: { $nin: ['reassigned', 'cancelled'] },
  });

  const reassigned = [];
  const now = new Date();

  for (const old of oldAssignments) {
    const previousFacultyId = old.facultyId;
    old.status = 'reassigned';
    old.isLocked = false;
    old.lockedAt = null;
    await old.save();

    const created = await Assignment.create({
      studentId: old.studentId,
      facultyId: toFacultyId,
      session: old.session,
      assignedBy: adminId,
      assignedAt: now,
      status: 'pending',
      isLocked: false,
      reassignedFrom: old._id,
    });

    await logAudit({
      actorId: adminId,
      actorRole: 'admin',
      action: 'ASSIGNMENT_REASSIGNED',
      entityType: 'Assignment',
      entityId: created._id,
      beforeValue: { assignmentId: old._id, facultyId: previousFacultyId },
      afterValue: { assignmentId: created._id, facultyId: toFacultyId },
      reason,
    });

    reassigned.push(created);
  }

  return reassigned;
}

export async function unlockAssignment({ assignmentId, adminId, reason }) {
  if (!reason || !String(reason).trim()) {
    const err = new Error('Audit reason is required to unlock an assignment');
    err.statusCode = 400;
    throw err;
  }

  const assignment = await Assignment.findById(assignmentId);
  if (!assignment) {
    const err = new Error('Assignment not found');
    err.statusCode = 404;
    throw err;
  }

  const beforeValue = { status: assignment.status, isLocked: assignment.isLocked };
  assignment.isLocked = false;
  assignment.lockedAt = null;
  if (assignment.status === 'in_progress') {
    assignment.status = 'pending';
  }
  await assignment.save();

  await logAudit({
    actorId: adminId,
    actorRole: 'admin',
    action: 'ASSIGNMENT_UNLOCKED',
    entityType: 'Assignment',
    entityId: assignment._id,
    beforeValue,
    afterValue: { status: assignment.status, isLocked: assignment.isLocked },
    reason: String(reason).trim(),
  });

  return assignment;
}
