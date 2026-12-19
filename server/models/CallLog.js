import mongoose from 'mongoose';

const callLogSchema = new mongoose.Schema(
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
    assignmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Assignment',
      required: true,
      index: true,
    },
    callStatus: {
      type: String,
      enum: [
        'interested',
        'not_interested',
        'no_answer',
        'busy',
        'switched_off',
        'network_issue',
        'wrong_number',
        'call_back_required',
      ],
      required: true,
      index: true,
    },
    remarks: {
      type: String,
      required: true,
      trim: true,
    },
    followUpRequired: {
      type: Boolean,
      default: false,
      index: true,
    },
    followUpDate: {
      type: Date,
      default: null,
      index: true,
    },
    callAttempt: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },
    correctionOf: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CallLog',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

callLogSchema.index({ facultyId: 1, createdAt: -1 });
callLogSchema.index({ studentId: 1, createdAt: -1 });

export const CallLog = mongoose.model('CallLog', callLogSchema);
