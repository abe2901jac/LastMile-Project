// src/pages/PromoterDashboard.tsx

import React, { useState, useEffect, useContext, useCallback } from 'react';
import { AuthContext } from '../App';
import {
  getCampaigns,
  updateUserProfile,
  getUserProfile,
  updateCampaign,
  getCampaignById,
} from '../services/firebaseService';
import {
  Campaign,
  UserRole,
  UserProfile,
  CampaignStatus,
  FormChangeEvent,
} from '../types'; // Import Campaign
import DashboardCard from '../components/DashboardCard';
import Loader from '../components/Loader';
import Button from '../components/Button';
import Table, { Column } from '../components/Table'; // Import Column type
import Modal from '../components/Modal';
import Textarea from '../components/Textarea';
import Input from '../components/Input';

const PromoterDashboard: React.FC = () => {
  const authContext = useContext(AuthContext);

  if (!authContext) {
    throw new Error('PromoterDashboard must be used within an AuthProvider');
  }

  const { currentUser, userProfile, addNotification } = authContext;
  const promoterId = currentUser?.uid;

  const [loading, setLoading] = useState(true);
  const [allCampaigns, setAllCampaigns] = useState<Campaign[]>([]);
  const [promoterProfile, setPromoterProfile] = useState<UserProfile | null>(
    null
  );

  const [isProofOfWorkModalOpen, setIsProofOfWorkModalOpen] = useState(false);
  const [selectedCampaignForPoW, setSelectedCampaignForPoW] =
    useState<Campaign | null>(null);
  const [proofOfWorkNotes, setProofOfWorkNotes] = useState('');
  const [proofOfWorkImageUrl, setProofOfWorkImageUrl] = useState('');

  const [isRatingModalOpen, setIsRatingModalOpen] = useState(false);
  const [selectedCampaignForRating, setSelectedCampaignForRating] =
    useState<Campaign | null>(null);
  const [rating, setRating] = useState(5); // 1-5 scale
  const [ratingNotes, setRatingNotes] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      if (!promoterId) return;
      const [campaignData, profileData] = await Promise.all([
        getCampaigns(),
        getUserProfile(promoterId),
      ]);
      setAllCampaigns(campaignData);
      setPromoterProfile(profileData);
    } catch (error: any) {
      // Fix: Removed `id` from addNotification call
      addNotification({
        message: `Error loading data: ${error.message}`,
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [promoterId, addNotification]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const availableGigs = allCampaigns.filter(
    (campaign) =>
      campaign.status === CampaignStatus.ACTIVE &&
      !(promoterProfile?.appliedCampaigns || []).includes(campaign.id) &&
      !(promoterProfile?.confirmedBookings || []).includes(campaign.id)
  );

  const myBookings = allCampaigns.filter(
    (campaign) =>
      (promoterProfile?.confirmedBookings || []).includes(campaign.id) ||
      (promoterProfile?.appliedCampaigns || []).includes(campaign.id)
  );

  const handleApplyForGig = async (campaignId: string) => {
    if (!promoterId || !promoterProfile?.isApproved) {
      // Fix: Removed `id` from addNotification call
      addNotification({
        message: 'Your profile is not approved or promoter ID is missing.',
        type: 'error',
      });
      return;
    }
    try {
      await updateUserProfile(promoterId, {
        appliedCampaigns: [
          ...(promoterProfile.appliedCampaigns || []),
          campaignId,
        ],
      });
      // Optionally update campaign to show promoter applied, depending on logic
      // Fix: Removed `id` from addNotification call
      addNotification({
        message: 'Application submitted successfully!',
        type: 'success',
      });
      fetchData();
    } catch (error: any) {
      // Fix: Removed `id` from addNotification call
      addNotification({
        message: `Error applying for gig: ${error.message}`,
        type: 'error',
      });
    }
  };

  const openProofOfWorkModal = (campaign: Campaign) => {
    setSelectedCampaignForPoW(campaign);
    setProofOfWorkNotes('');
    setProofOfWorkImageUrl('');
    setIsProofOfWorkModalOpen(true);
  };

  const submitProofOfWork = async () => {
    if (!promoterId || !selectedCampaignForPoW) return;
    if (!proofOfWorkNotes && !proofOfWorkImageUrl) {
      // Fix: Removed `id` from addNotification call
      addNotification({
        message: 'Please provide notes or an image for proof of work.',
        type: 'warning',
      });
      return;
    }

    try {
      const updatedPromoterBookings =
        selectedCampaignForPoW.promoterBookings.map((booking) => {
          if (booking.promoterId === promoterId) {
            return {
              ...booking,
              proofOfWorkUrls: booking.proofOfWorkUrls
                ? [...booking.proofOfWorkUrls, proofOfWorkImageUrl].filter(
                    Boolean
                  )
                : [proofOfWorkImageUrl].filter(Boolean),
              notes:
                (booking.notes ? booking.notes + '\n' : '') + proofOfWorkNotes,
              status: 'completed' as const, // Assuming submitting PoW marks it as completed for promoter
            };
          }
          return booking;
        });

      await updateCampaign(selectedCampaignForPoW.id, {
        promoterBookings: updatedPromoterBookings,
      });
      // Fix: Removed `id` from addNotification call
      addNotification({ message: 'Proof of work submitted!', type: 'success' });
      setIsProofOfWorkModalOpen(false);
      fetchData();
    } catch (error: any) {
      // Fix: Removed `id` from addNotification call
      addNotification({
        message: `Error submitting proof of work: ${error.message}`,
        type: 'error',
      });
    }
  };

  const openRatingModal = (campaign: Campaign) => {
    setSelectedCampaignForRating(campaign);
    setRating(5); // Default rating
    setRatingNotes('');
    setIsRatingModalOpen(true);
  };

  const submitRating = async () => {
    if (!promoterId || !selectedCampaignForRating) return;

    try {
      const updatedPromoterBookings =
        selectedCampaignForRating.promoterBookings.map((booking) => {
          if (booking.promoterId === promoterId) {
            return {
              ...booking,
              rating: rating,
              notes:
                (booking.notes ? booking.notes + '\n' : '') +
                `Promoter Feedback: ${ratingNotes}`,
            };
          }
          return booking;
        });

      await updateCampaign(selectedCampaignForRating.id, {
        promoterBookings: updatedPromoterBookings,
      });
      // Fix: Removed `id` from addNotification call
      addNotification({
        message: 'Rating submitted successfully!',
        type: 'success',
      });
      setIsRatingModalOpen(false);
      fetchData();
    } catch (error: any) {
      // Fix: Removed `id` from addNotification call
      addNotification({
        message: `Error submitting rating: ${error.message}`,
        type: 'error',
      });
    }
  };

  // Fix: Explicitly cast accessor strings to keyof Campaign
  const availableGigsColumns: Column<Campaign>[] = [
    { header: 'Brand', accessor: 'brandName' as keyof Campaign },
    { header: 'Location', accessor: 'location' as keyof Campaign },
    {
      header: 'Dates',
      accessor: (c: Campaign) =>
        `${c.startDate.toLocaleDateString()} - ${c.endDate.toLocaleDateString()}`,
    },
    { header: 'Package', accessor: 'packageTierName' as keyof Campaign },
    {
      header: 'Actions',
      accessor: 'id' as keyof Campaign,
      render: (campaign: Campaign) => (
        <Button
          variant="primary"
          size="sm"
          onClick={() => handleApplyForGig(campaign.id)}
          disabled={!promoterProfile?.isApproved}
        >
          {promoterProfile?.isApproved ? 'Apply' : 'Not Approved'}
        </Button>
      ),
    },
  ];

  // Fix: Explicitly cast accessor strings to keyof Campaign and refine status logic
  const myBookingsColumns: Column<Campaign>[] = [
    { header: 'Brand', accessor: 'brandName' as keyof Campaign },
    { header: 'Location', accessor: 'location' as keyof Campaign },
    {
      header: 'Dates',
      accessor: (c: Campaign) =>
        `${c.startDate.toLocaleDateString()} - ${c.endDate.toLocaleDateString()}`,
    },
    {
      header: 'Status',
      accessor: (c: Campaign) => {
        const promoterBooking = c.promoterBookings.find(
          (b) => b.promoterId === promoterId
        );
        if (promoterBooking) {
          return (
            promoterBooking.status.charAt(0).toUpperCase() +
            promoterBooking.status.slice(1)
          );
        }
        // If no booking entry, but the promoter applied, show 'Applied'
        if (promoterProfile?.appliedCampaigns?.includes(c.id)) {
          return 'Applied (Pending Brand Review)';
        }
        return 'N/A'; // Should ideally not be reached for items in myBookings
      },
    },
    {
      header: 'Actions',
      accessor: 'id' as keyof Campaign,
      render: (campaign: Campaign) => {
        const promoterBooking = campaign.promoterBookings.find(
          (b) => b.promoterId === promoterId
        );
        const bookingStatus = promoterBooking?.status;
        const hasApplied = promoterProfile?.appliedCampaigns?.includes(
          campaign.id
        );
        const isCompleted = bookingStatus === 'completed';
        const hasRated = promoterBooking?.rating !== undefined;

        // Render logic based on the actual booking status and application status
        if (hasApplied && !promoterBooking) {
          // Applied, but not yet processed by brand/admin (no entry in promoterBookings)
          return (
            <span className="text-gray-500 text-sm">
              Applied (Pending Brand Review)
            </span>
          );
        } else if (bookingStatus === 'pending') {
          // Brand has processed, waiting for admin approval
          return (
            <span className="text-orange-500 text-sm">
              Brand Reviewed (Pending Admin)
            </span>
          );
        } else if (bookingStatus === 'rejected') {
          return <span className="text-red-500 text-sm">Rejected</span>;
        } else if (bookingStatus === 'confirmed' && !isCompleted) {
          return (
            <Button
              variant="primary"
              size="sm"
              onClick={() => openProofOfWorkModal(campaign)}
            >
              Submit PoW
            </Button>
          );
        } else if (isCompleted && !hasRated) {
          return (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => openRatingModal(campaign)}
            >
              Rate Campaign
            </Button>
          );
        } else if (isCompleted && hasRated) {
          return <span className="text-green-600 text-sm">Rated</span>;
        }
        return null; // Fallback, should ideally cover all states
      },
    },
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-80px)]">
        <Loader message="Loading promoter data..." />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-8">
      <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-8">
        Promoter Portal
      </h1>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-gray-800 mb-6">
          Profile Status
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <DashboardCard
            title="Approval Status"
            value={
              promoterProfile?.isApproved ? 'Approved' : 'Pending Approval'
            }
            description={
              promoterProfile?.isApproved
                ? 'You can apply for campaigns!'
                : 'Your profile is under review by admin.'
            }
            icon={
              promoterProfile?.isApproved ? (
                <svg
                  className="w-8 h-8 text-green-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  ></path>
                </svg>
              ) : (
                <svg
                  className="w-8 h-8 text-yellow-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M8.228 9.228A4 4 0 0010 12h6a4 4 0 00-.772-2.772M9 5a2 2 0 00-2 2v2m0 0a2 2 0 002 2h2m4-4a2 2 0 00-2-2V9m0 0a2 2 0 002 2h2m4-4a2 2 0 00-2-2V9m0 0a2 2 0 002 2h2"
                  ></path>
                </svg>
              )
            }
          />
          <DashboardCard
            title="Confirmed Bookings"
            value={
              myBookings.filter((c) =>
                c.promoterBookings.some(
                  (b) => b.promoterId === promoterId && b.status === 'confirmed'
                )
              ).length
            }
            description="Number of campaigns you are confirmed for"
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
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M12 11.586l-1.172 1.172a4 4 0 005.656 0l1.172-1.172m-7.328 1.172A4 4 0 016.343 13.586L5.172 14.758"
                ></path>
              </svg>
            }
          />
        </div>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-gray-800 mb-6">
          Available Gigs
        </h2>
        <Table<Campaign>
          data={availableGigs}
          columns={availableGigsColumns}
          keyAccessor="id"
          emptyMessage="No available gigs matching your criteria."
        />
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-gray-800 mb-6">
          My Bookings & Applications
        </h2>
        <Table<Campaign>
          data={myBookings}
          columns={myBookingsColumns}
          keyAccessor="id"
          emptyMessage="You have no current bookings or applications."
        />
        <Modal
          isOpen={isProofOfWorkModalOpen}
          onClose={() => setIsProofOfWorkModalOpen(false)}
          title={`Submit Proof of Work for ${
            selectedCampaignForPoW?.brandName || ''
          } - ${selectedCampaignForPoW?.location || ''}`}
        >
          <Textarea
            id="powNotes"
            label="Notes / Report"
            value={proofOfWorkNotes}
            onChange={(e: FormChangeEvent) =>
              setProofOfWorkNotes(e.target.value)
            }
            rows={5}
            required
            placeholder="Describe your activities, achievements, or any issues during the pop-up."
          />
          <Input
            id="powImageUrl"
            label="Proof Image URL (e.g., photo of setup/activity)"
            type="url"
            value={proofOfWorkImageUrl}
            onChange={(e: FormChangeEvent) =>
              setProofOfWorkImageUrl(e.target.value)
            }
            placeholder="https://picsum.photos/id/1/400/300"
          />
          <div className="flex justify-end space-x-2 mt-6">
            <Button
              variant="secondary"
              onClick={() => setIsProofOfWorkModalOpen(false)}
            >
              Cancel
            </Button>
            <Button variant="primary" onClick={submitProofOfWork}>
              Submit Proof
            </Button>
          </div>
        </Modal>

        <Modal
          isOpen={isRatingModalOpen}
          onClose={() => setIsRatingModalOpen(false)}
          title={`Rate Campaign: ${
            selectedCampaignForRating?.brandName || ''
          } - ${selectedCampaignForRating?.location || ''}`}
        >
          <div className="mb-4">
            <label
              htmlFor="rating"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Your Rating (1-5 Stars)
            </label>
            <input
              id="rating"
              type="range"
              min="1"
              max="5"
              step="1"
              value={rating}
              onChange={(e: FormChangeEvent) =>
                setRating(parseInt(e.target.value, 10))
              }
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer range-lg dark:bg-gray-700"
            />
            <div className="flex justify-between text-xs px-2 text-gray-600">
              <span>1</span>
              <span>2</span>
              <span>3</span>
              <span>4</span>
              <span>5</span>
            </div>
          </div>
          <Textarea
            id="ratingNotes"
            label="Feedback Notes (anonymous to brand)"
            value={ratingNotes}
            onChange={(e: FormChangeEvent) => setRatingNotes(e.target.value)}
            rows={4}
            placeholder="Share your experience (e.g., communication, setup, support). This feedback is anonymous."
          />
          <div className="flex justify-end space-x-2 mt-6">
            <Button
              variant="secondary"
              onClick={() => setIsRatingModalOpen(false)}
            >
              Cancel
            </Button>
            <Button variant="primary" onClick={submitRating}>
              Submit Rating
            </Button>
          </div>
        </Modal>
      </section>
    </div>
  );
};

export default PromoterDashboard;
