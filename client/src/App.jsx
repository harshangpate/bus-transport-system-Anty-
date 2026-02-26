import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import Login from './pages/Login';
import AdminDashboard from './pages/admin/Dashboard';
import StudentsPage from './pages/admin/Students';
import BusesPage from './pages/admin/Buses';
import RoutesPage from './pages/admin/Routes';
import DriversPage from './pages/admin/Drivers';
import AssignmentsPage from './pages/admin/Assignments';
import NfcPage from './pages/admin/Nfc';
import AttendancePage from './pages/admin/Attendance';
import ReportsPage from './pages/admin/Reports';
import IssuesPage from './pages/admin/Issues';

// Student pages
import StudentDashboard from './pages/student/Dashboard';
import StudentAttendance from './pages/student/Attendance';
import StudentBusInfo from './pages/student/BusInfo';

// Driver pages
import DriverDashboard from './pages/driver/Dashboard';
import DriverStudents from './pages/driver/Students';
import DriverReportIssue from './pages/driver/ReportIssue';

// Protected route wrapper
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f172a' }}><div className="loading-spinner" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/login" replace />;
  return children;
};

function AppRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={`/${user.role.toLowerCase()}/dashboard`} /> : <Login />} />

      {/* Admin */}
      <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/students" element={<ProtectedRoute allowedRoles={['ADMIN']}><StudentsPage /></ProtectedRoute>} />
      <Route path="/admin/buses" element={<ProtectedRoute allowedRoles={['ADMIN']}><BusesPage /></ProtectedRoute>} />
      <Route path="/admin/routes" element={<ProtectedRoute allowedRoles={['ADMIN']}><RoutesPage /></ProtectedRoute>} />
      <Route path="/admin/drivers" element={<ProtectedRoute allowedRoles={['ADMIN']}><DriversPage /></ProtectedRoute>} />
      <Route path="/admin/assignments" element={<ProtectedRoute allowedRoles={['ADMIN']}><AssignmentsPage /></ProtectedRoute>} />
      <Route path="/admin/nfc" element={<ProtectedRoute allowedRoles={['ADMIN']}><NfcPage /></ProtectedRoute>} />
      <Route path="/admin/attendance" element={<ProtectedRoute allowedRoles={['ADMIN']}><AttendancePage /></ProtectedRoute>} />
      <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={['ADMIN']}><ReportsPage /></ProtectedRoute>} />
      <Route path="/admin/issues" element={<ProtectedRoute allowedRoles={['ADMIN']}><IssuesPage /></ProtectedRoute>} />

      {/* Student */}
      <Route path="/student/dashboard" element={<ProtectedRoute allowedRoles={['STUDENT']}><StudentDashboard /></ProtectedRoute>} />
      <Route path="/student/attendance" element={<ProtectedRoute allowedRoles={['STUDENT']}><StudentAttendance /></ProtectedRoute>} />
      <Route path="/student/bus-info" element={<ProtectedRoute allowedRoles={['STUDENT']}><StudentBusInfo /></ProtectedRoute>} />

      {/* Driver */}
      <Route path="/driver/dashboard" element={<ProtectedRoute allowedRoles={['DRIVER']}><DriverDashboard /></ProtectedRoute>} />
      <Route path="/driver/students" element={<ProtectedRoute allowedRoles={['DRIVER']}><DriverStudents /></ProtectedRoute>} />
      <Route path="/driver/report-issue" element={<ProtectedRoute allowedRoles={['DRIVER']}><DriverReportIssue /></ProtectedRoute>} />

      {/* Default redirect */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster position="top-right" toastOptions={{
          style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155', borderRadius: 10 },
          success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
        }} />
      </AuthProvider>
    </BrowserRouter>
  );
}
