Module	API	Purpose
Auth	POST /api/auth/login	Login
Auth	POST /api/auth/logout	Logout
Faculty	POST /api/faculty	Create faculty
Faculty	GET /api/faculty	Faculty list
Faculty	PUT /api/faculty/:id	Update faculty
Import	POST /api/import/preview	Excel validation
Import	POST /api/import/confirm	Import records
Students	GET /api/students	Filter students
Assignment	POST /api/assignments	Assign students
Assignment	GET /api/assignments/my	Faculty assigned records
Calling	GET /api/calling/next	Next pending student
Calling	POST /api/calling/result	Save calling result
Calling	GET /api/calling/history	Calling history
Reports	GET /api/reports/dashboard	Dashboard analytics
Reports	GET /api/reports/faculty	Faculty performance

Important: Faculty APIs mein facultyId client se bheje gaye value par trust mat karna. Logged-in user's identity JWT session se server khud identify kare.