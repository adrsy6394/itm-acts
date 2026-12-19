import ExcelJS from 'exceljs';
import { Student } from '../models/index.js';

export const EXPECTED_HEADERS = [
  'District',
  'Area',
  'School/College Name',
  'Class',
  'Course',
  'Student Mobile Number',
  'Student Name',
  'Session',
];

function normalizeHeader(h) {
  return String(h || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function normalizeMobile(val) {
  if (val === null || val === undefined) return '';
  const raw = String(val).trim();
  // Strip spaces, dashes, +91 prefix if present, keep digits as string
  const digits = raw.replace(/[\s\-()]/g, '');
  return digits;
}

function isValidMobile(mobile) {
  return /^[0-9]{10,15}$/.test(mobile);
}

export async function generateTemplateBuffer() {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Students Template');
  sheet.addRow(EXPECTED_HEADERS);
  sheet.addRow([
    'Gorakhpur',
    'Sahjanwa',
    'ABC Inter College',
    '12',
    'Biology',
    '9876543210',
    'Rahul Kumar',
    '2026--27',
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

  const requiredHeaders = [
    'district',
    'area',
    'school/college name',
    'class',
    'student mobile number',
  ];
  const missingHeaders = requiredHeaders.filter((h) => !headerMap[h]);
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

  const getCell = (row, headerKey) => {
    const col = headerMap[headerKey];
    if (!col) return '';
    const val = row.getCell(col).value;
    if (val && typeof val === 'object' && val.text) return String(val.text).trim();
    return val === null || val === undefined ? '' : String(val).trim();
  };

  const validRecords = [];
  const invalidRows = [];
  const potentialDuplicates = [];
  let missingRequiredValues = 0;
  let totalRows = 0;

  // Preload existing students for multi-field duplicate check
  const existingStudents = await Student.find(
    {},
    'mobile schoolName class course session'
  ).lean();
  const existingKeySet = new Set(
    existingStudents.map(
      (s) =>
        `${s.mobile}|${s.schoolName.toLowerCase()}|${s.class}|${(s.course || 'General').toLowerCase()}|${s.session}`
    )
  );

  for (let rowNumber = 2; rowNumber <= sheet.rowCount; rowNumber++) {
    const row = sheet.getRow(rowNumber);
    const district = getCell(row, 'district');
    const area = getCell(row, 'area');
    const schoolName = getCell(row, 'school/college name');
    const studentClass = getCell(row, 'class');
    let course = getCell(row, 'course');
    const mobile = normalizeMobile(getCell(row, 'student mobile number'));
    const studentName = getCell(row, 'student name');
    const session = getCell(row, 'session') || '2026--27';

    // Skip completely blank rows
    if (!district && !area && !schoolName && !studentClass && !mobile && !studentName) {
      continue;
    }

    totalRows++;
    const errors = [];

    if (!district) errors.push('Missing District');
    if (!area) errors.push('Missing Area');
    if (!schoolName) errors.push('Missing School/College Name');
    if (!studentClass || !['10', '12'].includes(studentClass)) {
      errors.push('Invalid Class (must be 10 or 12)');
    }
    if (studentClass === '12' && !course) {
      errors.push('Course is required for Class 12');
    }
    if (studentClass === '10' && !course) {
      course = 'General';
    }
    if (!mobile) {
      errors.push('Missing Student Mobile Number');
    } else if (!isValidMobile(mobile)) {
      errors.push('Invalid Mobile Number');
    }

    if (errors.length > 0) {
      missingRequiredValues++;
      invalidRows.push({
        rowNumber,
        errors,
        rawData: { district, area, schoolName, class: studentClass, course, mobile, studentName, session },
      });
      continue;
    }

    const dupKey = `${mobile}|${schoolName.toLowerCase()}|${studentClass}|${(course || 'General').toLowerCase()}|${session}`;
    const isDuplicate = existingKeySet.has(dupKey);

    const record = {
      rowNumber,
      district,
      area,
      schoolName,
      class: studentClass,
      course: course || 'General',
      mobile,
      studentName,
      session,
      isDuplicate,
    };

    if (isDuplicate) {
      potentialDuplicates.push(record);
    }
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
