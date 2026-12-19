import mongoose from 'mongoose';

const importBatchSchema = new mongoose.Schema(
  {
    fileName: {
      type: String,
      required: true,
      trim: true,
    },
    uploadedBy: {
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
    totalRows: {
      type: Number,
      default: 0,
    },
    successfulRows: {
      type: Number,
      default: 0,
    },
    duplicateRows: {
      type: Number,
      default: 0,
    },
    invalidRows: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['preview', 'completed', 'partial', 'failed', 'cancelled'],
      default: 'preview',
      index: true,
    },
    errorReport: {
      type: [
        {
          rowNumber: Number,
          errors: [String],
          rawData: mongoose.Schema.Types.Mixed,
        },
      ],
      default: [],
    },
    uploadedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

export const ImportBatch = mongoose.model('ImportBatch', importBatchSchema);
