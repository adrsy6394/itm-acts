6. MongoDB Database Design
Database design sabse pehle karna. Agar database structure galat hua toh baad mein Excel import, faculty allocation aur reporting mein problems aayengi.

Meri recommendation hai ki initially 5 main collections banao.
Collection 1: Users
Admin aur Faculty dono isi collection mein rahenge.
{
  _id: ObjectId,
  name: "Adarsh Yadav",
  email: "faculty@itm.edu",
  password: "hashed_password",
  role: "faculty",
  mobile: "9876543210",
  status: "active",
  createdBy: ObjectId,
  createdAt: Date
}


role ke possible values:
- admin
- faculty
Collection 2: Students
Excel se import hone wala main data.
{
  _id: ObjectId,
  district: "Gorakhpur",
  area: "Sahjanwa",
  schoolName: "ABC Inter College",

  class: "12",
  course: "Biology",

  studentName: "Rahul Kumar",
  mobile: "9876543210",

  importBatchId: ObjectId,
  createdAt: Date
}


Tumhare Excel mein Student Name bhi include karna chahiye. Sirf mobile number se calling aur reporting manage karna difficult hoga.
Collection 3: Assignments
Kaun-sa student kis faculty ko assign hua hai.
{
  _id: ObjectId,
  studentId: ObjectId,
  facultyId: ObjectId,

  assignedBy: ObjectId,
  assignedAt: Date,

  status: "pending",

  isLocked: false,
  completedAt: null
}


Ek student ko ek active assignment hi milna chahiye.
Collection 4: CallLogs
Faculty ne student ko call karne ke baad kya result diya.
{
  _id: ObjectId,
  studentId: ObjectId,
  facultyId: ObjectId,
  assignmentId: ObjectId,

  callStatus: "interested",

  remarks: "Student admission lene ke liye interested hai.",

  followUpRequired: true,
  followUpDate: Date,

  callAttempt: 1,
  createdAt: Date,
  updatedAt: Date
}


Is collection mein multiple call attempts bhi maintain karna. Isse pata chalega ki ek student ko kitni baar contact kiya gaya.
Collection 5: ImportBatches
Admin ne kaunsi Excel file kab upload ki aur kitne records import hue.
{
  _id: ObjectId,
  fileName: "Gorakhpur_Students.xlsx",
  uploadedBy: ObjectId,

  totalRows: 500,
  successfulRows: 480,
  duplicateRows: 10,
  invalidRows: 10,

  status: "completed",
  uploadedAt: Date
}


Additional recommendation: CallLogs ko immutable history ki tarah maintain karo. Correction karne par purana log overwrite karne ke bajaye naya log ya audit event create karo. Isse Admin ko complete history milegi.