// src/pages/NotFound.tsx

import React from 'react';
import { HashLink as Link } from 'react-router-hash-link'; // Using HashLink for scroll-to-anchor, but it's okay for basic navigation.
import Button from '../components/Button';

const NotFound: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 text-gray-900 p-4">
      <h1 className="text-9xl font-extrabold text-indigo-600">404</h1>
      <h2 className="text-3xl font-bold mt-4 mb-2 text-gray-800">
        Page Not Found
      </h2>
      <p className="text-lg text-gray-600 text-center max-w-md">
        Oops! The page you are looking for does not exist or has been moved.
      </p>
      <Link to="/" className="mt-8">
        <Button variant="primary" size="lg">
          Go to Homepage
        </Button>
      </Link>
    </div>
  );
};

export default NotFound;
