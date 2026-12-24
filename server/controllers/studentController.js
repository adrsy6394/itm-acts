import { Student, Assignment, CallLog } from '../models/index.js';
import { logAudit } from '../utils/auditLogger.js';

export async function listStudents(req, res) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 25));
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.session) filter.session = req.query.session;
    if (req.query.district) filter.district = req.query.district;
    if (req.query.area) filter.area = req.query.area;
    if (req.query.schoolName) filter.schoolName = req.query.schoolName;
    if (req.query.class) filter.class = req.query.class;
    if (req.query.course) filter.course = req.query.course;
    if (req.query.importBatchId) filter.importBatchId = req.query.importBatchId;
    if (req.query.isDuplicateFlagged === 'true') filter.isDuplicateFlagged = true;

    if (req.query.search) {
      const q = req.query.search.trim();
      filter.$or = [
        { srNo: { $regex: q, $options: 'i' } },
        { studentName: { $regex: q, $options: 'i' } },
        { mobile: { $regex: q, $options: 'i' } },
        { contact2: { $regex: q, $options: 'i' } },
      ];
    }

    // Optional assignment/calling filters
    if (req.query.facultyId || req.query.assignmentStatus) {
      const assignFilter = { status: { $nin: ['reassigned', 'cancelled'] } };
      if (req.query.facultyId) assignFilter.facultyId = req.query.facultyId;
      if (req.query.assignmentStatus) assignFilter.status = req.query.assignmentStatus;
      const matchingAssignments = await Assignment.find(assignFilter).select('studentId').lean();
      filter._id = { $in: matchingAssignments.map((a) => a.studentId) };
    }

    if (req.query.callingResult) {
      const matchingLogs = await CallLog.find({ callStatus: req.query.callingResult })
        .select('studentId')
        .lean();
      const logStudentIds = matchingLogs.map((l) => l.studentId);
      if (filter._id) {
        const existingSet = new Set(filter._id.$in.map(String));
        filter._id = { $in: logStudentIds.filter((id) => existingSet.has(String(id))) };
      } else {
        filter._id = { $in: logStudentIds };
      }
    }

    const [students, total] = await Promise.all([
      Student.find(filter)
        .collation({ locale: 'en', numericOrdering: true })
        .sort({ srNo: 1, _id: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Student.countDocuments(filter),
    ]);

    const studentIds = students.map((s) => s._id);
    const activeAssignments = await Assignment.find({
      studentId: { $in: studentIds },
      status: { $nin: ['reassigned', 'cancelled'] },
    })
      .populate('facultyId', 'name email')
      .lean();

    const assignMap = new Map(activeAssignments.map((a) => [String(a.studentId), a]));

    const enriched = students.map((s) => ({
      ...s,
      activeAssignment: assignMap.get(String(s._id)) || null,
    }));

    return res.status(200).json({
      students: enriched,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('listStudents error:', error);
    return res.status(500).json({ message: 'Failed to load students' });
  }
}

export async function getStudentDetail(req, res) {
  try {
    const student = await Student.findById(req.params.id).lean();
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const [assignments, callLogs] = await Promise.all([
      Assignment.find({ studentId: student._id })
        .populate('facultyId', 'name email')
        .populate('assignedBy', 'name email')
        .sort({ assignedAt: -1 })
        .lean(),
      CallLog.find({ studentId: student._id })
        .populate('facultyId', 'name email')
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    return res.status(200).json({
      student,
      assignments,
      callLogs,
    });
  } catch (error) {
    console.error('getStudentDetail error:', error);
    return res.status(500).json({ message: 'Failed to load student details' });
  }
}

export async function updateStudent(req, res) {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const beforeValue = {
      srNo: student.srNo,
      studentName: student.studentName,
      mobile: student.mobile,
      contact2: student.contact2,
      district: student.district,
      area: student.area,
      schoolName: student.schoolName,
      class: student.class,
      course: student.course,
      isDuplicateFlagged: student.isDuplicateFlagged,
    };

    const allowedFields = [
      'srNo',
      'studentName',
      'mobile',
      'contact2',
      'district',
      'area',
      'schoolName',
      'class',
      'course',
      'isDuplicateFlagged',
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        student[field] =
          field === 'mobile' || field === 'contact2' || field === 'srNo'
            ? String(req.body[field]).trim()
            : req.body[field];
      }
    }

    await student.save();

    await logAudit({
      actorId: req.user._id,
      actorRole: req.user.role,
      action: 'STUDENT_UPDATED',
      entityType: 'Student',
      entityId: student._id,
      beforeValue,
      afterValue: {
        studentName: student.studentName,
        mobile: student.mobile,
        district: student.district,
        area: student.area,
        schoolName: student.schoolName,
        class: student.class,
        course: student.course,
        isDuplicateFlagged: student.isDuplicateFlagged,
      },
    });

    return res.status(200).json({ student });
  } catch (error) {
    console.error('updateStudent error:', error);
    return res.status(500).json({ message: 'Failed to update student' });
  }
}
