ITM Admission Council Session 2026--27
Product Requirements Document (DOC-PRD)
Document type: Product Requirements Document
Project name: ITM Admission Council -- Admission Enquiry & Faculty
Calling Management System
Session: 2026--27
Version: 1.0
Status: Initial product requirements baseline
Date: 14 December 2026
1. Product Overview
1.1 Product Summary
The ITM Admission Council Admission Enquiry & Faculty Calling Management
System is a web-based application for managing school/college student
enquiry data and coordinating admission-related calling activities
across districts and areas.

The system will provide two primary panels:
1. Admin Panel: Enables authorized administrators to import student
   records from Excel/CSV files, manage districts/areas/schools, create
   faculty accounts, allocate student records, monitor calling
   activity, and generate reports.
2. Faculty Panel: Enables faculty members to access only their
   assigned student records, contact students manually, record calling
   outcomes and remarks, schedule follow-ups, and track their own work.
The platform will centralize student enquiry data and provide visibility
into faculty activity and admission interest.
1.2 Problem Statement
The Admission Council needs to coordinate calling activities across
multiple districts, areas, and schools/colleges. Student data is
maintained in Excel files, while faculty members are responsible for
contacting assigned students and recording their responses.

A spreadsheet-only process makes it difficult to: - Control which
faculty member can access which student records. - Track whether each
student has been contacted. - Ensure calling outcomes and remarks are
recorded consistently. - Prevent duplicate or conflicting assignments. -
Monitor faculty-wise progress. - Identify interested students and
students requiring follow-up. - Maintain a reliable history of calling
attempts and administrative changes.

The proposed system will provide a centralized, role-restricted workflow
for these activities.
1.3 Product Goals
- Centralize student enquiry records imported from Excel/CSV.
- Organize records by district, area, school/college, class, and
  course.
- Allow administrators to create and manage faculty accounts.
- Allocate student records to specific faculty members.
- Restrict faculty access to their own assigned records.
- Guide faculty through a controlled, sequential calling workflow.
- Require a calling outcome and remark before the next student is made
  available.
- Allow retry/follow-up handling for unsuccessful or incomplete calls.
- Give administrators visibility into student-level and faculty-level
  progress.
- Provide useful operational reports for the 2026--27 admission
  session.
- Protect student contact information from unauthorized access.
1.4 Non-Goals for the Initial Release
The following are not required for the initial MVP unless separately
approved: - Automatic calling from the website. - Automatic proof that a
phone call connected or was completed. - Automatic call recording or
transcription. - Student self-service admission application portal. -
Fee collection or payment gateway. - Full admission application
processing and document verification. - SMS, WhatsApp, or email
campaigns. - Native Android/iOS applications.

These may be considered in later phases.
2. Users, Roles, and Permissions
2.1 Admin
The Admin is responsible for the overall operation of the system.

Admin capabilities: - Access the Admin Panel. - View system-wide
dashboards and reports. - Import student data using Excel/CSV. - Review
import validation results before confirming an import. - Manage
district, area, and school/college master data. - Create, edit, disable,
and reactivate faculty accounts. - Reset faculty passwords through a
secure process. - Assign and reassign student records. - View all
student records and assignment details. - View calling status, remarks,
call attempts, and follow-up information. - Monitor faculty-wise
progress and activity. - Export authorized reports. - Review audit
history. - Resolve exceptional assignment or workflow issues.
2.2 Faculty
Faculty members perform admission enquiry calling for the student
records assigned to them.

Faculty capabilities: - Log in using their registered email and
password. - View their own dashboard. - View only student records
assigned to their account. - View the next eligible student in the
calling queue. - Open the student's mobile number through the device
dialer. - Select a calling result after attempting contact. - Enter
remarks about the conversation or call outcome. - Set a follow-up
requirement and date where applicable. - Submit the calling result. -
View their own calling history and performance.

Faculty restrictions: - Cannot view another faculty member's assigned
records. - Cannot view the complete system-wide student database. -
Cannot create or manage faculty accounts. - Cannot allocate or reassign
student records. - Cannot change district, area, school, class, or
course master data. - Cannot bypass the required calling-result
submission to access the next student. - Cannot access Admin APIs or
Admin pages. - Cannot export all student data unless a separate
permission is explicitly granted.
2.3 Permission Principles
- Permissions must be enforced by the backend, not only by hiding
  frontend pages or buttons.
- The server must identify the logged-in user from a verified
  authentication session/token.
- Faculty access must be scoped to the authenticated faculty member's
  active assignments.
- A faculty-supplied faculty ID or student ID must never be trusted
  without server-side authorization checks.
- Unauthorized access attempts must be rejected and logged where
  appropriate.
- Admin actions that affect assignments, accounts, imports, or student
  data should be auditable.
