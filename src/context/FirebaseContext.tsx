import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  GoogleAuthProvider,
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  auth,
  clearCachedAccessToken,
  db,
  getCachedAccessToken,
  googleProvider,
  handleFirestoreError,
  OperationType,
  setCachedAccessToken,
} from '../lib/firebase';
import {
  ChefRequestInput,
  ChefRequestStatus,
  InquiryInput,
  InquiryStatus,
  LaunchTimeline,
  LIMITS,
  sanitizePhotoUrl,
  slugifyCityId,
  SolutionTier,
  validateChefRequestInput,
  validateDisplayName,
  validateInquiryInput,
} from '../lib/validation';
import { GmailAuthExpiredError, sendGmailMessage } from '../lib/gmail';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  preferredSolution?: SolutionTier;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface SavedCityRecord {
  cityId: string;
  cityName: string;
  ownerId: string;
  createdAt?: Timestamp | null;
}

export interface KitchenInquiryRecord {
  id: string;
  ownerId: string;
  brandName: string;
  cityName: string;
  solutionTier: SolutionTier;
  launchTimeline: LaunchTimeline;
  notes?: string;
  status: InquiryStatus;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface ChefRequestRecord {
  id: string;
  ownerId: string;
  chefName: string;
  email: string;
  phone?: string;
  cuisineConcept: string;
  cityName: string;
  message?: string;
  status: ChefRequestStatus;
  notificationSent: boolean;
  gmailMessageId?: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface InquiryDefaults {
  cityName?: string;
  solutionTier?: SolutionTier;
}

interface FirebaseContextValue {
  authReady: boolean;
  user: User | null;
  profile: UserProfile | null;
  profileReady: boolean;
  isAdmin: boolean;
  gmailToken: string | null;
  gmailConnected: boolean;
  savedCities: SavedCityRecord[];
  inquiries: KitchenInquiryRecord[];
  chefRequests: ChefRequestRecord[];
  unnotifiedChefRequestsCount: number;
  pendingChefRequestsCount: number;
  approvedChefRequestsCount: number;
  declinedChefRequestsCount: number;
  dataLoading: boolean;
  authBusy: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<boolean>;
  connectGmail: () => Promise<string | null>;
  handleGmailTokenExpired: () => void;
  signOutUser: () => Promise<void>;
  toggleSavedCity: (cityName: string) => Promise<void>;
  submitInquiry: (input: InquiryInput) => Promise<{ ok: boolean; error?: string }>;
  withdrawInquiry: (inquiryId: string) => Promise<void>;
  deleteInquiry: (inquiryId: string) => Promise<void>;
  submitChefRequest: (
    input: ChefRequestInput
  ) => Promise<{ ok: boolean; error?: string; record?: ChefRequestRecord }>;
  sendChefRequestNotificationEmail: (
    record: ChefRequestRecord
  ) => Promise<{ ok: boolean; error?: string; messageId?: string }>;
  updateChefRequestStatus: (requestId: string, status: ChefRequestStatus) => Promise<void>;
  deleteChefRequest: (requestId: string) => Promise<void>;
  updatePreferredSolution: (tier: SolutionTier) => Promise<void>;
  updateProfileName: (name: string) => Promise<{ ok: boolean; error?: string }>;
  refreshUserData: () => Promise<void>;
  // UI modals & drawers
  authModalOpen: boolean;
  authModalReason: string | null;
  openAuthModal: (reason?: string, afterAuth?: () => void) => void;
  closeAuthModal: () => void;
  accountDrawerOpen: boolean;
  openAccountDrawer: () => void;
  closeAccountDrawer: () => void;
  inquiryModalOpen: boolean;
  inquiryDefaults: InquiryDefaults;
  openInquiryModal: (defaults?: InquiryDefaults) => void;
  closeInquiryModal: () => void;
  chefRequestModalOpen: boolean;
  openChefRequestModal: () => void;
  closeChefRequestModal: () => void;
  gmailHubOpen: boolean;
  openGmailHub: () => void;
  closeGmailHub: () => void;
  superAdminPortalOpen: boolean;
  openSuperAdminPortal: () => void;
  closeSuperAdminPortal: () => void;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

function formatAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';

  switch (code) {
    case 'auth/popup-closed-by-user':
      return 'Sign-in window was closed before completing.';
    case 'auth/cancelled-popup-request':
      return 'Another sign-in popup was already open.';
    case 'auth/popup-blocked':
      return 'Popup was blocked by your browser. Please allow popups for this site and try again.';
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized in your Firebase Auth settings yet. Add it under Authentication → Settings → Authorized domains.';
    case 'auth/network-request-failed':
      return 'Network error while connecting to Google. Check your connection and try again.';
    default:
      return error instanceof Error
        ? error.message
        : 'Unable to sign in with Google right now. Please try again.';
  }
}

export function buildChefNotificationBody(record: ChefRequestRecord): string {
  const lines = [
    'New Chef Account Request — CloudKitchens',
    '',
    `Chef Name: ${record.chefName}`,
    `Email: ${record.email}`,
    ...(record.phone ? [`Phone: ${record.phone}`] : []),
    `Concept / Cuisine: ${record.cuisineConcept}`,
    `Target City: ${record.cityName}`,
    `Status: ${record.status.toUpperCase()}`,
    ...(record.message ? ['', 'Message:', record.message] : []),
    '',
    `Request ID: ${record.id}`,
  ];
  return lines.join('\n');
}

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileReady, setProfileReady] = useState(false);
  const [gmailToken, setGmailToken] = useState<string | null>(null);
  const [savedCities, setSavedCities] = useState<SavedCityRecord[]>([]);
  const [inquiries, setInquiries] = useState<KitchenInquiryRecord[]>([]);
  const [chefRequests, setChefRequests] = useState<ChefRequestRecord[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Modal & drawer state
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalReason, setAuthModalReason] = useState<string | null>(null);
  const [accountDrawerOpen, setAccountDrawerOpen] = useState(false);
  const [inquiryModalOpen, setInquiryModalOpen] = useState(false);
  const [inquiryDefaults, setInquiryDefaults] = useState<InquiryDefaults>({});
  const [chefRequestModalOpen, setChefRequestModalOpen] = useState(false);
  const [gmailHubOpen, setGmailHubOpen] = useState(false);
  const [superAdminPortalOpen, setSuperAdminPortalOpen] = useState(false);
  const afterAuthCallbackRef = useRef<(() => void) | null>(null);
  const isSigningInRef = useRef(false);

