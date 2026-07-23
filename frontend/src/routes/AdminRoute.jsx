import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { isAdminRole } from '../utils/roleUtils';

export default function AdminRoute() {
  const { isAuthenticated, user } = useAuthStore();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const roleName = user?.role_name || user?.role || '';
  if (!isAdminRole(roleName)) {
    return <Navigate to="/403" replace />;
  }

  return <Outlet />;
}
