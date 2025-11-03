// src/services/firebaseService.ts

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  doc,
  setDoc,
  getDoc,
  collection,
  query,
  where,
  getDocs,
  updateDoc,
  deleteDoc,
  addDoc,
} from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';
import {
  UserRole,
  UserProfile,
  Campaign, // Import Campaign
  PackageTier,
  PopUpKitDesign,
  CampaignStatus,
} from '../types';
import {
  MOCK_ADMIN_EMAIL,
  MOCK_ADMIN_PASSWORD,
  MOCK_BRAND_EMAIL,
  MOCK_BRAND_PASSWORD,
  MOCK_PROMOTER_EMAIL,
  MOCK_PROMOTER_PASSWORD,
  MOCK_PACKAGE_TIERS,
  MOCK_POPUP_KITS,
} from '../constants';

// --- Authentication ---
export const signInUser = async (
  email: string,
  password: string
): Promise<FirebaseUser> => {
  const userCredential = await signInWithEmailAndPassword(
    auth,
    email,
    password
  );
  return userCredential.user;
};

export const signUpUser = async (
  email: string,
  password: string,
  role: UserRole,
  displayName?: string
): Promise<FirebaseUser> => {
  const userCredential = await createUserWithEmailAndPassword(
    auth,
    email,
    password
  );
  const user = userCredential.user;

  const newUserProfile: UserProfile = {
    uid: user.uid,
    email: user.email!,
    role: role,
    displayName: displayName || user.email!,
    createdAt: new Date(),
    isApproved: role === UserRole.PROMOTER ? false : true, // Promoters need approval
  };

  await setUserProfile(user.uid, newUserProfile);
  return user;
};

export const signOutUser = async (): Promise<void> => {
  await signOut(auth);
};

export const onAuthChange = (callback: (user: FirebaseUser | null) => void) => {
  return onAuthStateChanged(auth, callback);
};

// --- User Profiles (Firestore) ---
export const getUserProfile = async (
  uid: string
): Promise<UserProfile | null> => {
  const docRef = doc(db, 'userProfiles', uid);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    const data = docSnap.data();
    return {
      ...data,
      createdAt: data.createdAt.toDate(), // Convert Firestore Timestamp to Date
      // Ensure other date fields are converted if they exist
    } as UserProfile;
  }
  return null;
};

export const setUserProfile = async (
  uid: string,
  profile: UserProfile
): Promise<void> => {
  const docRef = doc(db, 'userProfiles', uid);
  await setDoc(
    docRef,
    { ...profile, createdAt: profile.createdAt || new Date() },
    { merge: true }
  );
};

export const updateUserProfile = async (
  uid: string,
  updates: Partial<UserProfile>
): Promise<void> => {
  const docRef = doc(db, 'userProfiles', uid);
  await updateDoc(docRef, updates);
};

export const getAllPromoterProfiles = async (): Promise<UserProfile[]> => {
  const q = query(
    collection(db, 'userProfiles'),
    where('role', '==', UserRole.PROMOTER)
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map((doc) => ({
    ...doc.data(),
    createdAt: doc.data().createdAt.toDate(),
  })) as UserProfile[];
};

// --- Campaign Packages (Firestore) ---
export const getCampaignPackages = async (): Promise<PackageTier[]> => {
  const q = query(collection(db, 'campaignPackages'));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as PackageTier[];
};

export const addCampaignPackage = async (
  packageTier: Omit<PackageTier, 'id'>
): Promise<PackageTier> => {
  const docRef = await addDoc(collection(db, 'campaignPackages'), packageTier);
  return { id: docRef.id, ...packageTier };
};

export const updateCampaignPackage = async (
  id: string,
  updates: Partial<PackageTier>
): Promise<void> => {
  const docRef = doc(db, 'campaignPackages', id);
  await updateDoc(docRef, updates);
};

export const deleteCampaignPackage = async (id: string): Promise<void> => {
  const docRef = doc(db, 'campaignPackages', id);
  await deleteDoc(docRef);
};

// --- Pop-Up Kit Designs (Firestore) ---
export const getPopUpKitDesigns = async (): Promise<PopUpKitDesign[]> => {
  const q = query(collection(db, 'popUpKitDesigns'));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    uploadDate: doc.data().uploadDate.toDate(),
  })) as PopUpKitDesign[];
};

