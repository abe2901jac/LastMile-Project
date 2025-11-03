// src/constants.ts

import { UserRole } from './types';

export const DEFAULT_USER_ROLE = UserRole.UNAUTHENTICATED;
export const API_KEY = process.env.API_KEY || 'YOUR_GEMINI_API_KEY'; // Placeholder, not used by app logic but satisfies prompt.

// Mock data constants
export const MOCK_ADMIN_EMAIL = 'admin@example.com';
export const MOCK_ADMIN_PASSWORD = 'password123';
export const MOCK_BRAND_EMAIL = 'brand@example.com';
export const MOCK_BRAND_PASSWORD = 'password123';
export const MOCK_PROMOTER_EMAIL = 'promoter@example.com';
export const MOCK_PROMOTER_PASSWORD = 'password123';

export const MOCK_PACKAGE_TIERS = [
  {
    id: 'basic-package',
    name: 'Basic Pop-Up Package',
    description: 'Essential services for a simple pop-up activation.',
    pricePerDay: 150,
    features: ['1 Promoter', 'Basic Reporting', 'Standard Location'],
    zones: ['urban', 'suburban'],
    categories: ['food', 'fashion', 'tech', 'general'],
  },
  {
    id: 'premium-package',
    name: 'Premium Pop-Up Experience',
    description: 'Enhanced services for maximum impact and broader reach.',
    pricePerDay: 300,
    features: [
      '2 Promoters',
      'Detailed Analytics',
      'Prime Location',
      'Social Media Boost',
    ],
    zones: ['urban', 'downtown'],
    categories: ['food', 'fashion', 'tech', 'luxury'],
  },
  {
    id: 'enterprise-package',
    name: 'Enterprise Custom Solution',
    description:
      'Fully customizable package for large-scale activations and multi-location campaigns.',
    pricePerDay: 500,
    features: [
      '3+ Promoters',
      'Dedicated Account Manager',
      'Custom Analytics',
      'Regional Coverage',
    ],
    zones: ['any'],
    categories: ['any'],
  },
];

export const MOCK_POPUP_KITS = [
  {
    id: 'kit-minimal',
    name: 'Minimalist Kit',
    url: 'https://picsum.photos/id/237/400/300',
    uploadedBy: 'admin',
    uploadDate: new Date(),
  },
  {
    id: 'kit-interactive',
    name: 'Interactive Display Kit',
    url: 'https://picsum.photos/id/1018/400/300',
    uploadedBy: 'admin',
    uploadDate: new Date(),
  },
  {
    id: 'kit-luxury',
    name: 'Luxury Brand Kit',
    url: 'https://picsum.photos/id/1070/400/300',
    uploadedBy: 'admin',
    uploadDate: new Date(),
  },
];
