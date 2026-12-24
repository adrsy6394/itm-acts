import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema(
  {
    srNo: {
      type: String,
      trim: true,
      default: '',
    },
    district: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    area: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    schoolName: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    districtId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'District',
      default: null,
    },
    areaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Area',
      default: null,
    },
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School',
      default: null,
    },
    class: {
      type: String,
      enum: ['10', '12'],
      required: true,
      index: true,
    },
    course: {
      type: String,
      trim: true,
      default: 'General',
      index: true,
    },
    studentName: {
      type: String,
      trim: true,
      default: '',
    },
    mobile: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    contact2: {
      type: String,
      trim: true,
      default: '',
    },
    session: {
      type: String,
      required: true,
      default: '2026--27',
      index: true,
    },
    isDuplicateFlagged: {
      type: Boolean,
      default: false,
      index: true,
    },
    importBatchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ImportBatch',
      default: null,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

studentSchema.index({ session: 1, district: 1, area: 1, schoolName: 1, class: 1, course: 1 });
studentSchema.index({ mobile: 1, schoolName: 1, class: 1, course: 1, session: 1 });

export const Student = mongoose.model('Student', studentSchema);