export const addPopUpKitDesign = async (
  design: Omit<PopUpKitDesign, 'id'>
): Promise<PopUpKitDesign> => {
  const docRef = await addDoc(collection(db, 'popUpKitDesigns'), design);
  return { id: docRef.id, ...design };
};

// --- Campaigns (Firestore) ---
export const getCampaigns = async (brandId?: string): Promise<Campaign[]> => {
  const campaignsRef = collection(db, 'campaigns');
  let q;
  if (brandId) {
    q = query(campaignsRef, where('brandId', '==', brandId));
  } else {
    q = query(campaignsRef);
  }
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    startDate: doc.data().startDate.toDate(),
    endDate: doc.data().endDate.toDate(),
    createdAt: doc.data().createdAt.toDate(),
    updatedAt: doc.data().updatedAt.toDate(),
  })) as Campaign[];
};

export const getCampaignById = async (
  campaignId: string
): Promise<Campaign | null> => {
  const docRef = doc(db, 'campaigns', campaignId);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    const data = docSnap.data();
    return {
      id: docSnap.id,
      ...data,
      startDate: data.startDate.toDate(),
      endDate: data.endDate.toDate(),
      createdAt: data.createdAt.toDate(),
      updatedAt: data.updatedAt.toDate(),
    } as Campaign;
  }
  return null;
};

export const addCampaign = async (
  campaign: Omit<Campaign, 'id'>
): Promise<Campaign> => {
  const docRef = await addDoc(collection(db, 'campaigns'), {
    ...campaign,
    createdAt: campaign.createdAt || new Date(),
    updatedAt: campaign.updatedAt || new Date(),
  });
  return { id: docRef.id, ...campaign };
};

export const updateCampaign = async (
  id: string,
  updates: Partial<Campaign>
): Promise<void> => {
  const docRef = doc(db, 'campaigns', id);
  await updateDoc(docRef, { ...updates, updatedAt: new Date() });
};

export const deleteCampaign = async (id: string): Promise<void> => {
  const docRef = doc(db, 'campaigns', id);
  await deleteDoc(docRef);
};

