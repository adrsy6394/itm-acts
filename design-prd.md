ITM Admission Council Session 2026--27
Design Requirements Document (DESIGN-PRD)
Project: ITM Admission Council -- Admission Enquiry & Faculty
Calling Management System
Document version: 1.0
Status: Initial design direction
Reference: User-provided website design image
1. Design Vision
Create a modern, professional, easy-to-use web application for the ITM
Admission Council. The Admin and Faculty panels should follow the visual
direction of the supplied reference image: deep navy backgrounds,
layered blue sections, clean white content surfaces, rounded cards, and
orange primary action buttons.

The reference image is a promotional/landing-page design. Its visual
language should be adapted into a functional dashboard product rather
than copied as a landing page. The application must prioritize clarity,
data readability, fast navigation, and efficient student calling.
2. Visual Direction
2.1 Overall Style
- Modern SaaS dashboard aesthetic.
- Professional institutional look suitable for an admission management
  system.
- Strong contrast between dark blue navigation areas and light working
  surfaces.
- Rounded cards and panels with subtle borders/shadows.
- Spacious layouts with clear visual hierarchy.
- Minimal decoration on data-heavy screens.
- Use blue layered shapes or curved sections selectively, mainly on
  login and overview screens.
2.2 Reference-Inspired Color Palette
  Purpose                 Suggested Color
  Primary navy            #063B5B
Deep navy               #032F4B
Main blue               #087FC1
Bright blue accent      #35B8F2
Light blue surface      #EAF7FD
Primary orange action   #FF8A00
Main background         #F5F9FC
White cards             #FFFFFF
Main text               #142B3A
Muted text              #718391
Border                  #DCE7EE
Success                 #198754
Warning                 #E6A23C
Error                   #D64545

Orange should be reserved mainly for primary actions such as Login,
Import, Assign, Save Result, and Confirm. Blue should remain the
dominant brand and navigation color.
3. Typography and UI Elements
- Use a clean sans-serif font such as Inter.
- Use bold, clear page headings and medium-weight section headings.
- Keep table and form text compact but readable.
- Use consistent spacing, border radius, and icon sizes.
- Use simple outline icons.
- Buttons should have clear labels and visible hover, focus, disabled,
  and loading states.
- Status labels should use text plus color; color alone must not
  communicate status.
Suggested component styling: - Cards: white background, 12--16px radius,
subtle border/shadow. - Primary buttons: orange background with white
text. - Secondary buttons: white or light-blue background with navy
text. - Inputs: white background, light border, clear focus ring in
blue. - Tables: white surface, subtle row separators, compact but
comfortable spacing. - Sidebar: deep navy with white text and
bright-blue active navigation state.
4. Application Layout
4.1 Shared Dashboard Shell
Both panels should use a consistent application shell:
- Left navigation sidebar.
- Top header with page title, breadcrumbs where useful, notifications
  if enabled, and user profile menu.
- Main content area with a light background.
- Responsive sidebar that collapses on smaller screens.
- Consistent page spacing and reusable cards, tables, filters, and
  forms.
4.2 Admin Layout
The Admin Panel should feel like a full control center.

Sidebar navigation: - Dashboard - Students - Excel Import - Districts &
Areas - Schools/Colleges - Faculty - Allocation - Calling Monitoring -
Follow-ups - Reports - Audit Logs - Settings

The Admin dashboard should use summary cards, charts, and recent
activity sections. Data-heavy pages should prioritize filters and tables
over decorative graphics.
4.3 Faculty Layout
The Faculty Panel should be simpler and task-focused.

Sidebar navigation: - Dashboard - Calling Workspace - My Students -
Calling History - Interested Students - Follow-ups - My Performance -
Profile

The Calling Workspace should be visually prominent and easy to use on
mobile devices. Avoid unnecessary navigation or distractions during
calling.
5. Key Screen Design Requirements
5.1 Login Screen
- Use a split-screen composition inspired by the reference.
- One side may use a deep navy/blue branded panel with ITM Admission
  Council name and a short welcome message.
- The other side should contain a clean white login card.
- Use orange for the Login action.
- Provide clear email/password fields, password visibility control,
  and validation feedback.
- Admin and Faculty may use the same login screen with role-based
  routing after authentication.
5.2 Admin Dashboard
Display summary cards for: - Total Students - Total Faculty - Assigned
Students - Pending Calls - Attempted Calls - Interested Students -
Follow-ups Required

Below the summary cards, include: - Calling progress chart. -
Faculty-wise performance summary. - District/area-wise student
distribution. - Recent import and calling activity.

Use navy headings, light-blue chart accents, white cards, and orange
only for important actions or highlights.
5.3 Excel Import
- Provide a clear upload area with drag-and-drop and browse options.
- Show accepted formats and template download.
- Present import validation results in a readable summary.
- Use clear success, warning, and error states.
- Show invalid rows and reasons in a table.
- Make the final Import/Confirm action prominent in orange.
5.4 Faculty Management and Allocation
- Use searchable, filterable tables.
- Show faculty status and assigned workload with compact status
  indicators.