3. Information Architecture and Main Modules
3.1 Admin Panel Navigation
The Admin Panel should include:
1. Dashboard
2. District Management
3. Area Management
4. School/College Management
5. Student Management
6. Excel/CSV Import
7. Faculty Management
8. Student Allocation
9. Calling Monitoring
10. Follow-up Management
11. Reports & Analytics
12. Import History
13. Audit Logs
14. Settings / Profile
3.2 Faculty Panel Navigation
The Faculty Panel should include:
1. Dashboard
2. Calling Workspace
3. My Assigned Students
4. My Calling History
5. Interested Students
6. Follow-up Students
7. My Performance
8. My Profile
The Faculty Panel should prioritize the calling workspace and make the
next required action easy to identify.
4. Functional Requirements -- Admin Panel
4.1 Admin Authentication
FR-ADM-001: The system shall provide a secure Admin login.

FR-ADM-002: Only users with the Admin role shall be allowed to
access Admin routes and APIs.

FR-ADM-003: The system shall support secure logout.

FR-ADM-004: Passwords shall be stored as secure password hashes and
shall never be stored or displayed in plain text.

FR-ADM-005: The system should support secure password reset or
credential rotation.
4.2 Admin Dashboard
The Admin Dashboard shall display system-wide summary information,
including: - Total student records. - Total districts. - Total areas. -
Total schools/colleges. - Total active faculty members. - Total assigned
student records. - Total pending records. - Total records with a
submitted calling result. - Interested students. - Not interested
students. - Students requiring follow-up. - Students with no answer,
busy, switched off, or network issue outcomes.

The dashboard should provide filters such as: - Session. - District. -
Area. - School/college. - Class. - Course. - Faculty. - Assignment
status. - Calling result. - Date range.

Dashboard values must be calculated from stored records and should not
use hard-coded sample figures.
4.3 District Management
FR-ADM-010: Admin shall be able to add, view, edit, and deactivate
district records.

FR-ADM-011: District names shall be stored in a consistent format to
avoid duplicate spellings.

FR-ADM-012: District records shall be available for area and student
organization.

The product should support all districts required by the Admission
Council. The initial district master data may be entered by Admin or
loaded through an approved master-data import.
4.4 Area Management
FR-ADM-020: Admin shall be able to add, view, edit, and deactivate
areas.

FR-ADM-021: Every area shall be associated with a district.

FR-ADM-022: Admin shall be able to filter areas by district.

FR-ADM-023: The system shall prevent accidental duplicate area
entries within the same district, subject to approved naming rules.
4.5 School/College Management
FR-ADM-030: Admin shall be able to add, view, edit, and deactivate
school/college records.

FR-ADM-031: Each school/college shall be associated with a district
and area.

FR-ADM-032: Admin shall be able to search and filter
schools/colleges by district and area.

FR-ADM-033: Student records should reference a school/college record
where a matching master record exists.
4.6 Student Management
FR-ADM-040: Admin shall be able to view all authorized student
records.

FR-ADM-041: Admin shall be able to search and filter student records
by: - District. - Area. - School/college. - Class. - Course. - Student
name, if available. - Mobile number. - Import batch. - Assignment
status. - Faculty. - Calling result.

FR-ADM-042: Admin shall be able to view the student's assignment and
calling history.

FR-ADM-043: Admin shall be able to correct permitted student data
fields, with changes recorded in audit history.

FR-ADM-044: The system should identify possible duplicate student
records using agreed matching rules, such as mobile number combined with
school, class, course, and session. A mobile number alone should not
automatically be treated as a unique student identity because family
members may share a number.

FR-ADM-045: Student records should be associated with the 2026--27
session and should support future sessions without mixing their records.
4.7 Excel/CSV Import
Excel import is a core Admin feature.
4.7.1 Supported Input
- .xlsx and .csv files should be supported in the initial release.
- The system should provide a downloadable sample/template file.
- The system should explain the expected column names and accepted
  values.
4.7.2 Recommended Student Import Fields
Required or conditionally required fields:
  Field                   Description             Requirement
  District                Student's district      Required

  Area                    Area within district    Required

  School/College Name     Institution name        Required

  Class                   10 or 12                Required

  Course                  Biology, Maths, Arts,   Required for Class 12;
Commerce, etc.          configurable for Class
10

  Student Mobile Number   Contact number          Required

  Student Name            Student's name          Strongly recommended
Session                 Admission session       Required or defaulted
to 2026--27
The product team may approve additional columns later, such as alternate
mobile number, remarks, or source reference.
4.7.3 Import Workflow
FR-ADM-050: Admin shall be able to upload an Excel/CSV file.

FR-ADM-051: The system shall read the uploaded file and map
recognized columns.

FR-ADM-052: The system shall validate file type, headers, row
structure, required fields, class, course, district, area, school, and
mobile-number format.

FR-ADM-053: The system shall show an import preview before saving
records.

FR-ADM-054: The preview shall summarize: - Total rows detected. -
Valid rows. - Invalid rows. - Potential duplicates. - Missing required
values. - Validation errors with row numbers.

FR-ADM-055: Admin shall be able to cancel the import or confirm it
after reviewing the preview.

