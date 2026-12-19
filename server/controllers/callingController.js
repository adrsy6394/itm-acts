import {
  getNextStudent,
  submitCallResult,
  getCallingHistory,
  getFacultyFollowUps,
  getFacultyPerformance,
} from '../services/callingService.js';

export async function nextStudent(req, res) {
  try {
    const data = await getNextStudent(req.user._id);
    return res.status(200).json(data);
  } catch (error) {
    console.error('nextStudent error:', error);
    return res.status(500).json({ message: 'Failed to load next student' });
  }
}

export async function saveCallResult(req, res) {
  try {
    const { assignmentId, callStatus, remarks, followUpRequired, followUpDate } = req.body || {};
    const result = await submitCallResult({
      facultyId: req.user._id,
      assignmentId,
      callStatus,
      remarks,
      followUpRequired,
      followUpDate,
    });

    return res.status(201).json({
      message: 'Calling result saved successfully',
      ...result,
    });
  } catch (error) {
    console.error('saveCallResult error:', error);
    return res.status(error.statusCode || 500).json({
      message: error.message || 'Failed to save calling result',
    });
  }
}

export async function history(req, res) {
  try {
    const data = await getCallingHistory(req.user._id, req.query);
    return res.status(200).json(data);
  } catch (error) {
    console.error('history error:', error);
    return res.status(500).json({ message: 'Failed to load calling history' });
  }
}

export async function followUps(req, res) {
  try {
    const assignments = await getFacultyFollowUps(req.user._id);
    return res.status(200).json({ followUps: assignments });
  } catch (error) {
    console.error('followUps error:', error);
    return res.status(500).json({ message: 'Failed to load follow-up records' });
  }
}

export async function performance(req, res) {
  try {
    const summary = await getFacultyPerformance(req.user._id);
    return res.status(200).json({ performance: summary });
  } catch (error) {
    console.error('performance error:', error);
    return res.status(500).json({ message: 'Failed to load performance summary' });
  }
}
