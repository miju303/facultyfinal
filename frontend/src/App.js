import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { UserProvider, useUser } from "./context/UserContext";

// Pages
import FacultyDashboard from "./pages/FacultyDashboard";
import FacultyProfile from "./pages/FacultyProfile";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import HodDashboard from "./pages/HodDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import ManageFaculty from "./pages/ManageFaculty";
import FacultyStatus from "./pages/FacultyStatus";
import Notifications from "./pages/Notifications";
import Reports from "./pages/Reports";
import AdminNaac from "./pages/AdminNaac";
import AdminLogs from "./pages/AdminLogs";
import Calendar from "./pages/Calendar";
import FacultyActivity from "./pages/FacultyActivity";
import AchievementUpload from "./pages/AchievementUpload";
import AttendanceTracker from "./pages/AttendanceTracker";
import ManageAssignments from "./pages/ManageAssignments";
import MyAssignments from "./pages/MyAssignments";

// Components
import Layout from "./components/Layout";

/**
 * ProtectedRoute — checks user from context.
 * Redirects to /login if not authenticated or wrong role.
 */
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useUser();

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100vh', gap: '20px' }}>
        <div className="animate-spin" style={{ width: '40px', height: '40px', border: '4px solid #f3f3f3', borderTop: '4px solid #3b82f6', borderRadius: '50%' }}></div>
        <p style={{ color: '#64748b', fontWeight: '600' }}>Verifying orientation...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const role = user.role?.toLowerCase();
  
  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return <Layout>{children}</Layout>;
};


function App() {
  return (
    <UserProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          
          {/* General Protected Routes */}
          <Route path="/dashboard" element={<ProtectedRoute allowedRoles={["faculty", "hod", "admin"]}><Dashboard /></ProtectedRoute>} />
          <Route path="/calendar" element={<ProtectedRoute allowedRoles={["faculty", "hod", "admin"]}><Calendar /></ProtectedRoute>} />
          <Route path="/notifications" element={<ProtectedRoute allowedRoles={["faculty", "hod", "admin"]}><Notifications /></ProtectedRoute>} />
          
          {/* Faculty Exclusive Routes */}
          <Route path="/faculty/dashboard" element={<ProtectedRoute allowedRoles={["faculty"]}><FacultyDashboard /></ProtectedRoute>} />
          <Route path="/faculty-profile" element={<ProtectedRoute allowedRoles={["faculty", "hod"]}><FacultyProfile /></ProtectedRoute>} />
          <Route path="/activity" element={<ProtectedRoute allowedRoles={["faculty"]}><FacultyActivity /></ProtectedRoute>} />
          <Route path="/achievements" element={<ProtectedRoute allowedRoles={["faculty"]}><AchievementUpload /></ProtectedRoute>} />
          <Route path="/my-assignments" element={<ProtectedRoute allowedRoles={["faculty"]}><MyAssignments /></ProtectedRoute>} />
          
          {/* Shared / Specific Routes */}
          <Route path="/attendance" element={<ProtectedRoute allowedRoles={["faculty", "hod"]}><AttendanceTracker /></ProtectedRoute>} />
          <Route path="/hod-reports" element={<ProtectedRoute allowedRoles={["hod", "faculty"]}><Reports /></ProtectedRoute>} />
          
          {/* HOD Exclusive Routes */}
          <Route path="/hod/dashboard" element={<ProtectedRoute allowedRoles={["hod"]}><HodDashboard /></ProtectedRoute>} />
          <Route path="/hod-list" element={<ProtectedRoute allowedRoles={["hod"]}><FacultyStatus /></ProtectedRoute>} />
          <Route path="/manage-assignments" element={<ProtectedRoute allowedRoles={["hod", "admin"]}><ManageAssignments /></ProtectedRoute>} />

          {/* Admin Exclusive Routes */}
          <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={["admin"]}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin-manage" element={<ProtectedRoute allowedRoles={["admin"]}><ManageFaculty /></ProtectedRoute>} />
          <Route path="/admin-naac" element={<ProtectedRoute allowedRoles={["admin"]}><AdminNaac /></ProtectedRoute>} />
          <Route path="/admin-logs" element={<ProtectedRoute allowedRoles={["admin"]}><AdminLogs /></ProtectedRoute>} />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </Router>
      <style>{`
        .animate-spin {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </UserProvider>
  );
}

export default App;