import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

// Komponen pelindung: Jika tidak ada User, otomatis tendang ke halaman /login
export default function ProtectedRoute({ children }) {
  const { user } = useAuth();

  // Jika sedang dalam mode pemulihan email (Reset Password)
  if (user && localStorage.getItem('recovery_mode') === 'true') {
     // Hindari perulangan tanpa batas jika sudah berada di halaman tersebut
     if (window.location.pathname !== '/update-password') {
       return <Navigate to="/update-password" replace />;
     }
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
