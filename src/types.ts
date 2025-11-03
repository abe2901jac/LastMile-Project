// src/types.ts

import { User as FirebaseUser } from 'firebase/auth'; // Import FirebaseUser directly
import React from 'react'; // Import React for React.ChangeEvent

export enum UserRole {
  ADMIN = 'admin',
  BRAND = 'brand',
  PROMOTER = 'promoter',
  UNAUTHENTICATED = 'unauthenticated',
}

export interface UserProfile {
  uid: string;
  email: string;
  role: UserRole;
  displayName?: string;
  createdAt: Date;
  // Admin specific
  approvedProfiles?: string[]; // UIDs of approved promoters
  // Brand specific
  brandName?: string;
  brandGuidelinesUrl?: string;
  // Promoter specific
  promoterName?: string;
  bio?: string;
  location?: string;
  isApproved?: boolean;
  profileImageUrl?: string;
  appliedCampaigns?: string[]; // Campaign IDs
  confirmedBookings?: string[]; // Campaign IDs
}

export interface PackageTier {
  id: string;
  name: string;
  description: string;
  pricePerDay: number;
  features: string[];
  zones: string[]; // e.g., ['urban', 'suburban']
  categories: string[]; // e.g., ['food', 'fashion', 'tech']
}

export interface PopUpKitDesign {
  id: string;
  name: string;
  url: string; // URL to the image or PDF
  uploadedBy: string; // Admin UID
  uploadDate: Date;
}

export enum CampaignStatus {
  DRAFT = 'draft',
  PENDING = 'pending', // Waiting for admin approval / promoter applications
  ACTIVE = 'active', // Currently running
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export interface PromoterBooking {
  promoterId: string;
  status: 'applied' | 'pending' | 'confirmed' | 'rejected' | 'completed';
  proofOfWorkUrls?: string[];
  notes?: string;
  rating?: number; // 1-5 scale
}

export interface Campaign {
  id: string;
  brandId: string;
  brandName: string;
  location: string;
  startDate: Date;
  endDate: Date;
  durationDays: number;
  numberOfPromoters: number;
  packageTierId: string;
  packageTierName: string;
  status: CampaignStatus;
  promoterBookings: PromoterBooking[];
  createdAt: Date;
  updatedAt: Date;
  campaignDetails?: string;
  brandGuidelinesUrl?: string;
  mockReach?: number;
  mockEngagement?: number;
}

export interface Notification {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  duration?: number; // ms, default 3000
}

export interface AuthContextType {
  currentUser: FirebaseUser | null; // Use FirebaseUser here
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
}

// For form elements
export type FormChangeEvent = React.ChangeEvent<
  HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
>;