FR-ADM-056: Only valid and confirmed records shall be imported,
according to the selected import policy.

FR-ADM-057: The system shall create an import-batch record
containing file name, uploader, date/time, row counts, and import
status.

FR-ADM-058: Admin shall be able to review previous import batches.

FR-ADM-059: The system should support a clear duplicate-handling
policy: skip, update, or flag for review. The default should be to flag
potential duplicates rather than silently overwrite existing records.

FR-ADM-060: Import failure shall not leave a partially imported
batch without a clear status and reconciliation information.
4.7.4 Import Error Handling
Examples of validation errors: - Missing district. - Area does not
belong to the selected district. - Missing school/college. - Invalid
class value. - Class 12 course missing. - Unsupported course value. -
Invalid mobile number. - Missing required column. - Duplicate or
potentially conflicting record.

The Admin shall be able to download or review an error report to correct
the source file.
4.8 Faculty Management
FR-ADM-070: Admin shall be able to create faculty accounts.

FR-ADM-071: Faculty account fields should include: - Faculty name. -
Email address. - Mobile number. - Account status. - Assigned
district/area information. - Account creation date. - Created-by Admin
reference.

FR-ADM-072: Admin shall be able to edit faculty profile information.

FR-ADM-073: Admin shall be able to activate, deactivate, or suspend
a faculty account.

FR-ADM-074: Admin shall be able to initiate a secure password reset.

FR-ADM-075: The system shall prevent duplicate faculty email
accounts.

FR-ADM-076: New faculty members should receive a temporary
credential or secure password setup link. The system must require a
password change where temporary credentials are used.

FR-ADM-077: Deactivating a faculty account shall not delete its
historical calling records or audit history.
4.9 Student Allocation and Reassignment
FR-ADM-080: Admin shall be able to assign student records to a
faculty member.

FR-ADM-081: Admin shall be able to allocate records by district,
area, school/college, class, course, or manually selected student
records.

FR-ADM-082: The allocation interface shall show the number of
records selected and the number already assigned.

FR-ADM-083: The system shall prevent conflicting active assignments
for the same student and session unless an authorized reassignment
process is used.

FR-ADM-084: Admin shall be able to reassign records from one faculty
member to another.

FR-ADM-085: Reassignment shall preserve previous assignment and
calling history.

FR-ADM-086: Admin shall be able to see assigned, pending,
in-progress, attempted, and completed counts for each faculty member.

FR-ADM-087: The system should support the operational rule of one
area being assigned to one faculty member, while also supporting
multiple faculty members in one area if Admin explicitly chooses that
allocation model.

FR-ADM-088: The system should support partial allocations; for
example, assigning 100 selected records from an area rather than every
record in that area.
4.10 Calling Monitoring
FR-ADM-090: Admin shall be able to view the calling status of every
student record.

FR-ADM-091: Admin shall be able to view which faculty member is
responsible for each assigned student.

FR-ADM-092: Admin shall be able to view calling results, remarks,
attempt count, follow-up dates, and timestamps.

FR-ADM-093: Admin shall be able to filter calling records by
faculty, district, area, school, class, course, status, and date range.

FR-ADM-094: Admin shall be able to identify records that have not
yet received a calling result.

FR-ADM-095: Admin shall be able to identify records requiring
follow-up or retry.

FR-ADM-096: Admin shall be able to review a student's full
calling-attempt history.

FR-ADM-097: Admin may resolve exceptional workflow cases, such as
unlocking or reassigning a stuck record, with an audit entry explaining
the action.
4.11 Reports and Analytics
The system shall provide operational reports such as:

Overall reports - Total student records. - Total assigned records. -
Total pending records. - Total attempted records. - Total interested
students. - Total not interested students. - Total follow-up students. -
Total unsuccessful contact attempts.

Faculty-wise reports - Faculty name. - Assigned records. - Attempted
records. - Pending records. - Interested students. - Not interested
students. - Follow-up required. - Last activity. - Completion
percentage.

Geographical reports - District-wise student count. - Area-wise
student count. - School/college-wise student count. - Class-wise
count. - Course-wise count.

Calling reports - Calling result distribution. - Attempt counts. -
Follow-up due list. - Date-wise calling activity. - Students with
repeated unsuccessful attempts.

FR-ADM-100: Admin shall be able to filter reports and export
permitted report data to Excel/CSV.

FR-ADM-101: Reports shall clearly distinguish attempted calls,
successful conversations where manually reported, interested enquiries,
and confirmed admissions. Interest must not be treated as a confirmed
admission.
4.12 Audit Logs
The system should record important administrative and workflow events,
including: - Faculty account creation and status changes. - Student
import and import confirmation. - Student data corrections. - Student
allocation and reassignment. - Admin unlock actions. - Faculty
calling-result submissions and corrections. - Changes to follow-up
dates. - Authentication/security events where appropriate.

