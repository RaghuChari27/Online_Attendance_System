import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import MainLayout from './layouts/MainLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ManageUsers from './pages/ManageUsers';
import ManageClasses from './pages/ManageClasses';
import MarkAttendance from './pages/MarkAttendance';
import MyAttendance from './pages/MyAttendance';

// Protected Route Component
const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();

  if (loading) return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950">
      <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary-500/30 border-t-primary-500" />
    </div>
  );
  
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;

  return <MainLayout>{children}</MainLayout>;
};

function App() {
  const { user } = useAuth();

  return (
    <Router>
      <Routes>
        <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
        
        <Route 
          path="/" 
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } 
        />

        {/* Feature Routes */}
        <Route 
          path="/users" 
          element={
            <ProtectedRoute roles={['admin']}>
              <ManageUsers />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/classes" 
          element={
            <ProtectedRoute roles={['admin']}>
              <ManageClasses />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/mark-attendance" 
          element={
            <ProtectedRoute roles={['teacher', 'admin']}>
              <MarkAttendance />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/my-attendance" 
          element={
            <ProtectedRoute roles={['student']}>
              <MyAttendance />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/reports" 
          element={
            <ProtectedRoute roles={['admin', 'teacher']}>
              <div className="p-8 text-center text-slate-500 italic">Reports module coming soon...</div>
            </ProtectedRoute>
          } 
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
