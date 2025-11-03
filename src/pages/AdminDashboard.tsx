// src/pages/AdminDashboard.tsx

import React, { useState, useEffect, useContext, useCallback } from 'react';
import { AuthContext } from '../App';
import {
  getAllPromoterProfiles,
  updateUserProfile,
  getCampaigns,
  getCampaignPackages,
  addCampaignPackage,
  updateCampaignPackage,
  deleteCampaignPackage,
  getPopUpKitDesigns,
  addPopUpKitDesign,
} from '../services/firebaseService';
import {
  UserProfile,
  Campaign, // Import Campaign
  PackageTier,
  PopUpKitDesign,
  UserRole,
  FormChangeEvent,
  CampaignStatus, // Import CampaignStatus
} from '../types';
import DashboardCard from '../components/DashboardCard';
import Loader from '../components/Loader';
import Button from '../components/Button';
import Modal from '../components/Modal';
import Input from '../components/Input';
import Textarea from '../components/Textarea';
import Table, { Column } from '../components/Table'; // Import Column type

const AdminDashboard: React.FC = () => {
  const authContext = useContext(AuthContext);

  if (!authContext) {
    throw new Error('AdminDashboard must be used within an AuthProvider');
  }

  const { addNotification } = authContext;

  const [loading, setLoading] = useState(true);
  const [promoters, setPromoters] = useState<UserProfile[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [packages, setPackages] = useState<PackageTier[]>([]);
  const [kits, setKits] = useState<PopUpKitDesign[]>([]);

  const [isPackageModalOpen, setIsPackageModalOpen] = useState(false);
  const [editingPackage, setEditingPackage] = useState<PackageTier | null>(
    null
  );
  const [newPackage, setNewPackage] = useState<Partial<PackageTier>>({
    name: '',
    description: '',
    pricePerDay: 0,
    features: [],
    zones: [],
    categories: [],
  });

  const [isKitModalOpen, setIsKitModalOpen] = useState(false);
  const [newKit, setNewKit] = useState<Partial<PopUpKitDesign>>({
    name: '',
    url: '',
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [promoterData, campaignData, packageData, kitData] =
        await Promise.all([
          getAllPromoterProfiles(),
          getCampaigns(),
          getCampaignPackages(),
          getPopUpKitDesigns(),
        ]);
      setPromoters(promoterData);
      setCampaigns(campaignData);
      setPackages(packageData);
      setKits(kitData);
    } catch (error: any) {
      // Fix: Removed `id` from addNotification call
      addNotification({
        message: `Error loading data: ${error.message}`,
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [addNotification]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleApprovePromoter = async (
    promoterId: string,
    approve: boolean
  ) => {
    try {
      await updateUserProfile(promoterId, { isApproved: approve });
      // Fix: Removed `id` from addNotification call
      addNotification({
        message: `Promoter ${approve ? 'approved' : 'rejected'}.`,
        type: 'success',
      });
      fetchData(); // Re-fetch data to update UI
    } catch (error: any) {
      // Fix: Removed `id` from addNotification call
      addNotification({
        message: `Error updating promoter: ${error.message}`,
        type: 'error',
      });
    }
  };

  const openPackageModal = (pkg?: PackageTier) => {
    setEditingPackage(pkg || null);
    setNewPackage(
      pkg
        ? { ...pkg }
        : {
            name: '',
            description: '',
            pricePerDay: 0,
            features: [],
            zones: [],
            categories: [],
          }
    );
    setIsPackageModalOpen(true);
  };

  const closePackageModal = () => {
    setIsPackageModalOpen(false);
    setEditingPackage(null);
  };

  const handlePackageChange = (e: FormChangeEvent) => {
    const { name, value } = e.target;
    if (name === 'pricePerDay') {
      setNewPackage({ ...newPackage, [name]: parseFloat(value) });
    } else if (
      name === 'features' ||
      name === 'zones' ||
      name === 'categories'
    ) {
      setNewPackage({
        ...newPackage,
        [name]: value
          .split(',')
          .map((s) => s.trim())
          .filter((s) => s),
      });
    } else {
      setNewPackage({ ...newPackage, [name]: value });
    }
  };

  const handleSavePackage = async () => {
    if (
      !newPackage.name ||
      !newPackage.description ||
      newPackage.pricePerDay <= 0
    ) {
      // Fix: Removed `id` from addNotification call
      addNotification({
        message: 'Please fill all required package fields.',
        type: 'warning',
      });
      return;
    }
    try {
      if (editingPackage) {
        if (!editingPackage.id)
          throw new Error('Package ID is missing for update.');
        await updateCampaignPackage(editingPackage.id, newPackage);
        // Fix: Removed `id` from addNotification call
        addNotification({
          message: 'Package updated successfully!',
          type: 'success',
        });
      } else {
        await addCampaignPackage(newPackage as Omit<PackageTier, 'id'>);
        // Fix: Removed `id` from addNotification call
        addNotification({
          message: 'Package added successfully!',
          type: 'success',
        });
      }
      closePackageModal();
      fetchData();
    } catch (error: any) {
      // Fix: Removed `id` from addNotification call
      addNotification({
        message: `Error saving package: ${error.message}`,
        type: 'error',
      });
    }
  };

  const handleDeletePackage = async (packageId: string) => {
    if (window.confirm('Are you sure you want to delete this package?')) {
      try {
        await deleteCampaignPackage(packageId);
        // Fix: Removed `id` from addNotification call
        addNotification({
          message: 'Package deleted successfully!',
          type: 'success',
        });
        fetchData();
      } catch (error: any) {
        // Fix: Removed `id` from addNotification call
        addNotification({
          message: `Error deleting package: ${error.message}`,
          type: 'error',
        });
      }
    }
  };

  const openKitModal = () => {
    setNewKit({ name: '', url: '' });
    setIsKitModalOpen(true);
  };

  const closeKitModal = () => {
    setIsKitModalOpen(false);
  };

  const handleKitChange = (e: FormChangeEvent) => {
    setNewKit({ ...newKit, [e.target.name]: e.target.value });
  };

  const handleSaveKit = async () => {
    if (!newKit.name || !newKit.url) {
      // Fix: Removed `id` from addNotification call
      addNotification({
        message: 'Please fill all required kit fields.',
        type: 'warning',
      });
      return;
    }
    try {
      await addPopUpKitDesign({
        name: newKit.name,
        url: newKit.url,
        uploadedBy: authContext.currentUser?.uid || 'admin_unknown',
        uploadDate: new Date(),
      });
      // Fix: Removed `id` from addNotification call
      addNotification({
        message: 'Pop-Up Kit uploaded successfully!',
        type: 'success',
      });
      closeKitModal();
      fetchData();
    } catch (error: any) {
      // Fix: Removed `id` from addNotification call
      addNotification({
        message: `Error uploading kit: ${error.message}`,
        type: 'error',
      });
    }
  };

  const totalCampaigns = campaigns.length;
  const totalPromoters = promoters.length;
  const bookedPromoters = campaigns.reduce(
    (acc, campaign) =>
      acc +
      campaign.promoterBookings.filter((b) => b.status === 'confirmed').length,
    0
  );
  const estimatedRevenue = campaigns.reduce((acc, campaign) => {
    const pkg = packages.find((p) => p.id === campaign.packageTierId);
    return (
      acc +
      (pkg
        ? pkg.pricePerDay * campaign.durationDays * campaign.numberOfPromoters
        : 0)
    );
  }, 0);

  // Fix: Explicitly cast accessor strings to keyof UserProfile
  const promoterColumns: Column<UserProfile>[] = [
    { header: 'Name', accessor: 'displayName' as keyof UserProfile },
    { header: 'Email', accessor: 'email' as keyof UserProfile },
    { header: 'Location', accessor: 'location' as keyof UserProfile },
    {
      header: 'Approved',
      accessor: (p: UserProfile) => (p.isApproved ? 'Yes' : 'No'),
    },
    {
      header: 'Actions',
      accessor: 'uid' as keyof UserProfile,
      render: (promoter: UserProfile) => (
        <div className="flex space-x-2">
          {!promoter.isApproved ? (
            <Button
              variant="primary"
              size="sm"
              onClick={() => handleApprovePromoter(promoter.uid, true)}
            >
              Approve
            </Button>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleApprovePromoter(promoter.uid, false)}
            >
              Reject
            </Button>
          )}
        </div>
      ),
    },
  ];

  // Fix: Explicitly cast accessor strings to keyof Campaign
  const campaignColumns: Column<Campaign>[] = [
    { header: 'Brand', accessor: 'brandName' as keyof Campaign },
    { header: 'Location', accessor: 'location' as keyof Campaign },
    {
      header: 'Dates',
      accessor: (c: Campaign) =>
        `${c.startDate.toLocaleDateString()} - ${c.endDate.toLocaleDateString()}`,
    },
    { header: 'Promoters', accessor: 'numberOfPromoters' as keyof Campaign },
    { header: 'Package', accessor: 'packageTierName' as keyof Campaign },
    { header: 'Status', accessor: 'status' as keyof Campaign },
  ];

  // Fix: Explicitly cast accessor strings to keyof PackageTier
  const packageColumns: Column<PackageTier>[] = [
    { header: 'Name', accessor: 'name' as keyof PackageTier },
    { header: 'Description', accessor: 'description' as keyof PackageTier },
    { header: 'Price/Day', accessor: (p: PackageTier) => `$${p.pricePerDay}` },
    { header: 'Features', accessor: (p: PackageTier) => p.features.join(', ') },
    {
      header: 'Actions',
      accessor: 'id' as keyof PackageTier,
      render: (pkg: PackageTier) => (
        <div className="flex space-x-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => openPackageModal(pkg)}
          >
            Edit
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => handleDeletePackage(pkg.id)}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  // Fix: Explicitly cast accessor strings to keyof PopUpKitDesign
  const kitColumns: Column<PopUpKitDesign>[] = [
    { header: 'Name', accessor: 'name' as keyof PopUpKitDesign },
    {
      header: 'URL',
      accessor: 'url' as keyof PopUpKitDesign,
      render: (kit: PopUpKitDesign) => (
        <a
          href={kit.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-indigo-600 hover:underline"
        >
          View
        </a>
      ),
    },
    { header: 'Uploaded By', accessor: 'uploadedBy' as keyof PopUpKitDesign },
    {
      header: 'Date',
      accessor: (kit: PopUpKitDesign) => kit.uploadDate.toLocaleDateString(),
    },
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-80px)]">
        <Loader message="Loading admin data..." />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-8">
      <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-8">
        Admin Portal
      </h1>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-gray-800 mb-6">
          Analytics Overview
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <DashboardCard
            title="Total Campaigns"
            value={totalCampaigns}
            description="All campaigns created on the platform"
            icon={
              <svg
                className="w-8 h-8"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2m-6 0h6"
                ></path>
              </svg>
            }
          />
          <DashboardCard
            title="Promoters Booked"
            value={`${bookedPromoters} / ${totalPromoters}`}
            description="Confirmed promoters across all campaigns"
            icon={
              <svg
                className="w-8 h-8"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M17 20h-2v-2a4 4 0 00-4-4H9a4 4 0 00-4 4v2H3m14 0h2a2 2 0 002-2v-2a2 2 0 00-2-2H7a2 2 0 00-2 2v2a2 2 0 002 2h2m4-9a4 4 0 11-8 0 4 4 0 018 0z"
                ></path>
              </svg>
            }
          />
          <DashboardCard
            title="Est. Revenue"
            value={`$${estimatedRevenue.toLocaleString()}`}
            description="Revenue from confirmed campaign bookings"
            icon={
              <svg
                className="w-8 h-8"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1L21 6h-6m-6 2a6 6 0 00-4.752 2.07M12 12v4.001m0-8h.01M12 12H9.284c-.695 0-1.354.305-1.764.848L4 16m2.056 2.056L1.673 20M5 13H2a1 1 0 00-1 1v2a1 1 0 001 1h3M12 14v.01"
                ></path>
              </svg>
            }
          />
        </div>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-gray-800 mb-6">
          Promoter Profiles
        </h2>
        <Table<UserProfile>
          data={promoters}
          columns={promoterColumns}
          keyAccessor="uid"
          emptyMessage="No promoter profiles found."
        />
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-gray-800 mb-6">
          Active Campaigns
        </h2>
        <Table<Campaign>
          data={campaigns.filter(
            (c) =>
              c.status === CampaignStatus.ACTIVE ||
              c.status === CampaignStatus.PENDING
          )}
          columns={campaignColumns}
          keyAccessor="id"
          emptyMessage="No active or pending campaigns found."
        />
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center justify-between">
          Campaign Packages
          <Button
            variant="primary"
            size="sm"
            onClick={() => openPackageModal()}
          >
            Add New Package
          </Button>
        </h2>
        <Table<PackageTier>
          data={packages}
          columns={packageColumns}
          keyAccessor="id"
          emptyMessage="No campaign packages defined."
        />
        <Modal
          isOpen={isPackageModalOpen}
          onClose={closePackageModal}
          title={
            editingPackage
              ? 'Edit Campaign Package'
              : 'Add New Campaign Package'
          }
        >
          <Input
            id="packageName"
            label="Package Name"
            name="name"
            value={newPackage.name || ''}
            onChange={handlePackageChange}
            required
          />
          <Textarea
            id="packageDescription"
            label="Description"
            name="description"
            value={newPackage.description || ''}
            onChange={handlePackageChange}
            required
            rows={3}
          />
          <Input
            id="packagePrice"
            label="Price Per Day ($)"
            name="pricePerDay"
            type="number"
            value={newPackage.pricePerDay || 0}
            onChange={handlePackageChange}
            required
            min="0"
          />
          <Input
            id="packageFeatures"
            label="Features (comma-separated)"
            name="features"
            value={newPackage.features?.join(', ') || ''}
            onChange={handlePackageChange}
          />
          <Input
            id="packageZones"
            label="Zones (comma-separated)"
            name="zones"
            value={newPackage.zones?.join(', ') || ''}
            onChange={handlePackageChange}
          />
          <Input
            id="packageCategories"
            label="Categories (comma-separated)"
            name="categories"
            value={newPackage.categories?.join(', ') || ''}
            onChange={handlePackageChange}
          />
          <div className="flex justify-end space-x-2 mt-6">
            <Button variant="secondary" onClick={closePackageModal}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSavePackage}>
              {editingPackage ? 'Update Package' : 'Create Package'}
            </Button>
          </div>
        </Modal>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center justify-between">
          Pop-Up Kit Designs
          <Button variant="primary" size="sm" onClick={openKitModal}>
            Upload New Kit
          </Button>
        </h2>
        <Table<PopUpKitDesign>
          data={kits}
          columns={kitColumns}
          keyAccessor="id"
          emptyMessage="No pop-up kits uploaded."
        />
        <Modal
          isOpen={isKitModalOpen}
          onClose={closeKitModal}
          title="Upload New Pop-Up Kit Design"
        >
          <Input
            id="kitName"
            label="Kit Name"
            name="name"
            value={newKit.name || ''}
            onChange={handleKitChange}
            required
          />
          <Input
            id="kitUrl"
            label="Design URL (Image/PDF)"
            name="url"
            type="url"
            value={newKit.url || ''}
            onChange={handleKitChange}
            required
            placeholder="https://example.com/design.jpg"
          />
          <div className="flex justify-end space-x-2 mt-6">
            <Button variant="secondary" onClick={closeKitModal}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSaveKit}>
              Upload Kit
            </Button>
          </div>
        </Modal>
      </section>
    </div>
  );
};

export default AdminDashboard;
