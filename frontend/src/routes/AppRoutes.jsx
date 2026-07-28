import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AuthLayout from '../layouts/AuthLayout';
import AdminLayout from '../layouts/AdminLayout';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import ProfilePage from '../pages/ProfilePage';
import Home from '../pages/Home';
import DashboardPage from '../pages/admin/dashboard';
import SettingsPage from '../pages/admin/settings';
import UsersPage from '../pages/admin/users';
import CategoriesPage from '../pages/admin/categories';
import FormationsPage from '../pages/admin/formations';
import SessionsPage from '../pages/admin/sessions';
import RegistrationsPage from '../pages/admin/registrations';
import PaymentsPage from '../pages/admin/payments';
import CertificatesPage from '../pages/admin/certificates';
import DocumentsPage from '../pages/admin/documents';
import NotificationsPage from '../pages/admin/notifications';
import Forbidden from '../pages/Forbidden';
import StudentPage from '../pages/Apprenant';
import PrivateRoute from './PrivateRoute';
import AdminRoute from './AdminRoute';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<PrivateRoute />}>
        <Route path="/profile" element={<ProfilePage />} />
      </Route>

      <Route path="/admin" element={<AdminRoute />}>
        <Route element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="categories" element={<CategoriesPage />} />
          <Route path="formations" element={<FormationsPage />} />
          <Route path="sessions" element={<SessionsPage />} />
          <Route path="registrations" element={<RegistrationsPage />} />
          <Route path="payments" element={<PaymentsPage />} />
          <Route path="certificates" element={<CertificatesPage />} />
          <Route path="documents" element={<DocumentsPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Route>
      <Route path="/403" element={<Forbidden />} />

      <Route element={<PrivateRoute />}>
        <Route path="/apprenant/dashboard" element={<StudentPage />} />
      </Route>

      <Route path="/" element={<Home />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