Audit records should include actor, action, affected record, timestamp,
and relevant before/after values where appropriate.
5. Functional Requirements -- Faculty Panel
5.1 Faculty Authentication
FR-FAC-001: Faculty shall log in using their registered email and
password.

FR-FAC-002: Only active Faculty accounts shall be able to access the
Faculty Panel.

FR-FAC-003: Faculty shall be able to log out securely.

FR-FAC-004: Faculty shall be able to change their password through a
secure process.

FR-FAC-005: Faculty shall not be able to access Admin routes or
APIs.
5.2 Faculty Dashboard
The Faculty Dashboard shall show: - Total assigned students. - Pending
students. - Students with submitted calling results. - Interested
students. - Not interested students. - Follow-up required. -
Unsuccessful contact attempts. - Today's activity, where applicable. -
Overall completion percentage.

All counts shall be restricted to the logged-in faculty member's
records.
5.3 Assigned Student List
FR-FAC-010: Faculty shall be able to view only records assigned to
their account.

FR-FAC-011: The assigned-student list shall support permitted
filters such as school, class, course, and calling status.

FR-FAC-012: Faculty shall be able to view student details needed for
admission enquiry calling.

FR-FAC-013: Faculty shall not be able to retrieve another faculty
member's records by changing a URL, query parameter, or API request.

FR-FAC-014: The system shall clearly identify the next student
requiring action.
5.4 Calling Workspace
The Calling Workspace is the primary Faculty workflow.

The student information displayed should include: - Student name, if
available. - Student mobile number. - District. - Area. -
School/college. - Class. - Course, where applicable. - Assignment
information. - Previous calling history, subject to the approved
workflow and permissions.

FR-FAC-020: The Faculty Panel shall present one next eligible
student at a time in the sequential workflow.

FR-FAC-021: The Faculty Panel shall provide a call action that opens
the device's phone dialer using the student's mobile number.

FR-FAC-022: The system shall make it clear that opening the dialer
does not prove that a call was connected or completed.

FR-FAC-023: After attempting contact, faculty shall select a calling
result.

FR-FAC-024: Faculty shall enter a remark before submitting the
result. The system may define minimum remark requirements by result
type.

FR-FAC-025: Faculty shall not be able to access the next student in
the sequential queue until the current student's result has been
successfully submitted, except through an authorized Admin override.

FR-FAC-026: The backend shall validate the assignment state before
accepting a result.

FR-FAC-027: The system shall prevent duplicate submissions caused by
repeated clicks or concurrent browser tabs.
5.5 Calling Result Categories
The initial calling result options should include:
1. Interested.
2. Not Interested.
3. No Answer.
4. Busy.
5. Switched Off.
6. Network Issue.
7. Wrong Number.
8. Call Back Required.
The system should allow the Admin to manage the result categories later,
subject to consistent reporting rules.
5.6 Remarks and Follow-up
FR-FAC-030: Faculty shall be able to enter remarks describing the
student's response and relevant conversation details.

FR-FAC-031: Faculty shall be able to mark a student for follow-up.

FR-FAC-032: Faculty shall be able to select a follow-up date where
required.

FR-FAC-033: The system shall show follow-up records in a dedicated
list.

FR-FAC-034: Follow-up records shall remain visible until the next
required action is completed or an authorized user closes them.

FR-FAC-035: Faculty shall be able to view previous call attempts for
their assigned students.

FR-FAC-036: Any correction to a previously submitted result shall be
recorded in the audit/history system.
5.7 Sequential Queue and Exception Handling
The system shall use an assignment workflow with controlled states.

Recommended states: - Pending. - In Progress. - Result Submitted. -
Follow-up Pending. - Retry Required. - Completed. - Reassigned. -
Cancelled/Invalid, where approved by Admin.

Recommended flow: 1. Faculty opens the Calling Workspace. 2. Backend
identifies the next eligible assigned record. 3. The record is claimed
or marked In Progress. 4. Faculty reviews the record and attempts the
call. 5. Faculty selects the result and enters remarks. 6. Faculty
submits the result. 7. Backend validates and saves the result. 8. The
system unlocks the next eligible student.

Important exception: No Answer, Busy, Switched Off, Network Issue,
and similar outcomes should not permanently block the faculty member.
After a valid result and remark are saved, the next student may be
unlocked while the current record is marked Retry Required or Follow-up
Pending according to the selected outcome and business rules.

The system should not treat every attempted record as successfully
contacted. Reports must distinguish an attempted call from a
conversation.
5.8 Faculty Calling History and Performance
FR-FAC-040: Faculty shall be able to view their own submitted
calling history.

FR-FAC-041: Faculty shall be able to filter their history by date,
school, class, course, and result.

FR-FAC-042: Faculty shall be able to view their own performance
summary.

FR-FAC-043: Faculty shall not be able to view another faculty
member's performance or history.
6. Student Data Organization and Filtering
6.1 Data Hierarchy
The primary geographical and institutional hierarchy shall be:

District → Area → School/College → Student

