import { Assignment, CallLog, ImportBatch, Student } from '../models/index.js';
import {
  generateTemplateBuffer,
  parseAndValidateFile,
} from '../services/excelService.js';
import { logAudit } from '../utils/auditLogger.js';

export async function downloadTemplate(_req, res) {
  try {
    const buffer = await generateTemplateBuffer();
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="itm_students_template.xlsx"'
    );
    return res.send(Buffer.from(buffer));
  } catch (error) {
    console.error('downloadTemplate error:', error);
    return res.status(500).json({ message: 'Failed to generate template' });
  }
}

export async function previewImport(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload an .xlsx or .csv file' });
    }

    const result = await parseAndValidateFile(req.file.buffer, req.file.originalname);

    if (result.headerError) {
      return res.status(400).json({ message: result.headerError });
    }

    const batch = await ImportBatch.create({
      fileName: req.file.originalname,
      uploadedBy: req.user._id,
      session: '2026--27',
      totalRows: result.totalRows,
      successfulRows: 0,
      duplicateRows: result.potentialDuplicates.length,
      invalidRows: result.invalidRows.length,
      status: 'preview',
      errorReport: result.invalidRows,
      uploadedAt: new Date(),
    });

    return res.status(200).json({
      batchId: batch._id,
      fileName: batch.fileName,
      summary: {
        totalRows: result.totalRows,
        validRows: result.validRecords.length,
        invalidRows: result.invalidRows.length,
        potentialDuplicates: result.potentialDuplicates.length,
        missingRequiredValues: result.missingRequiredValues,
      },
      validationErrors: result.invalidRows,
      potentialDuplicates: result.potentialDuplicates,
      validRecords: result.validRecords,
    });
  } catch (error) {
    console.error('previewImport error:', error);
    return res.status(500).json({ message: 'Failed to parse uploaded file' });
  }
}

export async function confirmImport(req, res) {
  try {
    const { batchId, records, duplicatePolicy = 'flag', cancel = false } = req.body || {};

    if (!batchId) {
      return res.status(400).json({ message: 'batchId is required' });
    }

    const batch = await ImportBatch.findById(batchId);
    if (!batch) {
      return res.status(404).json({ message: 'Import batch not found' });
    }

    if (cancel) {
      batch.status = 'cancelled';
      await batch.save();
      return res.status(200).json({ message: 'Import cancelled', batch });
    }

    if (!Array.isArray(records) || records.length === 0) {
      batch.status = 'failed';
      await batch.save();
      return res.status(400).json({ message: 'No valid records provided for import' });
    }

    // Batch-lookup existing records by mobile for fast duplicate handling
    const mobiles = [...new Set(records.map((r) => String(r.mobile)))];
    const existingDocs = await Student.find({ mobile: { $in: mobiles } }).lean();
    const existingMap = new Map(
      existingDocs.map((s) => [
        `${s.mobile}|${s.schoolName.toLowerCase()}|${s.class}|${(s.course || 'General').toLowerCase()}|${s.session}`,
        s,
      ])
    );

    const toInsert = [];
    const bulkUpdates = [];
    let skippedCount = 0;

    for (const rec of records) {
      const mobile = String(rec.mobile);
      const course = rec.course || 'General';
      const session = rec.session || '2026--27';
      const key = `${mobile}|${String(rec.schoolName).toLowerCase()}|${rec.class}|${course.toLowerCase()}|${session}`;
      const existing = existingMap.get(key);

      if (existing) {
        if (duplicatePolicy === 'skip') {
          skippedCount++;
          continue;
        }
        if (duplicatePolicy === 'update') {
          bulkUpdates.push({
            updateOne: {
              filter: { _id: existing._id },
              update: {
                $set: {
                  srNo: rec.srNo || existing.srNo || '',
                  studentName: rec.studentName || existing.studentName,
                  district: rec.district,
                  area: rec.area,
                  contact2: rec.contact2 || existing.contact2 || '',
                  importBatchId: batch._id,
                },
              },
            },
          });
          continue;
        }
        // Default: 'flag'
        toInsert.push({
          srNo: rec.srNo || '',
          district: rec.district,
          area: rec.area,
          schoolName: rec.schoolName,
          class: rec.class,
          course,
          studentName: rec.studentName || '',
          mobile,
          contact2: rec.contact2 || '',
          session,
          isDuplicateFlagged: true,
          importBatchId: batch._id,
        });
      } else {
        toInsert.push({
          srNo: rec.srNo || '',
          district: rec.district,
          area: rec.area,
          schoolName: rec.schoolName,
          class: rec.class,
          course,
          studentName: rec.studentName || '',
          mobile,
          contact2: rec.contact2 || '',
          session,
          isDuplicateFlagged: Boolean(rec.isDuplicate),
          importBatchId: batch._id,
        });
      }
    }

    const [insertRes, updateRes] = await Promise.all([
      toInsert.length > 0 ? Student.insertMany(toInsert, { ordered: false }) : [],
      bulkUpdates.length > 0 ? Student.bulkWrite(bulkUpdates) : null,
    ]);

    const insertedCount = Array.isArray(insertRes) ? insertRes.length : 0;
    const updatedCount = updateRes ? updateRes.modifiedCount || bulkUpdates.length : 0;

    batch.successfulRows = insertedCount + updatedCount;
    batch.status = batch.invalidRows > 0 ? 'partial' : 'completed';
    await batch.save();

    await logAudit({
      actorId: req.user._id,
      actorRole: req.user.role,
      action: 'IMPORT_CONFIRMED',
      entityType: 'ImportBatch',
      entityId: batch._id,
      afterValue: {
        fileName: batch.fileName,
        duplicatePolicy,
        insertedCount,
        updatedCount,
        skippedCount,
        status: batch.status,
      },
    });

    return res.status(200).json({
      message: 'Import confirmed',
      batch,
      counts: { insertedCount, updatedCount, skippedCount },
    });
  } catch (error) {
    console.error('confirmImport error:', error);
    return res.status(500).json({ message: 'Failed to confirm import' });
  }
}

