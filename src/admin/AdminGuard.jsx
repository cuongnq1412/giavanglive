import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAdminAuth } from './AdminAuthContext';

export default function AdminGuard() {
  const { isLoggedIn } = useAdminAuth();
  return isLoggedIn ? <Outlet /> : <Navigate to="/admin" replace />;
}
