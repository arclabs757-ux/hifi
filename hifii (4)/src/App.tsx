/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { GoogleDriveProvider } from './context/GoogleDriveContext';
import { FullscreenProvider } from './context/FullscreenContext';
import Layout from './components/layout/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Organizations from './pages/Organizations';
import Contacts from './pages/Contacts';
import UserManagement from './pages/settings/Users';
import MyDay from './pages/field/MyDay';
import TeamPlanning from './pages/field/TeamPlanning';
import FieldMode from './pages/field/FieldMode';
import Tenders from './pages/Tenders';
import LiveTenderAggregator from './pages/LiveTenderAggregator';
import { AppLayoutSkeleton } from './components/ui/Skeleton';
import { UserRole } from './types';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <AppLayoutSkeleton />;
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
}

function RoleProtectedRoute({ 
  children, 
  allowedRoles 
}: { 
  children: React.ReactNode; 
  allowedRoles: UserRole[] 
}) {
  const { appUser, loading } = useAuth();

  if (loading) {
    return <AppLayoutSkeleton />;
  }

  if (!appUser || !allowedRoles.includes(appUser.role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) return <AppLayoutSkeleton />;

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="tenders" element={<Tenders />} />
        <Route path="tenders/live" element={<LiveTenderAggregator />} />
        <Route path="organizations" element={<Organizations />} />
        <Route path="contacts" element={<Contacts />} />
        <Route path="field">
          <Route path="mode" element={<FieldMode />} />
          <Route path="my-day" element={<MyDay />} />
          <Route 
            path="team-planning" 
            element={
              <RoleProtectedRoute allowedRoles={['SYSTEM_ADMIN', 'CEO', 'OPERATIONS_DIRECTOR', 'MARKETING_MANAGER', 'SALES_MANAGER']}>
                <TeamPlanning />
              </RoleProtectedRoute>
            } 
          />
        </Route>
        <Route 
          path="settings/users" 
          element={
            <RoleProtectedRoute allowedRoles={['SYSTEM_ADMIN', 'CEO']}>
              <UserManagement />
            </RoleProtectedRoute>
          } 
        />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <FullscreenProvider>
        <AuthProvider>
          <GoogleDriveProvider>
            <BrowserRouter>
              <AppRoutes />
            </BrowserRouter>
          </GoogleDriveProvider>
        </AuthProvider>
      </FullscreenProvider>
    </ThemeProvider>
  );
}
