// src/pages/HomePage.tsx

import React from 'react';
import { Link } from 'react-router-dom'; // Use Link from react-router-dom for direct paths
import Button from '../components/Button';
// Fix: Changed import to use named import as Logo is now a named export.
import { Logo } from '../components/Logo';
import { UserRole } from '../types';

const HomePage: React.FC = () => {
  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-50 p-4">
      <div className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-md border border-gray-100 flex flex-col items-center text-center">
        <div className="mb-6">
          <Logo width="200px" height="auto" />{' '}
          {/* Use the Logo component here */}
        </div>

        <p className="text-md text-gray-600 mb-2">
          From Booking to Reporting - All in One App
        </p>
        <h2 className="text-4xl font-extrabold text-gray-800 mb-3">
          Get Started
        </h2>
        <p className="text-gray-600 mb-8">
          Sign in to your account or create a new one.
        </p>

        <div className="w-full space-y-4 mb-8">
          <Link
            to={`/login?role=${UserRole.PROMOTER}`}
            className="block w-full"
          >
            <Button className="w-full py-3 bg-sky-500 hover:bg-sky-600 text-white shadow-md">
              Promoter Sign In
            </Button>
          </Link>
          <Link to={`/login?role=${UserRole.BRAND}`} className="block w-full">
            <Button className="w-full py-3 bg-teal-500 hover:bg-teal-600 text-white shadow-md">
              Brand/Client Sign In
            </Button>
          </Link>
          <Link to={`/login?role=${UserRole.ADMIN}`} className="block w-full">
            <Button className="w-full py-3 bg-fuchsia-500 hover:bg-fuchsia-600 text-white shadow-md">
              Admin Sign In
            </Button>
          </Link>
        </div>

        <div className="relative w-full mb-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="bg-white px-2 text-gray-500">OR</span>
          </div>
        </div>

        <Link to="/signup" className="block w-full">
          <Button variant="outline" className="w-full py-3">
            Sign Up
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default HomePage;
