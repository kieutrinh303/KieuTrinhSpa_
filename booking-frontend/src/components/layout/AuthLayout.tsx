// src/components/layout/AuthLayout.tsx
import React from 'react';
import { Outlet } from 'react-router-dom';

const AuthLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-100 via-white to-amber-50">
      <Outlet />
    </div>
  );
};

export default AuthLayout;