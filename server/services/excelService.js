import ExcelJS from 'exceljs';
import { Student } from '../models/index.js';

export const EXPECTED_HEADERS = [
  'Sr. No.',
  'Student Name',
  'School Name',
  'Area',
  'Distics',
  'Class',
  'Stream',
  'Contact No 1',
  'Contact No 2',
];

function extractCellText(val) {
  if (val === null || val === undefined) return '';
  if (typeof val === 'object') {
    if (Array.isArray(val.richText)) {
      return val.richText.map((part) => part.text || '').join('').trim();
    }
    if (val.text !== undefined) return String(val.text).trim();
    if (val.result !== undefined && val.result !== null) return String(val.result).trim();
  }
  return String(val).trim();
}

function normalizeHeader(h) {
  return extractCellText(h)
    .toLowerCase()
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/[:*]+$/, '')
    .trim();
}

function normalizeMobile(val) {
  if (val === null || val === undefined) return '';
  return String(val).trim().replace(/[\s\-()]/g, '');
}

function isValidMobile(mobile) {
  return /^[0-9]{10,15}$/.test(mobile);
}

function findColumn(headerMap, aliases) {
  for (const alias of aliases) {
    if (headerMap[alias]) return headerMap[alias];
  }
  return null;
}

function normalizeClass(val) {
  const cleaned = String(val || '')
    .trim()
    .toLowerCase()
    .replace(/(th|st|nd|rd|class)\s*/g, '')
    .trim();
  return cleaned;
}

export async function generateTemplateBuffer() {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Students Template');
  sheet.addRow(EXPECTED_HEADERS);
  sheet.addRow([
    '1',
    'Rahul Kumar',
    'ABC Inter College',
    'Sahjanwa',
    'Gorakhpur',
    '12',
    'Biology',
    '9876543210',
    '9123456780',
  ]);
  sheet.getRow(1).font = { bold: true };
  return workbook.xlsx.writeBuffer();
}

