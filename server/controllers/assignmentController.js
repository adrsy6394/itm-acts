import {
  allocateStudents,
  reassignAssignments,
  unlockAssignment,
} from '../services/assignmentService.js';
import { getMyAssignments } from '../services/callingService.js';

export async function createAssignments(req, res) {
  try {
    const { facultyId, studentIds, filters, limit, session } = req.body || {};
    if (!facultyId) {
      return res.status(400).json({ message: 'facultyId is required' });
    }

    const result = await allocateStudents({
      facultyId,
      assignedBy: req.user._id,
      studentIds,
      filters,
      limit,
      session: session || '2026--27',
    });

    return res.status(201).json({
      message: 'Allocation processed',
      ...result,
    });
  } catch (error) {
    console.error('createAssignments error:', error);
    return res.status(error.statusCode || 500).json({
      message: error.message || 'Failed to allocate students',
    });
  }
}

export async function reassign(req, res) {
  try {
    const { assignmentIds, toFacultyId, reason } = req.body || {};
    if (!Array.isArray(assignmentIds) || assignmentIds.length === 0 || !toFacultyId) {
      return res.status(400).json({
        message: 'assignmentIds array and toFacultyId are required',
      });
    }

    const reassigned = await reassignAssignments({
      assignmentIds,
      toFacultyId,
      adminId: req.user._id,
      reason,
    });

    return res.status(200).json({
      message: 'Assignments reassigned',
      count: reassigned.length,
      assignments: reassigned,
    });
  } catch (error) {
    console.error('reassign error:', error);
    return res.status(error.statusCode || 500).json({
      message: error.message || 'Failed to reassign assignments',
    });
  }
}

export async function unlock(req, res) {
  try {
    const assignment = await unlockAssignment({
      assignmentId: req.params.id,
      adminId: req.user._id,
      reason: req.body?.reason,
    });

    return res.status(200).json({
      message: 'Assignment unlocked',
      assignment,
    });
  } catch (error) {
    console.error('unlock error:', error);
    return res.status(error.statusCode || 500).json({
      message: error.message || 'Failed to unlock assignment',
    });
  }
}

export async function myAssignments(req, res) {
  try {
    const data = await getMyAssignments(req.user._id, req.query);
    return res.status(200).json(data);
  } catch (error) {
    console.error('myAssignments error:', error);
    return res.status(500).json({ message: 'Failed to load assigned students' });
  }
}
