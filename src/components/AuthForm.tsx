// src/components/AuthForm.tsx

import React, { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../App';
import { UserRole, FormChangeEvent } from '../types';
import Button from './Button';
import Input from './Input';

interface AuthFormProps {
  type: 'login' | 'signup';
  defaultRole?: UserRole | null; // New prop for pre-selecting role
}

const AuthForm: React.FC<AuthFormProps> = ({ type, defaultRole = null }) => {
  const authContext = useContext(AuthContext);

  if (!authContext) {
    throw new Error('AuthForm must be used within an AuthProvider');
  }

  const { login, signup, loading: authLoading, addNotification } = authContext;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<UserRole>(defaultRole || UserRole.PROMOTER); // Default for signup
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (defaultRole) {
      setRole(defaultRole);
    }
  }, [defaultRole]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (type === 'signup' && password !== confirmPassword) {
      setError('Passwords do not match.');
      setLoading(false);
      return;
    }

    try {
      if (type === 'login') {
        await login(email, password);
        // addNotification is handled by the login function in App.tsx now
      } else {
        await signup(email, password, role, displayName);
        // addNotification is handled by the signup function in App.tsx now
      }
    } catch (err: any) {
      setError(err.message || 'An unknown error occurred.');
      // addNotification is handled by the login/signup function in App.tsx now
    } finally {
      setLoading(false);
    }
  };

  const isRoleSelectionDisabled = type === 'login' && defaultRole !== null;

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-50 p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md border border-gray-100"
      >
        {/* Title and subtitle are now handled by HomePage or LoginPage */}

        {error && (
          <div
            className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-md mb-4"
            role="alert"
          >
            {error}
          </div>
        )}

        <Input
          id="email"
          label="Email address"
          type="email"
          value={email}
          onChange={(e: FormChangeEvent) => setEmail(e.target.value)}
          required
          placeholder="your@example.com"
        />

        <Input
          id="password"
          label="Password"
          type="password"
          value={password}
          onChange={(e: FormChangeEvent) => setPassword(e.target.value)}
          required
          placeholder="••••••••"
        />

        {type === 'login' && (
          <div className="text-right mb-4">
            <a
              href="#"
              className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
            >
              Forgot password?
            </a>
          </div>
        )}

        {type === 'signup' && (
          <>
            <Input
              id="confirmPassword"
              label="Confirm Password"
              type="password"
              value={confirmPassword}
              onChange={(e: FormChangeEvent) =>
                setConfirmPassword(e.target.value)
              }
              required
              placeholder="••••••••"
            />
            <Input
              id="displayName"
              label="Display Name"
              type="text"
              value={displayName}
              onChange={(e: FormChangeEvent) => setDisplayName(e.target.value)}
              placeholder="e.g., Jane Doe, Acme Brands"
            />
            <div className="mb-6">
              <label
                htmlFor="role"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Role
              </label>
              <select
                id="role"
                value={role}
                onChange={(e: FormChangeEvent) =>
                  setRole(e.target.value as UserRole)
                }
                className="block w-full px-4 py-2 mt-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-200 ease-in-out"
                disabled={isRoleSelectionDisabled}
              >
                <option value={UserRole.PROMOTER}>Promoter</option>{' '}
                {/* Promoter as default for signup */}
                <option value={UserRole.BRAND}>Brand/Client</option>
                <option value={UserRole.ADMIN}>Admin</option>
              </select>
            </div>
          </>
        )}

        <Button
          type="submit"
          loading={loading || authLoading}
          className="w-full"
        >
          {type === 'login' ? 'Sign In' : 'Sign Up'}
        </Button>

        <p className="mt-6 text-center text-sm text-gray-600">
          {type === 'login'
            ? "Don't have an account?"
            : 'Already have an account?'}{' '}
          <a
            href={type === 'login' ? '#/signup' : '#/login'}
            className="font-medium text-indigo-600 hover:text-indigo-500"
          >
            {type === 'login' ? 'Sign Up' : 'Sign In'}
          </a>
        </p>
      </form>
    </div>
  );
};

export default AuthForm;