- Use clear create/edit forms.
- Allocation screens should show selected faculty, selected
  area/filters, and record count before confirmation.
- Use a confirmation step before changing or reassigning records.
5.5 Calling Monitoring
- Provide filters for faculty, district, area, school, class, course,
  result, and date.
- Use a table with student, school, faculty, calling result, last
  attempt, and follow-up status.
- Allow Admin to open a detail view containing remarks and call
  history.
- Keep important statuses easy to scan.
5.6 Faculty Dashboard
Show: - Assigned Students - Completed/Attempted - Pending - Interested -
Follow-up Required - Today's Progress

Use a simple layout with one clear primary action: Start Calling or
Continue Calling.
5.7 Faculty Calling Workspace
This is the highest-priority Faculty screen.

The screen should display: - Progress indicator, such as "Student 12 of
100". - Student name and mobile number. - District, area,
school/college, class, and course. - Prominent Call button. - Calling
result selector. - Remarks field. - Follow-up checkbox/date when
applicable. - Save Result button. - Clear saved/unsaved state and
next-student indication.

The student information should be grouped in a clean white card. Use
orange for the main Call or Save action and blue for progress and
secondary information.

The interface must communicate that a result and remark are required
before the next student becomes available. For unsuccessful outcomes,
show that the record has been saved for retry/follow-up while allowing
the next student to be opened according to the product rules.
5.8 Tables, Filters, and Detail Views
- Keep table headers visually distinct.
- Use pagination for long lists.
- Keep filters grouped above the table.
- Use responsive overflow or card-list presentation on narrow screens.
- Mask mobile numbers in views where full numbers are not required.
- Detail views should show student information, assignment
  information, call attempts, remarks, and follow-up history in a
  clear sequence.
6. Responsive Design
Desktop
- Full sidebar and multi-column dashboard cards.
- Wide tables and charts.
- Filters may appear in a horizontal toolbar or filter panel.
Tablet
- Collapsible sidebar.
- Two-column summary cards where space allows.
- Tables should remain readable with horizontal scrolling if
  necessary.
Mobile
- Collapsed navigation or drawer.
- Single-column cards.
- Calling Workspace optimized for touch.
- Large call and save buttons.
- Form controls with comfortable touch targets.
- Avoid dense multi-column tables; use stacked records or responsive
  cards.
Faculty calling is expected to happen frequently on mobile, so mobile
usability is a core requirement rather than an optional enhancement.
7. Interaction and Feedback
- Show loading indicators during import, saving, and data fetching.
- Show success messages after successful imports, assignments, and
  calling-result submissions.
- Show actionable validation errors near the relevant field.
- Confirm destructive or high-impact actions.
- Disable Save while a request is being submitted to prevent duplicate
  actions.
- Clearly distinguish Pending, In Progress, Attempted, Interested, Not
  Interested, Follow-up, and Completed states.
- Preserve entered remarks if a recoverable request error occurs.
- Use empty states to explain what the user should do next.
8. Accessibility and Consistency
- Maintain sufficient text/background contrast.
- Use visible keyboard focus states.
- Provide labels for all form controls.
- Do not rely on color alone for calling outcomes.
- Keep button styles and status labels consistent across both panels.
- Use the same spacing, typography, icon, and card system throughout
  the product.
9. Design Priorities
Priority 1 -- Essential - Consistent Admin and Faculty dashboard
shell. - Clear login screen. - Readable Admin tables and filters. -
Simple Excel import flow. - Highly usable Faculty Calling Workspace. -
Responsive mobile Faculty experience.

Priority 2 -- Important - Dashboard charts and activity panels. -
Faculty performance views. - Follow-up calendar/list. - Detailed student
calling history. - Responsive table/card adaptations.

Priority 3 -- Later Enhancement - Advanced visual analytics. -
Real-time activity indicators. - Additional dashboard customization. -
Rich notification center.
10. Design Acceptance Criteria
The design is ready for implementation when:
1. Admin and Faculty panels have a consistent visual identity based on
   the supplied reference.
2. Navy, blue, light surfaces, and orange actions are used
   consistently.
3. Admin can quickly identify key metrics, import data, manage faculty,
   allocate records, and monitor calls.
4. Faculty can quickly understand their workload and complete a calling
   attempt without confusion.
5. The Calling Workspace works comfortably on mobile screens.
6. Tables, filters, forms, status indicators, and empty/error states
   are defined.
7. Important actions have clear visual priority and feedback.
8. The design remains readable and usable with large student datasets.
End of Document

This Design PRD defines the visual direction, layout, key screen
requirements, and interaction principles. Product behavior is defined in
doc-prd.md; implementation architecture and technical decisions will
be documented in tech-prd.md.