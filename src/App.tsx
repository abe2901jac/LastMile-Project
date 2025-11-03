// src/App.tsx

import React, { useState, useEffect, createContext, useCallback } from 'react';
import {
  HashRouter as Router,
  Route,
  Routes,
  Navigate,
  useLocation,
} from 'react-router-dom';
import { User as FirebaseUser } from 'firebase/auth';
import {
  onAuthChange,
  signInUser,
  signUpUser,
  signOutUser,
  getUserProfile,
  setUserProfile,
  populateDemoData,
} from './services/firebaseService'; // Corrected: ensure this is 'firebaseService' (singular)
import {
  AuthContextType,
  UserRole,
  UserProfile,
  Notification as NotificationType,
} from './types';
import Navbar from './components/Navbar';
import AuthForm from './components/AuthForm';
import HomePage from './pages/HomePage'; // Corrected import path
import LoginPage from './pages/LoginPage'; // New import for LoginPage
import AdminDashboard from './pages/AdminDashboard';
import BrandDashboard from './pages/BrandDashboard';
import PromoterDashboard from './pages/PromoterDashboard';
import NotFound from './pages/NotFound';
import Loader from './components/Loader';
import Notification from './components/Notification';

// Fix: Explicitly define all members in AppAuthContextType to ensure correct type resolution,
// bypassing potential issues with 'extends AuthContextType' in some compilation environments.
interface AppAuthContextType {
  currentUser: FirebaseUser | null;
  userProfile: UserProfile | null;
  userRole: UserRole;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (
    email: string,
    password: string,
    role: UserRole,
    displayName?: string
  ) => Promise<void>;
  logout: () => Promise<void>;
  addNotification: (notification: Omit<NotificationType, 'id'>) => void;
}

// Ensure explicit default value that matches the interface
export const AuthContext = createContext<AppAuthContextType | undefined>(
  undefined
);

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfileState] = useState<UserProfile | null>(null);
  const [userRole, setUserRole] = useState<UserRole>(UserRole.UNAUTHENTICATED);
  const [loading, setLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(false); // For login/signup operations
  const [notifications, setNotifications] = useState<NotificationType[]>([]);

  // Function to add a new notification
  const addNotification = useCallback(
    (notification: Omit<NotificationType, 'id'>) => {
      const id = Date.now().toString(); // Simple unique ID
      setNotifications((prev) => [...prev, { ...notification, id }]);
    },
    []
  );

  // Function to dismiss a notification
  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  useEffect(() => {
    // Populate demo data on first load if the database is empty
    populateDemoData().catch(console.error);

    const unsubscribe = onAuthChange(async (user) => {
      if (user) {
        setCurrentUser(user);
        try {
          const profile = await getUserProfile(user.uid);
          if (profile) {
            setUserProfileState(profile);
            setUserRole(profile.role);
          } else {
            // Should not happen if signUpUser creates a profile, but as a fallback
            console.warn(
              'User profile not found after login, defaulting to unauthenticated.'
            );
            setUserRole(UserRole.UNAUTHENTICATED);
            setCurrentUser(null);
          }
        } catch (error: any) {
          addNotification({
            message: `Error loading user profile: ${error.message}`,
            type: 'error',
          });
          console.error('Error fetching user profile:', error);
          setUserRole(UserRole.UNAUTHENTICATED);
          setCurrentUser(null);
        }
      } else {
        setCurrentUser(null);
        setUserProfileState(null);
        setUserRole(UserRole.UNAUTHENTICATED);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [addNotification]);

  const login = useCallback(
    async (email: string, password: string) => {
      setAuthLoading(true);
      try {
        await signInUser(email, password);
        // onAuthChange will handle setting currentUser and profile
        addNotification({ message: 'Login successful!', type: 'success' });
      } catch (error: any) {
        console.error('Login failed:', error);
        addNotification({
          message: error.message || 'Login failed!',
          type: 'error',
        });
        throw error;
      } finally {
        setAuthLoading(false);
      }
    },
    [addNotification]
  );

  const signup = useCallback(
    async (
      email: string,
      password: string,
      role: UserRole,
      displayName?: string
    ) => {
      setAuthLoading(true);
      try {
        await signUpUser(email, password, role, displayName);
        // onAuthChange will handle setting currentUser and profile
        addNotification({
          message: 'Account created successfully!',
          type: 'success',
        });
      } catch (error: any) {
        console.error('Signup failed:', error);
        addNotification({
          message: error.message || 'Signup failed!',
          type: 'error',
        });
        throw error;
      } finally {
        setAuthLoading(false);
      }
    },
    [addNotification]
  );

  const logout = useCallback(async () => {
    setAuthLoading(true);
    try {
      await signOutUser();
      addNotification({ message: 'Logged out successfully!', type: 'info' });
    } catch (error: any) {
      console.error('Logout failed:', error);
      addNotification({
        message: error.message || 'Logout failed!',
        type: 'error',
      });
      throw error;
    } finally {
      setAuthLoading(false);
    }
  }, [addNotification]);

  const authContextValue: AppAuthContextType = {
    currentUser,
    userProfile,
    userRole,
    loading: loading || authLoading,
    login,
    signup,
    logout,
    addNotification,
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader message="Initializing application..." />
      </div>
    );
  }

  return (
    <AuthContext.Provider value={authContextValue}>
      <Router>
        <Navbar />
        <div className="pt-16">
          {' '}
          {/* Adjust padding top to account for fixed Navbar */}
          {/* Notifications display area */}
          <div className="fixed bottom-4 right-4 z-50 space-y-2">
            {notifications.map((notification) => (
              <Notification
                key={notification.id}
                notification={notification}
                onDismiss={dismissNotification}
              />
            ))}
          </div>
          <Routes>
            <Route path="/" element={<HomePage />} />
            {/* Use LoginPage to handle role-specific login */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<AuthForm type="signup" />} />

            {/* Protected Routes */}
            <Route
              path="/admin/*"
              element={
                currentUser && userRole === UserRole.ADMIN ? (
                  <AdminDashboard />
                ) : (
                  <Navigate to="/login?role=admin" replace />
                )
              }
            />
            <Route
              path="/brand/*"
              element={
                currentUser && userRole === UserRole.BRAND ? (
                  <BrandDashboard />
                ) : (
                  <Navigate to="/login?role=brand" replace />
                )
              }
            />
            <Route
              path="/promoter/*"
              element={
                currentUser && userRole === UserRole.PROMOTER ? (
                  <PromoterDashboard />
                ) : (
                  <Navigate to="/login?role=promoter" replace />
                )
              }
            />

            {/* Catch-all route for 404 Not Found */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </Router>
    </AuthContext.Provider>
  );
};

// Fix: Add default export for the App component
export default App;