// --- Demo Data Population ---
export const populateDemoData = async () => {
  console.log('Checking if demo data needs to be populated...');

  const usersCollection = collection(db, 'userProfiles');
  const usersSnapshot = await getDocs(usersCollection);

  if (usersSnapshot.empty) {
    console.log('Populating demo data...');

    // 1. Create users
    let adminUser: FirebaseUser;
    let brandUser: FirebaseUser;
    let promoterUser: FirebaseUser;

    try {
      adminUser = await signUpUser(
        MOCK_ADMIN_EMAIL,
        MOCK_ADMIN_PASSWORD,
        UserRole.ADMIN,
        'Admin User'
      );
      console.log('Admin user created/signed up.');
    } catch (e: any) {
      if (e.code === 'auth/email-already-in-use') {
        adminUser = await signInUser(MOCK_ADMIN_EMAIL, MOCK_ADMIN_PASSWORD);
        console.log('Admin user already exists, signed in.');
      } else {
        console.error('Error creating admin user:', e);
        throw e;
      }
    }

    try {
      brandUser = await signUpUser(
        MOCK_BRAND_EMAIL,
        MOCK_BRAND_PASSWORD,
        UserRole.BRAND,
        'Acme Brand'
      );
      console.log('Brand user created/signed up.');
    } catch (e: any) {
      if (e.code === 'auth/email-already-in-use') {
        brandUser = await signInUser(MOCK_BRAND_EMAIL, MOCK_BRAND_PASSWORD);
        console.log('Brand user already exists, signed in.');
      } else {
        console.error('Error creating brand user:', e);
        throw e;
      }
    }

    try {
      promoterUser = await signUpUser(
        MOCK_PROMOTER_EMAIL,
        MOCK_PROMOTER_PASSWORD,
        UserRole.PROMOTER,
        'Jane Doe Promoter'
      );
      console.log('Promoter user created/signed up.');
    } catch (e: any) {
      if (e.code === 'auth/email-already-in-use') {
        promoterUser = await signInUser(
          MOCK_PROMOTER_EMAIL,
          MOCK_PROMOTER_PASSWORD
        );
        console.log('Promoter user already exists, signed in.');
      } else {
        console.error('Error creating promoter user:', e);
        throw e;
      }
    }

    // 2. Set up detailed profiles
    await setUserProfile(adminUser.uid, {
      uid: adminUser.uid,
      email: MOCK_ADMIN_EMAIL,
      role: UserRole.ADMIN,
      displayName: 'Admin User',
      createdAt: new Date(),
      approvedProfiles: [promoterUser.uid], // Admin pre-approves promoter
    });

    await setUserProfile(brandUser.uid, {
      uid: brandUser.uid,
      email: MOCK_BRAND_EMAIL,
      role: UserRole.BRAND,
      displayName: 'Acme Brand',
      brandName: 'Acme Innovations',
      brandGuidelinesUrl: 'https://picsum.photos/id/240/600/400',
      createdAt: new Date(),
    });

    await setUserProfile(promoterUser.uid, {
      uid: promoterUser.uid,
      email: MOCK_PROMOTER_EMAIL,
      role: UserRole.PROMOTER,
      displayName: 'Jane Doe',
      promoterName: 'Jane Doe',
      bio: 'Experienced promoter specializing in tech and lifestyle brands.',
      location: 'New York, NY',
      isApproved: true,
      profileImageUrl: 'https://picsum.photos/id/64/200/200',
      createdAt: new Date(),
      appliedCampaigns: [],
      confirmedBookings: [],
    });

    // 3. Add Campaign Packages
    for (const pkg of MOCK_PACKAGE_TIERS) {
      // Check if package already exists to prevent duplicates on re-runs
      const pkgQuery = query(
        collection(db, 'campaignPackages'),
        where('id', '==', pkg.id)
      );
      const pkgSnapshot = await getDocs(pkgQuery);
      if (pkgSnapshot.empty) {
        await addDoc(collection(db, 'campaignPackages'), pkg); // Firestore will assign a new ID
      }
    }

    // 4. Add Pop-Up Kit Designs
    for (const kit of MOCK_POPUP_KITS) {
      const kitQuery = query(
        collection(db, 'popUpKitDesigns'),
        where('id', '==', kit.id)
      );
      const kitSnapshot = await getDocs(kitQuery);
      if (kitSnapshot.empty) {
        await addDoc(collection(db, 'popUpKitDesigns'), kit);
      }
    }

    // 5. Add a Demo Campaign
    const demoCampaign: Omit<Campaign, 'id'> = {
      brandId: brandUser.uid,
      brandName: 'Acme Innovations',
      location: 'Times Square, New York',
      startDate: new Date(new Date().setDate(new Date().getDate() + 7)), // 7 days from now
      endDate: new Date(new Date().setDate(new Date().getDate() + 10)), // 10 days from now
      durationDays: 3,
      numberOfPromoters: 1,
      packageTierId: MOCK_PACKAGE_TIERS[0].id,
      packageTierName: MOCK_PACKAGE_TIERS[0].name,
      status: CampaignStatus.PENDING,
      promoterBookings: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      campaignDetails: 'Promoting our new smart device with interactive demos.',
      brandGuidelinesUrl: 'https://picsum.photos/id/240/600/400',
      mockReach: Math.floor(Math.random() * (50000 - 5000 + 1)) + 5000, // Mock data
      mockEngagement: Math.floor(Math.random() * (5000 - 500 + 1)) + 500, // Mock data
    };
    const campaignDoc = await addCampaign(demoCampaign);

    // Promoter applies to the campaign
    const updatedPromoterProfile = await getUserProfile(promoterUser.uid);
    if (updatedPromoterProfile) {
      await updateUserProfile(promoterUser.uid, {
        appliedCampaigns: [
          ...(updatedPromoterProfile.appliedCampaigns || []),
          campaignDoc.id,
        ],
      });
    }

    // Admin approves promoter for campaign (mocked, typically happens via admin portal)
    await updateCampaign(campaignDoc.id, {
      promoterBookings: [
        {
          promoterId: promoterUser.uid,
          status: 'confirmed',
        },
      ],
      status: CampaignStatus.ACTIVE,
    });

    const confirmedPromoterProfile = await getUserProfile(promoterUser.uid);
    if (confirmedPromoterProfile) {
      await updateUserProfile(promoterUser.uid, {
        confirmedBookings: [
          ...(confirmedPromoterProfile.confirmedBookings || []),
          campaignDoc.id,
        ],
      });
    }

    console.log('Demo data population complete.');
  } else {
    console.log('Demo data already exists, skipping population.');
  }
};
