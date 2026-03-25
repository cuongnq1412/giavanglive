import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAdmin2Auth } from './VerfixerroAuthContext';

export default function Admin2Guard() {
  const { isLoggedIn } = useAdmin2Auth();
  return isLoggedIn ? <Outlet /> : <Navigate to="/apifixerro" replace />;
}
