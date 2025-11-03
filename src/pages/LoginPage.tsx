// src/pages/LoginPage.tsx

import React, { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import AuthForm from '../components/AuthForm';
// Fix: Changed import to use named import as Logo is now a named export.
import { Logo } from '../components/Logo';
import { UserRole } from '../types';

const LoginPage: React.FC = () => {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const roleParam = queryParams.get('role');

  // Validate and cast roleParam to UserRole, or null if invalid
  const defaultRole: UserRole | null = useMemo(() => {
    if (Object.values(UserRole).includes(roleParam as UserRole)) {
      return roleParam as UserRole;
    }
    return null;
  }, [roleParam]);

  const getTitle = (role: UserRole | null) => {
    switch (role) {
      case UserRole.ADMIN:
        return 'Admin Sign In';
      case UserRole.BRAND:
        return 'Brand Sign In';
      case UserRole.PROMOTER:
        return 'Promoter Sign In';
      default:
        return 'Sign In';
    }
  };

  const getSubtitle = () => {
    return 'Enter your credentials to access your dashboard.';
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-50 p-4">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md border border-gray-100 text-center">
        <div className="mb-6">
          <Logo width="250px" height="auto" />
        </div>
        <h2 className="text-3xl font-bold text-gray-800 mb-2">
          {getTitle(defaultRole)}
        </h2>
        <p className="text-gray-600 mb-6">{getSubtitle()}</p>
        <AuthForm type="login" defaultRole={defaultRole} />
      </div>
    </div>
  );
};

export default LoginPage;