Student academic classification shall be:

Class → Course/Stream

Examples: - Class 10 -- General. - Class 12 -- Biology. - Class 12 --
Maths. - Class 12 -- Arts. - Class 12 -- Commerce.

Additional Class 12 courses/streams may be configured according to the
data supplied by the Admission Council.
6.2 Cascading Filters
The system shall provide dependent filters: 1. Select district. 2. Load
areas belonging to the selected district. 3. Select area. 4. Load
schools/colleges belonging to the selected area. 5. Select
school/college. 6. Select class. 7. If Class 12 is selected, show
applicable course/stream options. 8. Display matching student records.

Admin shall have system-wide access to these filters. Faculty filters
shall operate only within the faculty member's assigned records.
6.3 Data Consistency
- District, area, and school names should use normalized master
  records where possible.
- Class values should use approved values such as 10 and 12.
- Course names should use a controlled list or approved aliases.
- Mobile numbers should be stored in a consistent normalized format.
- Mobile numbers should be treated as strings, not numeric values, to
  preserve leading zeros and formatting.
- Student records should include a session identifier.
- The system should preserve the original import-batch reference.
7. Business Rules
7.1 Assignment Rules
1. A student record may have only one active faculty assignment per
   admission session by default.
2. An authorized Admin may reassign a student.
3. Reassignment must preserve historical assignment and calling data.
4. Faculty can access only their own active assignments.
5. An area may be allocated to one faculty or split across multiple
   faculty members according to Admin selection.
6. Admin may allocate a selected subset of records rather than the
   entire area.
7.2 Calling Rules
1. A faculty member must submit a result and remark for the current
   student before moving to the next student.
2. The next student must be selected by the backend, not by trusting a
   client-supplied student ID.
3. No Answer, Busy, Switched Off, and Network Issue outcomes may
   release the next student after valid submission, while preserving
   retry/follow-up status.
4. Interested and Not Interested are enquiry outcomes, not final
   admission outcomes.
5. Each call attempt should be recorded separately.
6. The system must preserve the time, faculty member, result, and
   remarks for each submitted attempt.
7. An Admin override must be auditable.
8. A faculty member should not be able to claim the same record from
   multiple sessions or tabs simultaneously.
7.3 Duplicate Rules
1. The system shall flag likely duplicate student records during
   import.
2. Duplicate handling must be visible to Admin.
3. The default import behavior should not silently overwrite an
   existing student record.
4. Duplicate matching should consider the session and available
   identity fields, not mobile number alone.
7.4 Admission Status Rules
The system should distinguish: - Calling Pending. - Calling Attempted. -
Interested. - Not Interested. - Follow-up Required. - Counselling
Required. - Admission In Progress. - Admission Confirmed.

The initial calling result and the later admission conversion status
should be separate fields or related workflows.
8. User Experience Requirements
8.1 General UI
- The application shall be responsive for desktop, laptop, tablet, and
  mobile screens.
- Admin interfaces may prioritize desktop/tablet data management.
- Faculty interfaces shall be optimized for mobile use because calling
  may be performed from a mobile device.
- Navigation labels should be clear and consistent.
- Forms shall provide field-level validation messages.
- Tables shall support pagination, sorting, search, and filters where
  appropriate.
- Loading, empty, success, and error states shall be designed for all
  major workflows.
- Destructive actions shall require confirmation.
- Statuses shall use consistent labels and visual indicators.
- Important actions shall provide clear success or failure feedback.
8.2 Accessibility and Usability
- Controls should have understandable labels.
- Text and controls should have adequate contrast.
- Forms should be usable with keyboard navigation.
- Errors should explain how the user can correct the issue.
- Important status information should not rely on color alone.
8.3 Faculty Calling Experience
The Calling Workspace should: - Keep the student information easy to
read. - Make the call action prominent. - Make calling-result selection
straightforward. - Provide a clear remarks field. - Show whether a
follow-up date is required. - Clearly indicate whether the result has
been saved. - Clearly indicate when the next student becomes
available. - Prevent accidental loss of unsaved remarks.
9. Non-Functional Requirements
9.1 Security
- Use secure authentication and role-based authorization.
- Store passwords using a strong password-hashing algorithm.
- Use HTTPS in production.
- Prefer secure, HTTP-only, same-site cookies for browser
  authentication sessions.
- Apply rate limiting to authentication and sensitive endpoints.
- Validate and sanitize all input on the server.
- Protect against common web vulnerabilities, including injection,
  cross-site scripting, cross-site request forgery where applicable,
  and insecure direct object references.
- Enforce faculty record ownership on every relevant API request.
- Restrict access to uploaded files.
- Do not expose password hashes, session secrets, or unnecessary
  student information in API responses.
- Keep audit logs for sensitive actions.
- Provide a secure account deactivation and password-reset process.
9.2 Privacy and Student Data Protection
Student mobile numbers and enquiry information are personal data.

