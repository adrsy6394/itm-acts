import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './routes/ProtectedRoute';
import AdminLayout from './layouts/AdminLayout';
import FacultyLayout from './layouts/FacultyLayout';
import Login from './pages/auth/Login';

import AdminDashboard from './pages/admin/Dashboard';
import FacultyManagement from './pages/admin/Faculty';
import StudentsManagement from './pages/admin/Students';
import ExcelImport from './pages/admin/ExcelImport';
import Allocation from './pages/admin/Allocation';
import Monitoring from './pages/admin/Monitoring';
import Reports from './pages/admin/Reports';

import FacultyDashboard from './pages/faculty/Dashboard';
import CallingWorkspace from './pages/faculty/Calling';
import MyStudents from './pages/faculty/MyStudents';
import CallingHistory from './pages/faculty/History';
import FollowUps from './pages/faculty/FollowUps';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/admin/login" element={<Login expectedRole="admin" />} />
          <Route path="/faculty/login" element={<Login expectedRole="faculty" />} />

          {/* Admin Routes */}
          <Route element={<ProtectedRoute allowedRole="admin" />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="districts-areas" element={<AdminDashboard section="districts-areas" />} />
              <Route path="schools" element={<AdminDashboard section="schools" />} />
              <Route path="students" element={<StudentsManagement />} />
              <Route path="import" element={<ExcelImport />} />
              <Route path="faculty" element={<FacultyManagement />} />
              <Route path="allocation" element={<Allocation />} />
              <Route path="monitoring" element={<Monitoring />} />
              <Route path="follow-ups" element={<Monitoring section="follow-ups" />} />
              <Route path="reports" element={<Reports />} />
              <Route path="import-history" element={<ExcelImport section="history" />} />
              <Route path="audit-logs" element={<Reports section="audit-logs" />} />
              <Route path="settings" element={<Reports section="settings" />} />
            </Route>
          </Route>

          {/* Faculty Routes */}
          <Route element={<ProtectedRoute allowedRole="faculty" />}>
            <Route path="/faculty" element={<FacultyLayout />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<FacultyDashboard />} />
              <Route path="calling" element={<CallingWorkspace />} />
              <Route path="students" element={<MyStudents />} />
              <Route path="history" element={<CallingHistory />} />
              <Route path="interested" element={<CallingHistory filter="interested" />} />
              <Route path="follow-ups" element={<FollowUps />} />
              <Route path="performance" element={<FacultyDashboard section="performance" />} />
              <Route path="profile" element={<FacultyDashboard section="profile" />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
