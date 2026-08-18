import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, collection, query, where, getDocs, addDoc, deleteDoc } from 'firebase/firestore';
import { auth, db, loginWithGoogle, logoutUser, testConnection, handleFirestoreError, OperationType } from '../lib/firebase';
import { UserProfile, AppLanguage, SavedSchemeItem, GovNotification } from '../types';

interface AuthContextType {
  currentUser: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  updateLanguage: (lang: AppLanguage) => Promise<void>;
  updateZipCode: (zip: string) => Promise<void>;
  updateUserProfileFields: (fields: Partial<UserProfile>) => Promise<void>;
  selectedLanguage: AppLanguage;
  setSelectedLanguage: (lang: AppLanguage) => void;
  userZipCode: string;
  setUserZipCode: (zip: string) => void;
  savedSchemes: SavedSchemeItem[];
  saveSchemeToProfile: (scheme: { id: string; name: string; category: string; benefitsSummary: string; officialPortalUrl: string }) => Promise<void>;
  removeSavedScheme: (savedId: string) => Promise<void>;
  notifications: GovNotification[];
}

const DEFAULT_NOTIFICATIONS: GovNotification[] = [
  {
    id: 'notif-1',
    title: 'PM-KISAN 19th Installment e-KYC Reminder',
    message: 'Ensure your Aadhaar OTP / Biometric e-KYC is completed before the cut-off date on pmkisan.gov.in to avoid DBT payment hold.',
    category: 'e-KYC',
    date: 'Active',
    isUrgent: true,
    linkTab: 'schemes',
  },
  {
    id: 'notif-2',
    title: 'Ayushman Bharat Senior Citizens (70+) Enrolment Open',
    message: 'All citizens aged 70 and above can now register for the ₹5 Lakh free health cover card with only Aadhaar e-KYC.',
    category: 'New Scheme',
    date: 'Active',
    linkTab: 'schemes',
  },
  {
    id: 'notif-3',
    title: 'Majhi Ladki Bahin Yojana Verification',
    message: 'Monthly disbursement of ₹1,500 requires active bank Aadhaar NPCI seeding. Check status under Dashboard.',
    category: 'Verification',
    date: 'This Month',
    linkTab: 'dashboard',
  },
  {
    id: 'notif-4',
    title: 'Fraud Alert: Beware of fake SMS links offering free smartphones',
    message: 'Government does not send third-party APK links or ask for processing fees. Use our Scam Alert tab to verify any message.',
    category: 'Alert',
    date: 'Security Alert',
    isUrgent: true,
    linkTab: 'scam_alert',
  },
];

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedLanguage, setSelectedLanguage] = useState<AppLanguage>('English');
  const [userZipCode, setUserZipCode] = useState<string>('410207');
  const [userSector, setUserSector] = useState<string>('Mohopada (Main Market & Town)');
  const [savedSchemes, setSavedSchemes] = useState<SavedSchemeItem[]>([]);
  const [notifications] = useState<GovNotification[]>(DEFAULT_NOTIFICATIONS);

  useEffect(() => {
    // Test initial connection on boot as mandated
    testConnection();

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        try {
          const userDocRef = doc(db, 'users', user.uid);
          const docSnap = await getDoc(userDocRef);
          if (docSnap.exists()) {
            const data = docSnap.data() as UserProfile;
            setUserProfile(data);
            if (data.preferredLanguage) setSelectedLanguage(data.preferredLanguage);
            if (data.zipCode) setUserZipCode(data.zipCode);
            if (data.rasayaniSector) setUserSector(data.rasayaniSector);
          } else {
            // Create user profile in Firestore for Rasayani resident
            const newProfile: UserProfile = {
              id: user.uid,
              email: user.email || '',
              displayName: user.displayName || 'Rasayani Citizen',
              photoURL: user.photoURL || undefined,
              preferredLanguage: 'English',
              state: 'Maharashtra',
              city: 'Rasayani',
              district: 'Raigad',
              zipCode: '410207',
              rasayaniSector: 'Mohopada (Main Market & Town)',
              isRasayaniResident: true,
              age: 28,
              occupation: 'Farmer / Kisan',
              annualIncome: 180000,
              category: 'General',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            };
            await setDoc(userDocRef, newProfile);
            setUserProfile(newProfile);
          }

          // Fetch saved schemes for this user
          fetchSavedSchemes(user.uid);
        } catch (error) {
          console.error('Error fetching user profile:', error);
          handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
        }
      } else {
        setUserProfile(null);
        setSavedSchemes([]);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const fetchSavedSchemes = async (userId: string) => {
    try {
      const q = query(collection(db, 'saved_schemes'), where('userId', '==', userId));
      const snap = await getDocs(q);
      const list: SavedSchemeItem[] = [];
      snap.forEach((d) => {
        list.push({ id: d.id, ...(d.data() as Omit<SavedSchemeItem, 'id'>) });
      });
      setSavedSchemes(list);
    } catch (err) {
      console.warn('Could not fetch saved schemes from Firestore:', err);
    }
  };

  const saveSchemeToProfile = async (scheme: { id: string; name: string; category: string; benefitsSummary: string; officialPortalUrl: string }) => {
    if (!currentUser) return;
    try {
      // Check if already saved
      if (savedSchemes.some((s) => s.schemeId === scheme.id)) return;

      const newItemData = {
        userId: currentUser.uid,
        schemeId: scheme.id,
        schemeName: scheme.name,
        category: scheme.category,
        benefitsSummary: scheme.benefitsSummary,
        portalUrl: scheme.officialPortalUrl,
        savedAt: new Date().toISOString(),
      };

      const docRef = await addDoc(collection(db, 'saved_schemes'), newItemData);
      setSavedSchemes((prev) => [...prev, { id: docRef.id, ...newItemData }]);
    } catch (err) {
      console.error('Error saving scheme:', err);
    }
  };

  const removeSavedScheme = async (savedId: string) => {
    if (!currentUser) return;
    try {
      await deleteDoc(doc(db, 'saved_schemes', savedId));
      setSavedSchemes((prev) => prev.filter((s) => s.id !== savedId));
    } catch (err) {
      console.error('Error removing saved scheme:', err);
    }
  };

  const signIn = async () => {
    try {
      await loginWithGoogle();
    } catch (error) {
      console.error('Sign in failed', error);
      throw error;
    }
  };

  const signOut = async () => {
    try {
      await logoutUser();
      setUserProfile(null);
      setSavedSchemes([]);
    } catch (error) {
      console.error('Sign out failed', error);
      throw error;
    }
  };

  const updateLanguage = async (lang: AppLanguage) => {
    setSelectedLanguage(lang);
    if (currentUser && userProfile) {
      try {
        const userDocRef = doc(db, 'users', currentUser.uid);
        await updateDoc(userDocRef, {
          preferredLanguage: lang,
          updatedAt: new Date().toISOString(),
        });
        setUserProfile((prev) => (prev ? { ...prev, preferredLanguage: lang } : null));
      } catch (error) {
        console.error('Failed to update language preference in Firestore', error);
        handleFirestoreError(error, OperationType.UPDATE, `users/${currentUser.uid}`);
      }
    }
  };

  const updateZipCode = async (zip: string) => {
    setUserZipCode(zip);
    if (currentUser && userProfile) {
      try {
        const userDocRef = doc(db, 'users', currentUser.uid);
        await updateDoc(userDocRef, {
          zipCode: zip,
          updatedAt: new Date().toISOString(),
        });
        setUserProfile((prev) => (prev ? { ...prev, zipCode: zip } : null));
      } catch (error) {
        console.error('Failed to update zip code in Firestore', error);
        handleFirestoreError(error, OperationType.UPDATE, `users/${currentUser.uid}`);
      }
    }
  };

  const updateUserProfileFields = async (fields: Partial<UserProfile>) => {
    if (!currentUser || !userProfile) return;
    try {
      const userDocRef = doc(db, 'users', currentUser.uid);
      const updateData = {
        ...fields,
        updatedAt: new Date().toISOString(),
      };
      await updateDoc(userDocRef, updateData);
      setUserProfile((prev) => (prev ? { ...prev, ...fields } : null));
    } catch (error) {
      console.error('Failed to update profile fields', error);
      handleFirestoreError(error, OperationType.UPDATE, `users/${currentUser.uid}`);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        userProfile,
        loading,
        signIn,
        signOut,
        updateLanguage,
        updateZipCode,
        updateUserProfileFields,
        selectedLanguage,
        setSelectedLanguage,
        userZipCode,
        setUserZipCode,
        savedSchemes,
        saveSchemeToProfile,
        removeSavedScheme,
        notifications,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
