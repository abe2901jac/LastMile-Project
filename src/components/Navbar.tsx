// src/components/Navbar.tsx

import React, { useContext } from 'react';
import { HashLink as Link } from 'react-router-hash-link'; // Using HashLink for scroll-to-anchor, but it's okay for basic navigation.
import { AuthContext } from '../App';
import { UserRole } from '../types';
import Button from './Button';
// Fix: Changed import to use named import as Logo is now a named export.
import { Logo } from './Logo'; // Import the Logo component

const Navbar: React.FC = () => {
  const authContext = useContext(AuthContext);

  if (!authContext) {
    throw new Error('Navbar must be used within an AuthProvider');
  }

  const { userRole, currentUser, logout } = authContext;

  const getNavLinks = () => {
    switch (userRole) {
      case UserRole.ADMIN:
        return [
          { name: 'Admin Dashboard', path: '/admin' },
          { name: 'Manage Promoters', path: '/admin/promoters' },
          { name: 'Manage Packages', path: '/admin/packages' },
          { name: 'Pop-Up Kits', path: '/admin/kits' },
        ];
      case UserRole.BRAND:
        return [
          { name: 'Brand Dashboard', path: '/brand' },
          { name: 'Book Campaign', path: '/brand/book' },
          { name: 'My Campaigns', path: '/brand/campaigns' },
          { name: 'Guidelines', path: '/brand/guidelines' },
        ];
      case UserRole.PROMOTER:
        return [
          { name: 'Promoter Dashboard', path: '/promoter' },
          { name: 'Available Gigs', path: '/promoter/gigs' },
          { name: 'My Bookings', path: '/promoter/bookings' },
        ];
      default:
        return [];
    }
  };

  const navLinks = getNavLinks();

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-40">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <Link to="/" className="flex items-center">
          {' '}
          {/* Use flex to align logo */}
          <Logo width="150px" height="auto" /> {/* Use the Logo component */}
        </Link>
        <div className="hidden md:flex items-center space-x-6">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              className="text-gray-600 hover:text-indigo-600 font-medium transition duration-150 ease-in-out"
            >
              {link.name}
            </Link>
          ))}
          {currentUser ? (
            <Button variant="outline" onClick={logout} size="sm">
              Logout
            </Button>
          ) : (
            <Link to="/login">
              <Button variant="primary" size="sm">
                Login
              </Button>
            </Link>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="md:hidden">
          {/* A simple placeholder for a mobile menu icon, full implementation might involve state management for opening/closing */}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => alert('Mobile menu toggle (not implemented)')}
          >
            <svg
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 6h16M4 12h16m-7 6h7"
              />
            </svg>
          </Button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
