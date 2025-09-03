import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import QrGeneratorPage from './pages/QrGeneratorPage';
import QrScannerPage from './pages/QrScannerPage';
import LoginPage from './pages/LoginPage';
import CourseManagementPage from './pages/CourseManagementPage';
import CourseCheckinDetailsPage from './pages/CourseCheckinDetailsPage';
import DeviceDashboardPage from './pages/DeviceDashboardPage';
import ProtectedRoute from './components/ProtectedRoute';
import StudentManagementPage from './pages/StudentManagementPage';

const App: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-gray-900 text-gray-100">
      <Navbar />
      <main className="flex-grow container mx-auto p-4 md:p-8">
        <Routes>
          <Route path="/generate" element={<QrGeneratorPage />} />
          <Route path="/scan" element={<QrScannerPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/students" element={
            <ProtectedRoute>
              <StudentManagementPage />
            </ProtectedRoute>
          } />
          <Route path="/courses" element={
            <ProtectedRoute>
              <CourseManagementPage />
            </ProtectedRoute>
          } />
          <Route path="/courses/:courseId/checkins" element={
            <ProtectedRoute>
              <CourseCheckinDetailsPage />
            </ProtectedRoute>
          } />
          <Route path="/dashboard" element={<DeviceDashboardPage />} />
          <Route path="*" element={<Navigate to="/generate" replace />} />
        </Routes>
      </main>
      <footer className="text-center p-4 text-sm text-gray-500 border-t border-gray-700">
        Sample &copy; {new Date().getFullYear()}
      </footer>
    </div>
  );
};

export default App;