export async function parseAndValidateFile(buffer, originalName) {
  const workbook = new ExcelJS.Workbook();
  const lowerName = (originalName || '').toLowerCase();

  if (lowerName.endsWith('.csv')) {
    await workbook.csv.read(
      (await import('stream')).Readable.from(buffer)
    );
  } else {
    await workbook.xlsx.load(buffer);
  }

  const sheet = workbook.worksheets[0];
  if (!sheet || sheet.rowCount < 1) {
    return {
      headerError: 'Uploaded file is empty or unreadable',
      totalRows: 0,
      validRecords: [],
      invalidRows: [],
      potentialDuplicates: [],
      missingRequiredValues: 0,
    };
  }

  const headerRow = sheet.getRow(1);
  const headerMap = {};
  headerRow.eachCell((cell, colNumber) => {
    headerMap[normalizeHeader(cell.value)] = colNumber;
  });

  const cols = {
    srNo: findColumn(headerMap, ['sr. no.', 'sr. no', 'sr no', 'sr no.', 's.no', 's.no.', 'serial no']),
    studentName:
      findColumn(headerMap, [
        'student name',
        "student's name",
        'students name',
        'name of student',
        'name of the student',
        'candidate name',
        'student',
        'name',
      ]) ||
      Object.entries(headerMap).find(([k]) => k.includes('student') && k.includes('name'))?.[1] ||
      null,
    schoolName: findColumn(headerMap, ['school name', 'school/college name', 'school/college', 'college name']),
    area: findColumn(headerMap, ['area']),
    district: findColumn(headerMap, ['distics', 'district', 'districts', 'dist', 'dist.']),
    class: findColumn(headerMap, ['class']),
    course: findColumn(headerMap, ['stream', 'course', 'course/stream']),
    mobile: findColumn(headerMap, ['contact no 1', 'contact no. 1', 'contact 1', 'contact1', 'student mobile number', 'mobile', 'mobile number', 'phone']),
    contact2: findColumn(headerMap, ['contact no 2', 'contact no. 2', 'contact 2', 'contact2', 'alternate mobile', 'alternate mobile number', 'alt mobile']),
    session: findColumn(headerMap, ['session']),
  };

  const missingHeaders = [];
  if (!cols.district) missingHeaders.push('Distics (District)');
  if (!cols.area) missingHeaders.push('Area');
  if (!cols.schoolName) missingHeaders.push('School Name');
  if (!cols.class) missingHeaders.push('Class');
  if (!cols.mobile) missingHeaders.push('Contact No 1');

  if (missingHeaders.length > 0) {
    return {
      headerError: `Missing required columns: ${missingHeaders.join(', ')}`,
      totalRows: 0,
      validRecords: [],
      invalidRows: [],
      potentialDuplicates: [],
      missingRequiredValues: 0,
    };
  }

  const getCell = (row, col) => {
    if (!col) return '';
    return extractCellText(row.getCell(col).value);
  };

  const parsedRows = [];
  const invalidRows = [];
  let missingRequiredValues = 0;
  let totalRows = 0;
  const candidateMobiles = new Set();

  for (let rowNumber = 2; rowNumber <= sheet.rowCount; rowNumber++) {
    const row = sheet.getRow(rowNumber);
    const srNo = getCell(row, cols.srNo) || String(rowNumber - 1);
    const studentName = getCell(row, cols.studentName);
    const schoolName = getCell(row, cols.schoolName);
    const area = getCell(row, cols.area);
    const district = getCell(row, cols.district);
    const studentClass = normalizeClass(getCell(row, cols.class));
    let course = getCell(row, cols.course);
    const mobile = normalizeMobile(getCell(row, cols.mobile));
    const contact2 = normalizeMobile(getCell(row, cols.contact2));
    const session = getCell(row, cols.session) || '2026--27';

    // Skip completely blank rows
    if (!district && !area && !schoolName && !studentClass && !mobile && !studentName) {
      continue;
    }

    totalRows++;
    const errors = [];

    if (!district) errors.push('Missing Distics/District');
    if (!area) errors.push('Missing Area');
    if (!schoolName) errors.push('Missing School Name');
    if (!studentClass || !['10', '12'].includes(studentClass)) {
      errors.push('Invalid Class (must be 10 or 12)');
    }
    if (studentClass === '12' && !course) {
      errors.push('Stream is required for Class 12');
    }
    if (studentClass === '10' && !course) {
      course = 'General';
    }
    if (!mobile) {
      errors.push('Missing Contact No 1');
    } else if (!isValidMobile(mobile)) {
      errors.push('Invalid Contact No 1');
    }
    if (contact2 && !isValidMobile(contact2)) {
      errors.push('Invalid Contact No 2');
    }

    if (errors.length > 0) {
      missingRequiredValues++;
      invalidRows.push({
        rowNumber,
        errors,
        rawData: { srNo, studentName, schoolName, area, district, class: studentClass, course, mobile, contact2, session },
      });
      continue;
    }

    candidateMobiles.add(mobile);
    parsedRows.push({
      rowNumber,
      srNo,
      studentName,
      schoolName,
      area,
      district,
      class: studentClass,
      course: course || 'General',
      mobile,
      contact2,
      session,
    });
  }

  // Only query existing students matching the uploaded mobile numbers (much faster!)
  const existingStudents =
    candidateMobiles.size > 0
      ? await Student.find(
          { mobile: { $in: Array.from(candidateMobiles) } },
          'mobile schoolName class course session'
        ).lean()
      : [];

  const existingKeySet = new Set(
    existingStudents.map(
      (s) =>
        `${s.mobile}|${s.schoolName.toLowerCase()}|${s.class}|${(s.course || 'General').toLowerCase()}|${s.session}`
    )
  );

  const validRecords = [];
  const potentialDuplicates = [];

  for (const r of parsedRows) {
    const dupKey = `${r.mobile}|${r.schoolName.toLowerCase()}|${r.class}|${(r.course || 'General').toLowerCase()}|${r.session}`;
    const isDuplicate = existingKeySet.has(dupKey);
    const record = { ...r, isDuplicate };
    if (isDuplicate) potentialDuplicates.push(record);
    validRecords.push(record);
  }

  return {
    headerError: null,
    totalRows,
    validRecords,
    invalidRows,
    potentialDuplicates,
    missingRequiredValues,
  };
}