The system should: - Collect and process only information required for
admission enquiry operations. - Restrict student information to
authorized users. - Use student contact details only for approved
admission-related purposes. - Define who is authorized to upload, view,
export, and correct records. - Define a data retention and deletion
policy for old sessions. - Avoid exposing full student numbers in
unnecessary dashboard or report views. - Keep exports
permission-controlled and auditable. - Follow applicable Indian
data-protection and telecom requirements and the institution's approved
calling policy. - Provide an appropriate process for handling requests
to correct or remove data where applicable.
9.3 Performance
- Common dashboard and list views should load within an acceptable
  time under expected usage.
- Student lists should use server-side pagination and filtering.
- Excel imports should support the expected file sizes and provide
  clear progress/status feedback.
- Large imports should be processed in a controlled way to avoid
  request timeouts.
- Database indexes should support common filters and assignment
  lookups.
9.4 Reliability and Data Integrity
- A submitted calling result must be saved reliably.
- Duplicate result submissions should be prevented or safely handled.
- Import operations should have a clear success, partial-success, or
  failure state.
- Reassignment must not erase historical calling records.
- Regular database backups should be configured.
- The system should provide a recovery process for failed imports and
  accidental administrative changes.
9.5 Scalability
The system should support adding more districts, areas, schools,
students, and faculty members without requiring a redesign of the core
workflow.
9.6 Browser Support
The application should support current versions of commonly used
browsers, including Chrome, Edge, Firefox, and Safari where practical.
10. Notifications and Live Updates
For the initial release: - The Faculty Panel should show updated
assignment and calling status when data is refreshed. - The Admin Panel
should reflect submitted calling results after refresh or a short
polling interval.

Future enhancement: - Real-time updates through WebSocket/Socket.IO. -
Notifications for newly assigned students. - Follow-up reminders. -
Alerts for overdue follow-ups. - Alerts for faculty inactivity or
unusually low progress, subject to approved operational policy.
11. External Integrations
11.1 Excel/CSV
The system shall support Excel/CSV import and report export.
11.2 Device Phone Dialer
The initial calling workflow shall open the device phone dialer using a
supported telephone link.

This does not verify call connection, duration, or completion.
11.3 Cloud Telephony -- Future Scope
A later version may integrate an approved telephony provider to
support: - Click-to-call from a browser. - Call connection status. -
Call duration. - Provider call identifiers. - Call outcome
synchronization.

Any such integration must follow applicable consent, privacy, telecom,
and institutional policies. Call recording should not be enabled without
a separately approved legal and operational basis.
12. Suggested Data Entities
The following are logical product entities. The final database schema
will be defined in the separate Technical PRD.
12.1 User
- User ID.
- Name.
- Email.
- Mobile.
- Password hash.
- Role.
- Account status.
- Created by.
- Created date.
- Updated date.
12.2 District
- District ID.
- District name.
- Status.
12.3 Area
- Area ID.
- Area name.
- District reference.
- Status.
12.4 School/College
- Institution ID.
- Institution name.
- District reference.
- Area reference.
- Status.
12.5 Student
- Student ID.
- Student name, if available.
- Mobile number.
- District reference.
- Area reference.
- Institution reference.
- Class.
- Course/stream.
- Session.
- Import-batch reference.
- Created and updated dates.
12.6 Assignment
- Assignment ID.
- Student reference.
- Faculty reference.
- Assigned by.
- Assignment date.
- Assignment state.
- Claim/lock information.
- Completion date.
- Reassignment history reference, where applicable.
12.7 Call Attempt / Call Log
- Call log ID.
- Student reference.
- Assignment reference.
- Faculty reference.
- Attempt number.
- Calling result.
- Remarks.
- Follow-up required.
- Follow-up date.
- Submission timestamp.
- Correction/history reference, where applicable.
12.8 Import Batch
- Import-batch ID.
- File name.
- Uploaded by.
- Upload timestamp.
- Total rows.
- Valid rows.
- Invalid rows.
- Duplicate rows.
- Import status.
- Error report reference.
12.9 Audit Event
- Event ID.
- Actor.
- Action.
- Affected entity and record.
- Timestamp.
- Before/after values where appropriate.
- Reason or note where required.
13. Key User Journeys
13.1 Admin Imports Student Data
1. Admin logs in.
2. Admin opens Excel/CSV Import.
3. Admin downloads the template if required.
4. Admin uploads the student file.
5. System validates headers and rows.
6. System displays valid, invalid, and potential duplicate records.
7. Admin reviews the preview and resolves or accepts the import policy.
8. Admin confirms the import.
9. System saves the valid records and creates an import-batch history
   entry.
10. Imported records become available for allocation.
13.2 Admin Creates Faculty and Assigns Students
1. Admin opens Faculty Management.
2. Admin creates a faculty account.
3. System creates the account with a secure initial credential process.
4. Admin opens Student Allocation.
5. Admin filters records by district, area, school, class, or course.
6. Admin selects the records.
7. Admin selects the faculty member.
8. System validates that the records do not have conflicting active
   assignments.
