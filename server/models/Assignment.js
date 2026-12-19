import mongoose from 'mongoose';

const assignmentSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
      index: true,
    },
    facultyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    session: {
      type: String,
      required: true,
      default: '2026--27',
      index: true,
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    assignedAt: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: [
        'pending',
        'in_progress',
        'result_submitted',
        'follow_up_pending',
        'retry_required',
        'completed',
        'reassigned',
        'cancelled',
      ],
      default: 'pending',
      index: true,
    },
    isLocked: {
      type: Boolean,
      default: false,
      index: true,
    },
    lockedAt: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    reassignedFrom: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Assignment',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Enforce at most one active assignment per student + session
assignmentSchema.index(
  { studentId: 1, session: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $nin: ['reassigned', 'cancelled'] },
    },
  }
);

assignmentSchema.index({ facultyId: 1, status: 1, assignedAt: 1 });

export const Assignment = mongoose.model('Assignment', assignmentSchema);