  const isAdmin = Boolean(
    user?.emailVerified && user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );

  const ensureUserProfile = useCallback(async (firebaseUser: User): Promise<UserProfile | null> => {
    const uid = firebaseUser.uid;
    const email = firebaseUser.email?.trim() ?? '';
    if (!email || !firebaseUser.emailVerified) {
      return null;
    }

    const userPath = `users/${uid}`;
    const userRef = doc(db, 'users', uid);

    try {
      const snap = await getDoc(userRef);
      if (snap.exists()) {
        return snap.data() as UserProfile;
      }

      const safeDisplayName =
        (firebaseUser.displayName?.trim() || email.split('@')[0] || 'Operator').slice(
          0,
          LIMITS.displayNameMax
        );
      const safePhotoUrl = sanitizePhotoUrl(firebaseUser.photoURL);

      const newProfilePayload: Record<string, unknown> = {
        uid,
        displayName: safeDisplayName,
        email: email.slice(0, LIMITS.emailMax),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (safePhotoUrl) {
        newProfilePayload.photoURL = safePhotoUrl;
      }

      await setDoc(userRef, newProfilePayload);
      return {
        uid,
        displayName: safeDisplayName,
        email: email.slice(0, LIMITS.emailMax),
        ...(safePhotoUrl ? { photoURL: safePhotoUrl } : {}),
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, userPath);
    }
  }, []);

  const loadUserSubcollections = useCallback(async (firebaseUser: User) => {
    const uid = firebaseUser.uid;
    const userIsAdmin =
      firebaseUser.emailVerified &&
      firebaseUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

    setDataLoading(true);
    const savedCitiesPath = `users/${uid}/savedCities`;
    const inquiriesPath = `users/${uid}/inquiries`;
    const chefRequestsPath = 'chefRequests';

    try {
      const chefQuery = userIsAdmin
        ? query(collection(db, chefRequestsPath), limit(100))
        : query(collection(db, chefRequestsPath), where('ownerId', '==', uid), limit(50));

      const [citiesSnap, inquiriesSnap, chefSnap] = await Promise.all([
        getDocs(query(collection(db, savedCitiesPath), where('ownerId', '==', uid), limit(50))),
        getDocs(query(collection(db, inquiriesPath), where('ownerId', '==', uid), limit(50))),
        getDocs(chefQuery),
      ]);

      const nextCities: SavedCityRecord[] = citiesSnap.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          cityId: String(data.cityId ?? docSnap.id),
          cityName: String(data.cityName ?? docSnap.id),
          ownerId: String(data.ownerId ?? uid),
          createdAt: (data.createdAt as Timestamp | undefined) ?? null,
        };
      });

      const nextInquiries: KitchenInquiryRecord[] = inquiriesSnap.docs
        .map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            ownerId: String(data.ownerId ?? uid),
            brandName: String(data.brandName ?? ''),
            cityName: String(data.cityName ?? ''),
            solutionTier: (data.solutionTier as SolutionTier) ?? 'startup',
            launchTimeline: (data.launchTimeline as LaunchTimeline) ?? 'asap',
            ...(typeof data.notes === 'string' && data.notes.length > 0
              ? { notes: data.notes }
              : {}),
            status: (data.status as InquiryStatus) ?? 'submitted',
            createdAt: (data.createdAt as Timestamp | undefined) ?? null,
            updatedAt: (data.updatedAt as Timestamp | undefined) ?? null,
          };
        })
        .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));

      const nextChefRequests: ChefRequestRecord[] = chefSnap.docs
        .map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            ownerId: String(data.ownerId ?? ''),
            chefName: String(data.chefName ?? ''),
            email: String(data.email ?? ''),
            ...(typeof data.phone === 'string' && data.phone.length > 0
              ? { phone: data.phone }
              : {}),
            cuisineConcept: String(data.cuisineConcept ?? ''),
            cityName: String(data.cityName ?? ''),
            ...(typeof data.message === 'string' && data.message.length > 0
              ? { message: data.message }
              : {}),
            status: (data.status as ChefRequestStatus) ?? 'pending',
            notificationSent: Boolean(data.notificationSent),
            ...(typeof data.gmailMessageId === 'string' && data.gmailMessageId.length > 0
              ? { gmailMessageId: data.gmailMessageId }
              : {}),
            createdAt: (data.createdAt as Timestamp | undefined) ?? null,
            updatedAt: (data.updatedAt as Timestamp | undefined) ?? null,
          };
        })
        .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));

      setSavedCities(nextCities);
      setInquiries(nextInquiries);
      setChefRequests(nextChefRequests);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, chefRequestsPath);
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!active) return;
      setUser(firebaseUser);
      setAuthReady(true);

      if (!firebaseUser) {
        clearCachedAccessToken();
        setGmailToken(null);
        setProfile(null);
        setProfileReady(false);
        setSavedCities([]);
        setInquiries([]);
        setChefRequests([]);
        return;
      }

      const memToken = getCachedAccessToken();
      if (memToken) {
        setGmailToken(memToken);
      } else if (!isSigningInRef.current) {
        setGmailToken(null);
      }

      const loadedProfile = await ensureUserProfile(firebaseUser);
      if (!active) return;

      if (loadedProfile) {
        setProfile(loadedProfile);
        setProfileReady(true);
        await loadUserSubcollections(firebaseUser);
      } else {
        setProfile(null);
        setProfileReady(false);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [ensureUserProfile, loadUserSubcollections]);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const handleGmailTokenExpired = useCallback(() => {
    clearCachedAccessToken();
    setGmailToken(null);
  }, []);

  const openAuthModal = useCallback((reason?: string, afterAuth?: () => void) => {
    setAuthError(null);
    setAuthModalReason(reason ?? null);
    afterAuthCallbackRef.current = afterAuth ?? null;
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
    setAuthModalReason(null);
    afterAuthCallbackRef.current = null;
  }, []);

  const openAccountDrawer = useCallback(() => setAccountDrawerOpen(true), []);
  const closeAccountDrawer = useCallback(() => setAccountDrawerOpen(false), []);

  const openInquiryModal = useCallback(
    (defaults?: InquiryDefaults) => {
      setInquiryDefaults(defaults ?? {});
      if (!user) {
        openAuthModal('Sign in with Google to submit a kitchen launch request.', () => {
          setInquiryModalOpen(true);
        });
        return;
      }
      setInquiryModalOpen(true);
    },
    [user, openAuthModal]
  );

  const closeInquiryModal = useCallback(() => setInquiryModalOpen(false), []);

  const openChefRequestModal = useCallback(() => {
    if (!user) {
      openAuthModal(
        'Sign in with Google to request a chef account and send a notification to our team.',
        () => {
          setChefRequestModalOpen(true);
        }
      );
      return;
    }
    setChefRequestModalOpen(true);
  }, [user, openAuthModal]);

  const closeChefRequestModal = useCallback(() => setChefRequestModalOpen(false), []);

  const openGmailHub = useCallback(() => {
    if (!user) {
      openAuthModal('Sign in with Google to connect Gmail and review chef requests.', () => {
        setGmailHubOpen(true);
      });
      return;
    }
    setGmailHubOpen(true);
  }, [user, openAuthModal]);

  const closeGmailHub = useCallback(() => setGmailHubOpen(false), []);

  const openSuperAdminPortal = useCallback(() => {
    if (!user || !isAdmin) return;
    setAccountDrawerOpen(false);
    setSuperAdminPortalOpen(true);
  }, [user, isAdmin]);

  const closeSuperAdminPortal = useCallback(() => setSuperAdminPortalOpen(false), []);

  const signInWithGoogle = useCallback(async (): Promise<boolean> => {
    setAuthBusy(true);
    setAuthError(null);
    isSigningInRef.current = true;
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (credential?.accessToken) {
        setCachedAccessToken(credential.accessToken);
        setGmailToken(credential.accessToken);
      }
      setAuthModalOpen(false);
      setAuthModalReason(null);
      const pending = afterAuthCallbackRef.current;
      afterAuthCallbackRef.current = null;
      if (pending) {
        pending();
      }
      return true;
    } catch (error) {
      setAuthError(formatAuthError(error));
      return false;
    } finally {
      isSigningInRef.current = false;
      setAuthBusy(false);
    }
  }, []);

  const connectGmail = useCallback(async (): Promise<string | null> => {
    setAuthBusy(true);
    setAuthError(null);
    isSigningInRef.current = true;
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (!credential?.accessToken) {
        throw new Error('Could not obtain a Gmail access token. Please allow Gmail permission.');
      }
      setCachedAccessToken(credential.accessToken);
      setGmailToken(credential.accessToken);
      return credential.accessToken;
    } catch (error) {
      setAuthError(formatAuthError(error));
      return null;
    } finally {
      isSigningInRef.current = false;
      setAuthBusy(false);
    }
  }, []);

  const signOutUser = useCallback(async (): Promise<void> => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      clearCachedAccessToken();
      setGmailToken(null);
      await signOut(auth);
      setAccountDrawerOpen(false);
      setInquiryModalOpen(false);
      setChefRequestModalOpen(false);
      setGmailHubOpen(false);
      setSuperAdminPortalOpen(false);
    } catch (error) {
      setAuthError(formatAuthError(error));
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const refreshUserData = useCallback(async () => {
    if (!user || !profileReady) return;
    await loadUserSubcollections(user);
  }, [user, profileReady, loadUserSubcollections]);

  const toggleSavedCity = useCallback(
    async (cityName: string) => {
      if (!user) {
        openAuthModal(`Sign in with Google to save ${cityName} to your shortlist.`);
        return;
      }
      if (!profileReady) return;

      const cityId = slugifyCityId(cityName);
      if (!cityId) return;

      const docPath = `users/${user.uid}/savedCities/${cityId}`;
      const cityRef = doc(db, 'users', user.uid, 'savedCities', cityId);
      const exists = savedCities.some((item) => item.cityId === cityId);

      try {
        if (exists) {
          await deleteDoc(cityRef);
          setSavedCities((prev) => prev.filter((item) => item.cityId !== cityId));
        } else {
          const cleanName = cityName.trim().slice(0, LIMITS.cityNameMax);
          await setDoc(cityRef, {
            ownerId: user.uid,
            cityId,
            cityName: cleanName,
            createdAt: serverTimestamp(),
          });
          setSavedCities((prev) => [
            ...prev,
            { cityId, cityName: cleanName, ownerId: user.uid, createdAt: null },
          ]);
        }
      } catch (error) {
        handleFirestoreError(
          error,
          exists ? OperationType.DELETE : OperationType.CREATE,
          docPath
        );
      }
    },
    [user, profileReady, savedCities, openAuthModal]
  );

  const submitInquiry = useCallback(
    async (input: InquiryInput): Promise<{ ok: boolean; error?: string }> => {
      if (!user || !profileReady) {
        return { ok: false, error: 'Please sign in with Google first.' };
      }

      const validation = validateInquiryInput(input);
      if (!validation.valid || !validation.sanitized) {
        return { ok: false, error: validation.error ?? 'Invalid form input.' };
      }

      const inquiryRef = doc(collection(db, 'users', user.uid, 'inquiries'));
      const docPath = `users/${user.uid}/inquiries/${inquiryRef.id}`;

      const payload: Record<string, unknown> = {
        ownerId: user.uid,
        brandName: validation.sanitized.brandName,
        cityName: validation.sanitized.cityName,
        solutionTier: validation.sanitized.solutionTier,
        launchTimeline: validation.sanitized.launchTimeline,
        status: 'submitted',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (validation.sanitized.notes) {
        payload.notes = validation.sanitized.notes;
      }

      try {
        await setDoc(inquiryRef, payload);
        await loadUserSubcollections(user);
        return { ok: true };
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, docPath);
      }
    },
    [user, profileReady, loadUserSubcollections]
  );

  const withdrawInquiry = useCallback(
    async (inquiryId: string) => {
      if (!user || !profileReady) return;
      const docPath = `users/${user.uid}/inquiries/${inquiryId}`;
      const inquiryRef = doc(db, 'users', user.uid, 'inquiries', inquiryId);

      try {
        await updateDoc(inquiryRef, {
          status: 'withdrawn',
          updatedAt: serverTimestamp(),
        });
        setInquiries((prev) =>
          prev.map((item) => (item.id === inquiryId ? { ...item, status: 'withdrawn' } : item))
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, docPath);
      }
    },
    [user, profileReady]
  );

  const deleteInquiry = useCallback(
    async (inquiryId: string) => {
      if (!user || !profileReady) return;
      const docPath = `users/${user.uid}/inquiries/${inquiryId}`;
      const inquiryRef = doc(db, 'users', user.uid, 'inquiries', inquiryId);

      try {
        await deleteDoc(inquiryRef);
        setInquiries((prev) => prev.filter((item) => item.id !== inquiryId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, docPath);
      }
    },
    [user, profileReady]
  );

  const submitChefRequest = useCallback(
    async (
      input: ChefRequestInput
    ): Promise<{ ok: boolean; error?: string; record?: ChefRequestRecord }> => {
      if (!user || !profileReady || !user.email || !user.emailVerified) {
        return { ok: false, error: 'Please sign in with a verified Google account first.' };
      }

      const validation = validateChefRequestInput(input);
      if (!validation.valid || !validation.sanitized) {
        return { ok: false, error: validation.error ?? 'Invalid request details.' };
      }

      const reqRef = doc(collection(db, 'chefRequests'));
      const docPath = `chefRequests/${reqRef.id}`;

      const payload: Record<string, unknown> = {
        ownerId: user.uid,
        chefName: validation.sanitized.chefName,
        email: user.email,
        cuisineConcept: validation.sanitized.cuisineConcept,
        cityName: validation.sanitized.cityName,
        status: 'pending',
        notificationSent: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (validation.sanitized.phone) payload.phone = validation.sanitized.phone;
      if (validation.sanitized.message) payload.message = validation.sanitized.message;

      try {
        await setDoc(reqRef, payload);
        const createdRecord: ChefRequestRecord = {
          id: reqRef.id,
          ownerId: user.uid,
          chefName: validation.sanitized.chefName,
          email: user.email,
          ...(validation.sanitized.phone ? { phone: validation.sanitized.phone } : {}),
          cuisineConcept: validation.sanitized.cuisineConcept,
          cityName: validation.sanitized.cityName,
          ...(validation.sanitized.message ? { message: validation.sanitized.message } : {}),
          status: 'pending',
          notificationSent: false,
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now(),
        };
        setChefRequests((prev) => [createdRecord, ...prev]);
        return { ok: true, record: createdRecord };
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, docPath);
      }
    },
    [user, profileReady]
  );

  const sendChefRequestNotificationEmail = useCallback(
    async (
      record: ChefRequestRecord
    ): Promise<{ ok: boolean; error?: string; messageId?: string }> => {
      const token = getCachedAccessToken();
      if (!token) {
        return {
          ok: false,
          error: 'Connect your Google account with Gmail access to send this notification.',
        };
      }

      try {
        const sent = await sendGmailMessage(token, {
          to: ADMIN_EMAIL,
          subject: `[CloudKitchens] New Chef Account Request: ${record.chefName} (${record.cityName})`,
          bodyText: buildChefNotificationBody(record),
          replyTo: record.email,
        });

        const docPath = `chefRequests/${record.id}`;
        await updateDoc(doc(db, 'chefRequests', record.id), {
          notificationSent: true,
          gmailMessageId: sent.id,
          updatedAt: serverTimestamp(),
        });

        setChefRequests((prev) =>
          prev.map((item) =>
            item.id === record.id
              ? { ...item, notificationSent: true, gmailMessageId: sent.id }
              : item
          )
        );
        return { ok: true, messageId: sent.id };
      } catch (error) {
        if (error instanceof GmailAuthExpiredError) {
          handleGmailTokenExpired();
          return { ok: false, error: error.message };
        }
        return {
          ok: false,
          error: error instanceof Error ? error.message : 'Failed to send Gmail notification.',
        };
      }
    },
    [handleGmailTokenExpired]
  );

  const updateChefRequestStatus = useCallback(
    async (requestId: string, status: ChefRequestStatus) => {
      if (!user || !isAdmin) return;
      const docPath = `chefRequests/${requestId}`;
      try {
        await updateDoc(doc(db, 'chefRequests', requestId), {
          status,
          updatedAt: serverTimestamp(),
        });
        const nowTs = Timestamp.now();
        setChefRequests((prev) =>
          prev.map((item) =>
            item.id === requestId ? { ...item, status, updatedAt: nowTs } : item
          )
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, docPath);
      }
    },
    [user, isAdmin]
  );

  const deleteChefRequest = useCallback(
    async (requestId: string) => {
      if (!user) return;
      const docPath = `chefRequests/${requestId}`;
      try {
        await deleteDoc(doc(db, 'chefRequests', requestId));
        setChefRequests((prev) => prev.filter((item) => item.id !== requestId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, docPath);
      }
    },
    [user]
  );

  const updatePreferredSolution = useCallback(
    async (tier: SolutionTier) => {
      if (!user || !profileReady) return;
      const userPath = `users/${user.uid}`;
      const userRef = doc(db, 'users', user.uid);

      try {
        await updateDoc(userRef, {
          preferredSolution: tier,
          updatedAt: serverTimestamp(),
        });
        setProfile((prev) => (prev ? { ...prev, preferredSolution: tier } : prev));
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, userPath);
      }
    },
    [user, profileReady]
  );

  const updateProfileName = useCallback(
    async (name: string): Promise<{ ok: boolean; error?: string }> => {
      if (!user || !profileReady) {
        return { ok: false, error: 'You must be signed in.' };
      }
      const clean = validateDisplayName(name);
      if (!clean) {
        return {
          ok: false,
          error: `Display name must be between ${LIMITS.displayNameMin} and ${LIMITS.displayNameMax} characters.`,
        };
      }
      const userPath = `users/${user.uid}`;
      const userRef = doc(db, 'users', user.uid);

      try {
        await updateDoc(userRef, {
          displayName: clean,
          updatedAt: serverTimestamp(),
        });
        setProfile((prev) => (prev ? { ...prev, displayName: clean } : prev));
        return { ok: true };
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, userPath);
      }
    },
    [user, profileReady]
  );

  const unnotifiedChefRequestsCount = chefRequests.filter((r) => !r.notificationSent).length;
  const pendingChefRequestsCount = chefRequests.filter((r) => r.status === 'pending').length;
  const approvedChefRequestsCount = chefRequests.filter((r) => r.status === 'approved').length;
  const declinedChefRequestsCount = chefRequests.filter((r) => r.status === 'declined').length;

  return (
    <FirebaseContext.Provider
      value={{
        authReady,
        user,
        profile,
        profileReady,
        isAdmin,
        gmailToken,
        gmailConnected: Boolean(gmailToken),
        savedCities,
        inquiries,
        chefRequests,
        unnotifiedChefRequestsCount,
        pendingChefRequestsCount,
        approvedChefRequestsCount,
        declinedChefRequestsCount,
        dataLoading,
        authBusy,
        authError,
        clearAuthError,
        signInWithGoogle,
        connectGmail,
        handleGmailTokenExpired,
        signOutUser,
        toggleSavedCity,
        submitInquiry,
        withdrawInquiry,
        deleteInquiry,
        submitChefRequest,
        sendChefRequestNotificationEmail,
        updateChefRequestStatus,
        deleteChefRequest,
        updatePreferredSolution,
        updateProfileName,
        refreshUserData,
        authModalOpen,
        authModalReason,
        openAuthModal,
        closeAuthModal,
        accountDrawerOpen,
        openAccountDrawer,
        closeAccountDrawer,
        inquiryModalOpen,
        inquiryDefaults,
        openInquiryModal,
        closeInquiryModal,
        chefRequestModalOpen,
        openChefRequestModal,
        closeChefRequestModal,
        gmailHubOpen,
        openGmailHub,
        closeGmailHub,
        superAdminPortalOpen,
        openSuperAdminPortal,
        closeSuperAdminPortal,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebase(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used within a FirebaseProvider.');
  }
  return ctx;
}