9. Admin confirms allocation.
10. Assigned records become visible in the selected faculty member's
    account.
13.3 Faculty Completes a Calling Attempt
1. Faculty logs in.
2. Faculty sees their dashboard and pending workload.
3. Faculty opens Calling Workspace.
4. System returns the next eligible assigned student.
5. Faculty reviews the student's details.
6. Faculty opens the mobile dialer and attempts contact.
7. Faculty selects the appropriate result.
8. Faculty enters remarks.
9. Faculty sets a follow-up date if required.
10. Faculty submits the result.
11. Backend validates the faculty's assignment and current queue state.
12. System stores the call attempt and updates assignment status.
13. System makes the next eligible student available.
14. Admin can view the submitted result and activity.
13.4 Admin Monitors Faculty Progress
1. Admin opens Calling Monitoring or Reports.
2. Admin selects a faculty member, district, area, or date range.
3. System displays assigned, pending, attempted, interested, not
   interested, and follow-up counts.
4. Admin opens an individual student record.
5. Admin reviews the calling history, remarks, and follow-up status.
6. Admin takes an authorized action if correction or reassignment is
   needed.
7. System records the administrative action in audit history.
13.5 Faculty Handles an Unsuccessful Contact
1. Faculty opens the next assigned student.
2. Faculty attempts the call.
3. Student does not answer, is busy, switched off, or the network
   fails.
4. Faculty selects the corresponding result and enters a remark.
5. Faculty selects follow-up/retry if required.
6. Faculty submits the result.
7. System records the attempt and releases the next eligible student.
8. The unsuccessful record remains available in the follow-up/retry
   list.
14. Acceptance Criteria
The initial release shall be considered functionally acceptable when the
following conditions are met.
14.1 Authentication and Access
- Admin can log in and access Admin features.
- Faculty can log in and access Faculty features.
- Faculty cannot access Admin pages or APIs.
- Faculty cannot retrieve another faculty member's records by changing
  request parameters or record IDs.
- Disabled faculty accounts cannot continue accessing protected
  features.
14.2 Import
- Admin can upload a supported Excel/CSV file.
- The system validates expected columns and row values.
- Invalid records are identified with useful error information.
- Potential duplicates are flagged according to the approved rules.
- Admin can review a preview before confirming.
- A confirmed import creates student records and an import-batch
  history entry.
- A failed import has a clear status and does not silently corrupt
  existing records.
14.3 Allocation
- Admin can assign selected student records to a faculty member.
- Assigned records appear in that faculty member's panel.
- Unassigned records do not appear in a faculty member's calling
  queue.
- Conflicting active assignments are prevented or require an
  authorized reassignment process.
- Reassignment preserves historical data.
14.4 Calling Workflow
- Faculty sees only their own assigned records.
- The system presents one next eligible student at a time in
  sequential mode.
- Faculty can open the phone dialer for the displayed mobile number.
- Faculty must select a result and enter a remark before submitting.
- Faculty cannot open the next student before successful submission,
  except through an authorized override.
- No Answer/Busy/Network Issue outcomes can be submitted without
  permanently blocking the queue.
- Each attempt is stored with faculty, student, result, remark, and
  timestamp.
- Repeated clicks or concurrent tabs do not create conflicting
  submissions.
14.5 Admin Monitoring
- Admin can view student-level calling status and remarks.
- Admin can view faculty-wise progress.
- Admin can identify pending, attempted, interested, not interested,
  and follow-up records.
- Admin can inspect a student's calling history.
- Admin can export permitted reports.
14.6 Usability and Security
- Core pages are responsive.
- Forms provide validation and error feedback.
- Sensitive student data is restricted to authorized users.
- Important administrative changes are auditable.
- The system uses secure authentication and production HTTPS.
15. MVP Scope and Release Priorities
15.1 Must Have -- MVP
- Admin and Faculty login.
- Role-based authorization.
- Faculty account creation and management.
- District, area, and school/college organization.
- Excel/CSV upload, validation, preview, and confirmation.
- Student record management.
- Faculty-wise student allocation.
- Faculty-only assigned-record visibility.
- Sequential calling workspace.
- Manual mobile dialer action.
- Calling result and remarks submission.
- Follow-up/retry status.
- Admin calling monitoring.
- Basic dashboard and reports.
- Import history.
- Basic audit history.
- Responsive Faculty Panel.
15.2 Should Have -- First Enhancement
- Advanced dashboard filters.
- Report export.
- Detailed faculty performance reports.
- Follow-up calendar.
- Admin reassignment tools.
- Student duplicate review interface.
- Improved import error downloads.
- Real-time or near-real-time dashboard updates.
- More detailed audit log views.
15.3 Could Have -- Future Enhancements
- Cloud telephony integration.
- Verified call status and duration.
- Approved SMS/WhatsApp notifications.
- Automated follow-up reminders.
- Advanced admission conversion funnel.
- Multi-session comparison reports.
- More granular Admin permissions.
- Additional language support.
16. Risks, Dependencies, and Mitigations
  Risk / Dependency       Potential Impact        Mitigation
  Inconsistent Excel      Import errors           Provide a standard
