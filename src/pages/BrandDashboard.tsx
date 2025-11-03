// src/pages/BrandDashboard.tsx

import React, { useState, useEffect, useContext, useCallback } from 'react';
import { AuthContext } from '../App';
import {
  getCampaigns,
  addCampaign,
  updateCampaign,
  getUserProfile,
  updateUserProfile,
  getCampaignPackages,
} from '../services/firebaseService';
import {
  Campaign,
  UserRole,
  PackageTier,
  CampaignStatus,
  FormChangeEvent,
} from '../types'; // Import Campaign
import DashboardCard from '../components/DashboardCard';
import Loader from '../components/Loader';
import Button from '../components/Button';
import Input from '../components/Input';
import Textarea from '../components/Textarea';
import Table, { Column } from '../components/Table'; // Import Column type
import Modal from '../components/Modal';

const BrandDashboard: React.FC = () => {
  const authContext = useContext(AuthContext);

  if (!authContext) {
    throw new Error('BrandDashboard must be used within an AuthProvider');
  }

  const { currentUser, userProfile, addNotification } = authContext;
  const brandId = currentUser?.uid;

  const [loading, setLoading] = useState(true);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [packages, setPackages] = useState<PackageTier[]>([]);

  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [newCampaign, setNewCampaign] = useState<Partial<Campaign>>({
    location: '',
    startDate: new Date(),
    endDate: new Date(),
    numberOfPromoters: 1,
    packageTierId: '',
    campaignDetails: '',
  });

  const [brandGuidelinesUrl, setBrandGuidelinesUrl] = useState<string>('');
  const [isGuidelinesModalOpen, setIsGuidelinesModalOpen] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      if (!brandId) return;
      const [campaignData, packageData, profileData] = await Promise.all([
        getCampaigns(brandId),
        getCampaignPackages(),
        getUserProfile(brandId),
      ]);
      setCampaigns(campaignData);
      setPackages(packageData);
      setBrandGuidelinesUrl(profileData?.brandGuidelinesUrl || '');
      if (packageData.length > 0 && !newCampaign.packageTierId) {
        setNewCampaign((prev) => ({
          ...prev,
          packageTierId: packageData[0].id,
        }));
      }
    } catch (error: any) {
      // Fix: Removed `id` from addNotification call
      addNotification({
        message: `Error loading data: ${error.message}`,
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [brandId, addNotification, newCampaign.packageTierId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleCampaignChange = (e: FormChangeEvent) => {
    const { name, value } = e.target;
    if (name === 'numberOfPromoters') {
      setNewCampaign({ ...newCampaign, [name]: parseInt(value, 10) });
    } else if (name === 'startDate' || name === 'endDate') {
      setNewCampaign({ ...newCampaign, [name]: new Date(value) });
    } else {
      setNewCampaign({ ...newCampaign, [name]: value });
    }
  };

  const calculateDuration = (start: Date, end: Date): number => {
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays + 1; // Include both start and end day
  };

  const handleBookCampaign = async () => {
    if (!brandId || !userProfile?.brandName) {
      // Fix: Removed `id` from addNotification call
      addNotification({ message: 'Brand information missing.', type: 'error' });
      return;
    }
    if (
      !newCampaign.location ||
      !newCampaign.startDate ||
      !newCampaign.endDate ||
      !newCampaign.packageTierId
    ) {
      // Fix: Removed `id` from addNotification call
      addNotification({
        message: 'Please fill all required campaign fields.',
        type: 'warning',
      });
      return;
    }
    if (newCampaign.startDate > newCampaign.endDate) {
      // Fix: Removed `id` from addNotification call
      addNotification({
        message: 'Start date cannot be after end date.',
        type: 'warning',
      });
      return;
    }

    const selectedPackage = packages.find(
      (p) => p.id === newCampaign.packageTierId
    );
    if (!selectedPackage) {
      // Fix: Removed `id` from addNotification call
      addNotification({
        message: 'Selected package tier not found.',
        type: 'error',
      });
      return;
    }

    const durationDays = calculateDuration(
      newCampaign.startDate,
      newCampaign.endDate
    );

    try {
      await addCampaign({
        brandId: brandId,
        brandName: userProfile.brandName,
        location: newCampaign.location,
        startDate: newCampaign.startDate,
        endDate: newCampaign.endDate,
        durationDays: durationDays,
        numberOfPromoters: newCampaign.numberOfPromoters || 1,
        packageTierId: selectedPackage.id,
        packageTierName: selectedPackage.name,
        status: CampaignStatus.PENDING,
        promoterBookings: [],
        createdAt: new Date(),
        updatedAt: new Date(),
        campaignDetails: newCampaign.campaignDetails,
        brandGuidelinesUrl: brandGuidelinesUrl,
        mockReach: Math.floor(Math.random() * (50000 - 5000 + 1)) + 5000, // Mock data
        mockEngagement: Math.floor(Math.random() * (5000 - 500 + 1)) + 500, // Mock data
      });
      // Fix: Removed `id` from addNotification call
      addNotification({
        message: 'Campaign booked successfully! Awaiting admin review.',
        type: 'success',
      });
      setIsBookingModalOpen(false);
      setNewCampaign({
        location: '',
        startDate: new Date(),
        endDate: new Date(),
        numberOfPromoters: 1,
        packageTierId: packages[0]?.id || '',
        campaignDetails: '',
      });
      fetchData();
    } catch (error: any) {
      // Fix: Removed `id` from addNotification call
      addNotification({
        message: `Error booking campaign: ${error.message}`,
        type: 'error',
      });
    }
  };

  const handleUploadGuidelines = async () => {
    if (!brandId) return;
    try {
      await updateUserProfile(brandId, {
        brandGuidelinesUrl: brandGuidelinesUrl,
      });
      // Fix: Removed `id` from addNotification call
      addNotification({
        message: 'Brand guidelines updated successfully!',
        type: 'success',
      });
      setIsGuidelinesModalOpen(false);
    } catch (error: any) {
      // Fix: Removed `id` from addNotification call
      addNotification({
        message: `Error updating guidelines: ${error.message}`,
        type: 'error',
      });
    }
  };

  const handleRequestFeedback = async (campaignId: string) => {
    // In a real app, this would trigger an email or notification to admin/promoters for feedback
    // Fix: Removed `id` from addNotification call
    addNotification({
      message: `Feedback requested for campaign ${campaignId}.`,
      type: 'info',
    });
  };

  const activeCampaigns = campaigns.filter(
    (c) =>
      c.status === CampaignStatus.ACTIVE || c.status === CampaignStatus.PENDING
  ).length;
  const completedCampaigns = campaigns.filter(
    (c) => c.status === CampaignStatus.COMPLETED
  ).length;
  const totalReach = campaigns.reduce((acc, c) => acc + (c.mockReach || 0), 0);
  const totalEngagement = campaigns.reduce(
    (acc, c) => acc + (c.mockEngagement || 0),
    0
  );

  // Fix: Explicitly cast accessor strings to keyof Campaign
  const campaignColumns: Column<Campaign>[] = [
    { header: 'Location', accessor: 'location' as keyof Campaign },
    {
      header: 'Dates',
      accessor: (c: Campaign) =>
        `${c.startDate.toLocaleDateString()} - ${c.endDate.toLocaleDateString()}`,
    },
    { header: 'Promoters', accessor: 'numberOfPromoters' as keyof Campaign },
    { header: 'Package', accessor: 'packageTierName' as keyof Campaign },
    { header: 'Status', accessor: 'status' as keyof Campaign },
    {
      header: 'Actions',
      accessor: 'id' as keyof Campaign,
      render: (campaign: Campaign) => (
        <div className="flex space-x-2">
          {campaign.status === CampaignStatus.COMPLETED && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleRequestFeedback(campaign.id)}
            >
              Request Feedback
            </Button>
          )}
          {/* Add more actions like 'View Details', 'Cancel Campaign' */}
        </div>
      ),
    },
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-80px)]">
        <Loader message="Loading brand data..." />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-8">
      <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-8">
        Brand Portal
      </h1>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-gray-800 mb-6">
          Campaign Overview
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <DashboardCard title="Active Campaigns" value={activeCampaigns} />
          <DashboardCard
            title="Completed Campaigns"
            value={completedCampaigns}
          />
          <DashboardCard
            title="Total Reach (mock)"
            value={totalReach.toLocaleString()}
          />
          <DashboardCard
            title="Total Engagement (mock)"
            value={totalEngagement.toLocaleString()}
          />
        </div>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center justify-between">
          My Campaigns
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsBookingModalOpen(true)}
          >
            Book New Campaign
          </Button>
        </h2>
        <Table<Campaign>
          data={campaigns}
          columns={campaignColumns}
          keyAccessor="id"
          emptyMessage="You haven't booked any campaigns yet."
        />
        <Modal
          isOpen={isBookingModalOpen}
          onClose={() => setIsBookingModalOpen(false)}
          title="Book New Pop-Up Campaign"
        >
          <Input
            id="campaignLocation"
            label="Location (e.g., 'Times Square, NYC')"
            name="location"
            value={newCampaign.location || ''}
            onChange={handleCampaignChange}
            required
            placeholder="Enter location"
          />
          {/* Mock Google Maps visual */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Location Map (Mock)
            </label>
            <img
              src="https://picsum.photos/id/1043/500/300"
              alt="Mock Map"
              className="w-full rounded-lg shadow-sm"
            />
            <p className="text-xs text-gray-500 mt-1">
              This is a mockup map. Real integration would use Google Maps API.
            </p>
          </div>
          <Input
            id="campaignStartDate"
            label="Start Date"
            name="startDate"
            type="date"
            value={newCampaign.startDate?.toISOString().split('T')[0] || ''}
            onChange={handleCampaignChange}
            required
          />
          <Input
            id="campaignEndDate"
            label="End Date"
            name="endDate"
            type="date"
            value={newCampaign.endDate?.toISOString().split('T')[0] || ''}
            onChange={handleCampaignChange}
            required
          />
          <Input
            id="numberOfPromoters"
            label="Number of Promoters"
            name="numberOfPromoters"
            type="number"
            value={newCampaign.numberOfPromoters || 1}
            onChange={handleCampaignChange}
            required
            min="1"
          />
          <div className="mb-4">
            <label
              htmlFor="packageTierId"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Package Tier
            </label>
            <select
              id="packageTierId"
              name="packageTierId"
              value={newCampaign.packageTierId || ''}
              onChange={handleCampaignChange}
              className="block w-full px-4 py-2 mt-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-200 ease-in-out"
              required
            >
              <option value="">Select a package</option>
              {packages.map((pkg) => (
                <option key={pkg.id} value={pkg.id}>
                  {pkg.name} - ${pkg.pricePerDay}/day
                </option>
              ))}
            </select>
          </div>
          <Textarea
            id="campaignDetails"
            label="Campaign Details (optional)"
            name="campaignDetails"
            value={newCampaign.campaignDetails || ''}
            onChange={handleCampaignChange}
            rows={3}
          />
          <div className="flex justify-end space-x-2 mt-6">
            <Button
              variant="secondary"
              onClick={() => setIsBookingModalOpen(false)}
            >
              Cancel
            </Button>
            <Button variant="primary" onClick={handleBookCampaign}>
              Book Campaign
            </Button>
          </div>
        </Modal>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center justify-between">
          Brand Guidelines
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsGuidelinesModalOpen(true)}
          >
            {brandGuidelinesUrl ? 'Edit Guidelines' : 'Upload Guidelines'}
          </Button>
        </h2>
        {brandGuidelinesUrl ? (
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
            <svg
              className="w-8 h-8 text-indigo-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              ></path>
            </svg>
            <a
              href={brandGuidelinesUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-600 hover:underline"
            >
              View Your Brand Guidelines
            </a>
          </div>
        ) : (
          <p className="text-gray-600 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            No brand guidelines uploaded yet.
          </p>
        )}
        <Modal
          isOpen={isGuidelinesModalOpen}
          onClose={() => setIsGuidelinesModalOpen(false)}
          title="Upload Brand Guidelines"
        >
          <Input
            id="guidelinesUrl"
            label="Guidelines URL (e.g., Google Drive link, public PDF link)"
            name="brandGuidelinesUrl"
            type="url"
            value={brandGuidelinesUrl}
            onChange={(e) => setBrandGuidelinesUrl(e.target.value)}
            required
            placeholder="https://your-brand-guidelines.pdf"
          />
          <p className="text-sm text-gray-500 mt-2">
            Please provide a publicly accessible URL for your brand guidelines
            (e.g., logos, moodboard).
          </p>
          <div className="flex justify-end space-x-2 mt-6">
            <Button
              variant="secondary"
              onClick={() => setIsGuidelinesModalOpen(false)}
            >
              Cancel
            </Button>
            <Button variant="primary" onClick={handleUploadGuidelines}>
              Save Guidelines
            </Button>
          </div>
        </Modal>
      </section>
    </div>
  );
};

export default BrandDashboard;
