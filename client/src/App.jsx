import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import SignUp from './pages/SignUp';
import Dashboard from './pages/Dashboard';
import Agencies from './pages/Agencies';
import Schemes from './pages/Schemes';
import SchemesWorks from './pages/SchemesWorks';
import Projects from './pages/Projects';
import FDs from './pages/FDs';
import Bills from './pages/Bills';
import MainLayout from './layouts/MainLayout';
import ProjectInfo from './pages/ProjectInfo';

const NotFound = () => <div className="container"><h1>404 Not Found</h1></div>;

// Protected Route wrapper
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  return user ? children : <Navigate to="/login" replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<SignUp />} />

      <Route path="/" element={
        <ProtectedRoute>
          <MainLayout />
        </ProtectedRoute>
      }>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="agencies" element={<Agencies />} />
        <Route path="schemes" element={<Schemes />} />
        <Route path="schemes/:id" element={<SchemesWorks />} />
        <Route path="projects" element={<Projects />} />
        <Route path="projects/:id" element={<ProjectInfo />} />
        <Route path="fds" element={<FDs />} />
        <Route path="bills" element={<Bills />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}

export default App;