formats                                         template and column
mapping

  Duplicate student       Duplicate calls and     Flag possible
records                 inaccurate reports      duplicates and require
review

  Shared family mobile    Incorrect duplicate     Use multiple matching
numbers                 detection               fields and Admin review

  Incorrect area/school   Poor filtering and      Maintain master data
names                   allocation              and validation

  Faculty accesses        Student data exposure   Enforce server-side
another user's records                          ownership checks

  Faculty forgets to      Queue remains blocked   Clear save-state
submit results                                  indicators and Admin
exception handling

  Unanswered calls block  Reduced productivity    Allow next student
work                                            after a valid
unsuccessful outcome

  Faculty edits old       Unreliable reports      Preserve call and audit
results without trace                           history

  Dialer opens but call   Incorrect assumption of Label as manually
is not completed        completed calls         reported attempt; use
telephony integration
only if verification is
required

  Large Excel files       Slow imports or         Validate file limits
timeouts                and use controlled
processing

  Faculty account is      Workload remains        Provide reassignment
deactivated             assigned                and historical
preservation
Student data is         Privacy risk            Define retention,
retained unnecessarily                          access, and deletion
policies
17. Assumptions and Open Decisions
The following assumptions are used for this initial PRD and must be
confirmed before final design and implementation:
1. The product will initially support two primary roles: Admin and
   Faculty.
2. The initial session is 2026--27.
3. Student data will be imported by Admin from Excel/CSV.
4. The recommended Excel template includes student name and mobile
   number, in addition to district, area, school/college, class,
   course, and session.
5. Class 10 will normally use a General/Not Applicable course value;
   Class 12 will use approved streams such as Biology, Maths, Arts, and
   Commerce.
6. Admin can allocate one area to one faculty member or split an area
   across multiple faculty members.
7. The default rule is one active faculty assignment per student per
   session.
8. Faculty will make calls manually using a device dialer in the MVP.
9. A dialer launch is not proof of a completed call.
10. Faculty must submit a calling result and remark before proceeding to
    the next student.
11. Unsuccessful contact outcomes may release the next student while
    retaining a retry/follow-up requirement.
12. Admin can view all student records and calling activity.
13. Faculty can view only their own assigned records.
14. Interested enquiry and confirmed admission are separate business
    statuses.
15. The exact list of districts, areas, schools, course names, import
    size limits, and data-retention period will be confirmed by the
    Admission Council.
Decisions to Confirm
- Is student name guaranteed to be present in every Excel file?
- Will each area be assigned to exactly one faculty member, or can an
  area be divided among multiple faculty members?
- Should all unsuccessful outcomes automatically create a follow-up,
  or only selected outcomes?
- What is the approved number of calling attempts before a record is
  marked unreachable/closed?
- Can Admin edit a faculty-submitted calling result, or should Admin
  only add a correction note?
- Who can export student mobile numbers?
- What is the approved retention period for student records after the
  2026--27 session?
- Are additional roles, such as Super Admin or Admission Manager,
  required?
- What is the expected maximum number of student records per import
  and overall?
18. Definition of Done
The initial product release is ready for operational pilot when:
1. Admin can securely log in.
2. Admin can import and validate the approved student Excel template.
3. Admin can create faculty accounts.
4. Admin can allocate student records by district/area/school or manual
   selection.
5. Faculty can securely log in.
6. Faculty can see only assigned records.
7. Faculty can complete the sequential calling workflow.
8. Calling results and remarks are saved and visible to Admin.
9. Unsuccessful calls can be tracked for retry/follow-up without
   blocking the entire queue.
10. Admin can monitor faculty progress and student outcomes.
11. Core reports and import history are available.
12. Security, authorization, backup, and audit requirements have been
    tested.
13. The system has passed a pilot test using representative Excel files
    and multiple faculty accounts.
19. Product Success Metrics
The Admission Council may use the following metrics to evaluate the
system:
- Percentage of imported records passing validation.
- Percentage of student records successfully allocated.
- Percentage of assigned records with a submitted calling result.
- Number of pending records by district and area.
- Number of interested enquiries.
- Number of follow-ups completed.
- Average number of attempts per student.
- Faculty-wise workload completion.
- Number of duplicate records identified and resolved.
- Number of confirmed admissions originating from tracked enquiries,
  if admission conversion data is later integrated.
Metrics should be interpreted carefully. A high number of attempted
calls does not necessarily mean a high number of successful
conversations or admissions.
End of Document

This DOC-PRD defines product behavior, user roles, workflows,
functional requirements, business rules, acceptance criteria, and MVP
scope. UI design decisions and implementation-level architecture, API
contracts, and final database schema will be documented separately in
design-prd.md and tech-prd.md.