export async function listImportBatches(req, res) {
  try {
    const batches = await ImportBatch.find()
      .populate('uploadedBy', 'name email')
      .sort({ uploadedAt: -1 })
      .limit(100)
      .lean();
    return res.status(200).json({ batches });
  } catch (error) {
    console.error('listImportBatches error:', error);
    return res.status(500).json({ message: 'Failed to load import history' });
  }
}

export async function getBatchErrors(req, res) {
  try {
    const batch = await ImportBatch.findById(req.params.id).select('fileName errorReport uploadedAt').lean();
    if (!batch) {
      return res.status(404).json({ message: 'Import batch not found' });
    }
    return res.status(200).json({
      fileName: batch.fileName,
      uploadedAt: batch.uploadedAt,
      errors: batch.errorReport || [],
    });
  } catch (error) {
    console.error('getBatchErrors error:', error);
    return res.status(500).json({ message: 'Failed to load error report' });
  }
}

export async function deleteImportBatch(req, res) {
  try {
    const batch = await ImportBatch.findById(req.params.id);
    if (!batch) {
      return res.status(404).json({ message: 'Import batch not found' });
    }

    const students = await Student.find({ importBatchId: batch._id }).select('_id').lean();
    const studentIds = students.map((s) => s._id);

    if (studentIds.length > 0) {
      await Promise.all([
        CallLog.deleteMany({ studentId: { $in: studentIds } }),
        Assignment.deleteMany({ studentId: { $in: studentIds } }),
        Student.deleteMany({ _id: { $in: studentIds } }),
      ]);
    }

    await ImportBatch.deleteOne({ _id: batch._id });

    await logAudit({
      actorId: req.user._id,
      actorRole: req.user.role,
      action: 'IMPORT_BATCH_DELETED',
      entityType: 'ImportBatch',
      entityId: batch._id,
      beforeValue: {
        fileName: batch.fileName,
        deletedStudents: studentIds.length,
      },
    });

    return res.status(200).json({
      message: 'Import batch and its student records deleted',
      deletedStudents: studentIds.length,
    });
  } catch (error) {
    console.error('deleteImportBatch error:', error);
    return res.status(500).json({ message: 'Failed to delete import batch' });
  }
}
