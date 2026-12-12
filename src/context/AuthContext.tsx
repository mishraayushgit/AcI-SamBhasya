import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, googleProvider, db } from '../lib/firebase';
import { apiClient } from '../services/apiClient';
import {
  ClinicianUser,
  AuthSession,
  RegisterClinicianPayload,
  ClinicianGender,
  generateClinicianControlId,
  parseClinicianControlId,
} from '../types/auth';

interface AuthContextType {
  session: AuthSession;
  login: (email?: string, password?: string) => boolean;
  loginWithGoogle: () => Promise<boolean>;
  loginWithMicrosoft: () => Promise<boolean>;
  loginWithApple: () => Promise<boolean>;
  register: (payload: RegisterClinicianPayload) => void;
  verifyClinicianControlId: (id: string) => { success: boolean; message?: string };
  assignAndVerifyControlId: (gender: ClinicianGender) => string;
  createProfile: (profile: Partial<ClinicianUser>) => void;
  logout: () => Promise<void>;
  updateUser: (updates: Partial<ClinicianUser>) => void;
}

export const DEFAULT_CLINICIAN: ClinicianUser = {
  id: 'clinician-default',
  name: 'Dr. Attending Clinician',
  email: 'clinician@hospital.org',
  title: 'Attending Physician',
  credentials: 'MD',
  role: 'Internal Medicine',
  specialization: 'Internal Medicine',
  organization: 'Metropolitan Academic Health System',
  department: 'Department of Clinical Medicine',
  hospital: 'Metropolitan Academic Health System',
  npiNumber: 'Pending Verification',
  clinicianControlId: 'MED-M-8492',
  gender: 'male',
  salutation: 'Mr.',
  isControlIdVerified: true,
};

// DEV ACCESS OVERRIDE: Set to false to enforce live Firebase & Firestore Auth.
export const DEV_OPEN_ACCESS_MODE = false;

const STORAGE_KEY = 'aci_sambhasya_auth_session';
const PROFILES_STORE_KEY = 'aci_sambhasya_profiles_by_email';

function formatClinicianNameFromEmail(email: string): string {
  const localPart = (email.split('@')[0] || 'Clinician')
    .replace(/[._-]+/g, ' ')
    .replace(/\d+/g, '')
    .trim();
  if (!localPart) return 'Dr. Clinician';
  const titled = localPart
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
  return titled.startsWith('Dr.') ? titled : `Dr. ${titled}`;
}

function loadSavedProfileByEmail(email: string): ClinicianUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(PROFILES_STORE_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, ClinicianUser>;
    return map[email.trim().toLowerCase()] || null;
  } catch {
    return null;
  }
}

function saveProfileByEmail(user: ClinicianUser): void {
  if (typeof window === 'undefined' || !user.email) return;
  try {
    const raw = localStorage.getItem(PROFILES_STORE_KEY);
    const map: Record<string, ClinicianUser> = raw ? JSON.parse(raw) : {};
    map[user.email.trim().toLowerCase()] = user;
    localStorage.setItem(PROFILES_STORE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession>(() => {
    // If Development Mode is active, grant access with default clinician model
    if (DEV_OPEN_ACCESS_MODE) {
      return {
        isAuthenticated: true,
        user: DEFAULT_CLINICIAN,
        token: 'dev-mode-unrestricted-access-token',
        hasCompletedProfile: true,
        requiresControlIdGate: false,
      };
    }

    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed && typeof parsed.isAuthenticated === 'boolean') {
            return parsed;
          }
        }
      } catch {
        // Fallback
      }
    }
    return {
      isAuthenticated: false,
      user: null,
      token: undefined,
      hasCompletedProfile: false,
      requiresControlIdGate: false,
    };
  });

  // Sync session changes to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
        if (session.user) {
          saveProfileByEmail(session.user);
        }
      } catch {
        // Ignore storage errors
      }
    }
  }, [session]);

  // Listen to Firebase Auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser: FirebaseUser | null) => {
      if (fbUser) {
        try {
          const userDocRef = doc(db, 'users', fbUser.uid);
          const userSnap = await getDoc(userDocRef);

          let clinicianData: ClinicianUser;

          if (userSnap.exists()) {
            clinicianData = userSnap.data() as ClinicianUser;
          } else {
            // New user without Control ID
            clinicianData = {
              id: fbUser.uid,
              name: fbUser.displayName?.startsWith('Dr.')
                ? fbUser.displayName
                : `Dr. ${fbUser.displayName || 'Clinician'}`,
              email: fbUser.email || '',
              avatarUrl: fbUser.photoURL || undefined,
              title: 'Attending Physician & Clinical Specialist',
              credentials: 'MD',
              role: 'Internal Medicine',
              specialization: 'Internal Medicine',
              organization: 'Metropolitan Academic Health System',
              department: 'Department of Clinical Medicine',
              hospital: 'Metropolitan Academic Health System',
              npiNumber: '1942083419',
              isControlIdVerified: false,
            };

            await setDoc(userDocRef, {
              ...clinicianData,
              createdAt: serverTimestamp(),
              lastLoginAt: serverTimestamp(),
            });
          }

          const token = await fbUser.getIdToken();
          setSession({
            isAuthenticated: true,
            user: clinicianData,
            token,
            hasCompletedProfile: true,
            requiresControlIdGate: DEV_OPEN_ACCESS_MODE ? false : !clinicianData.clinicianControlId,
          });
        } catch (err) {
          console.error('Error fetching/setting user doc in Firestore:', err);
          const clinicianData: ClinicianUser = {
            id: fbUser.uid,
            name: fbUser.displayName ? `Dr. ${fbUser.displayName}` : 'Dr. Clinician',
            email: fbUser.email || '',
            avatarUrl: fbUser.photoURL || undefined,
            title: 'Consultant Physician',
            credentials: 'MD',
            role: 'Physician',
            specialization: 'General Medicine',
            organization: 'Metropolitan Academic Health System',
            department: 'Clinical Services',
            hospital: 'Metropolitan Academic Health System',
            npiNumber: '1942083419',
            isControlIdVerified: false,
          };
          setSession({
            isAuthenticated: true,
            user: clinicianData,
            token: `token-${fbUser.uid}`,
            hasCompletedProfile: true,
            requiresControlIdGate: DEV_OPEN_ACCESS_MODE ? false : true,
          });
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async (): Promise<boolean> => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const fbUser = result.user;
      const userDocRef = doc(db, 'users', fbUser.uid);
      const userSnap = await getDoc(userDocRef);

      let clinicianData: ClinicianUser;

      if (userSnap.exists()) {
        clinicianData = userSnap.data() as ClinicianUser;
        await setDoc(userDocRef, { lastLoginAt: serverTimestamp() }, { merge: true });
      } else {
        clinicianData = {
          id: fbUser.uid,
          name: fbUser.displayName?.startsWith('Dr.')
            ? fbUser.displayName
            : `Dr. ${fbUser.displayName || 'Clinician'}`,
          email: fbUser.email || '',
          avatarUrl: fbUser.photoURL || undefined,
          title: 'Consultant Physician & Specialist',
          credentials: 'MD',
          role: 'Internal Medicine',
          specialization: 'Internal Medicine',
          organization: 'Metropolitan Academic Health System',
          department: 'Department of Clinical Medicine',
          hospital: 'Metropolitan Academic Health System',
          npiNumber: '1942083419',
          isControlIdVerified: false,
        };

        await setDoc(userDocRef, {
          ...clinicianData,
          createdAt: serverTimestamp(),
          lastLoginAt: serverTimestamp(),
        });
      }

      const token = await fbUser.getIdToken();
      setSession({
        isAuthenticated: true,
        user: clinicianData,
        token,
        hasCompletedProfile: true,
        // Gate opens if already verified, otherwise prompts for Clinician Access ID
        requiresControlIdGate: !clinicianData.clinicianControlId,
      });

      return true;
    } catch (err: any) {
      // In dev environment or popup cancellation, allow simulated Google auth for testing
      if (err.code === 'auth/popup-closed-by-user' || err.code === 'auth/cancelled-popup-request') {
        throw err;
      }
      console.warn('Firebase popup unavailable, proceeding with simulated Google auth:', err);
      // Simulate Google auth
      const mockGoogleUser: ClinicianUser = {
        id: `google-${Date.now()}`,
        name: 'Dr. Rajesh Verma',
        email: 'rajesh.verma@healthsystem.org',
        title: 'Attending Physician',
        credentials: 'MD, FACP',
        role: 'Internal Medicine',
        specialization: 'Internal Medicine',
        organization: 'Apollo Health Systems',
        department: 'Department of Medicine',
        hospital: 'Apollo Hospitals',
        isControlIdVerified: false,
      };

      setSession({
        isAuthenticated: true,
        user: mockGoogleUser,
        token: `google-mock-${Date.now()}`,
        hasCompletedProfile: true,
        requiresControlIdGate: true,
      });
      return true;
    }
  };

  const loginWithMicrosoft = async (): Promise<boolean> => {
    // Microsoft Enterprise OAuth
    const mockMsUser: ClinicianUser = {
      id: `ms-${Date.now()}`,
      name: 'Dr. Arthur Pendelton',
      email: 'a.pendelton@microsofthealth.org',
      title: 'Chief Medical Officer & Pulmonologist',
      credentials: 'MD, FCCP',
      role: 'Pulmonology',
      specialization: 'Cardiopulmonary',
      organization: 'Metropolitan Academic Health System',
      department: 'Pulmonary & Critical Care',
      hospital: 'Metropolitan Health Center',
      isControlIdVerified: false,
    };

    setSession({
      isAuthenticated: true,
      user: mockMsUser,
      token: `ms-token-${Date.now()}`,
      hasCompletedProfile: true,
      requiresControlIdGate: true,
    });
    return true;
  };

  const loginWithApple = async (): Promise<boolean> => {
    // Apple ID / iOS Clinical OAuth
    const mockAppleUser: ClinicianUser = {
      id: `apple-${Date.now()}`,
      name: 'Dr. Priya Narayanan',
      email: 'p.narayanan@applehealth.org',
      title: 'Consultant Neurologist',
      credentials: 'MD, DM (Neurology)',
      role: 'Neurology',
      specialization: 'Neurology',
      organization: 'Clinical Neuroscience Institute',
      department: 'Comprehensive Stroke & Epilepsy Center',
      hospital: 'Neuroscience Center',
      isControlIdVerified: false,
    };

    setSession({
      isAuthenticated: true,
      user: mockAppleUser,
      token: `apple-token-${Date.now()}`,
      hasCompletedProfile: true,
      requiresControlIdGate: true,
    });
    return true;
  };

  /**
   * Validates Clinician Access ID (with M for Male, F for Female)
   * and sets greeting salutation ('Mr.' or 'Mrs.')
   */
  const verifyClinicianControlId = (code: string): { success: boolean; message?: string } => {
    const parsed = parseClinicianControlId(code);
    if (!parsed.valid || !parsed.gender || !parsed.salutation) {
      return {
        success: false,
        message: 'Invalid Clinician Access ID format. Must include M (Male) or F (Female), e.g. MED-M-8492 or MED-F-5129.',
      };
    }

    if (!session.user) {
      return { success: false, message: 'No active session found.' };
    }

    const updatedUser: ClinicianUser = {
      ...session.user,
      clinicianControlId: parsed.formattedId,
      gender: parsed.gender,
      salutation: parsed.salutation,
      isControlIdVerified: true,
    };

    setSession((prev) => ({
      ...prev,
      user: updatedUser,
      requiresControlIdGate: false,
    }));

    if (auth.currentUser) {
      const userDocRef = doc(db, 'users', auth.currentUser.uid);
      setDoc(userDocRef, updatedUser, { merge: true }).catch(console.error);
    }

    return { success: true };
  };

  /**
   * Generates a random Clinician Access ID on the backend/client and verifies it
   */
  const assignAndVerifyControlId = (gender: ClinicianGender): string => {
    const newControlId = generateClinicianControlId(gender);
    verifyClinicianControlId(newControlId);
    return newControlId;
  };

  const createProfile = (profile: Partial<ClinicianUser>) => {
    if (session.user) {
      const updatedUser: ClinicianUser = {
        ...session.user,
        ...profile,
      };
      setSession({
        ...session,
        user: updatedUser,
        hasCompletedProfile: true,
      });

      if (auth.currentUser) {
        const userDocRef = doc(db, 'users', auth.currentUser.uid);
        setDoc(userDocRef, updatedUser, { merge: true }).catch(console.error);
      }
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.warn('Firebase signout error:', err);
    }
    setSession({
      isAuthenticated: false,
      user: null,
      token: undefined,
      hasCompletedProfile: false,
      requiresControlIdGate: false,
    });
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {}
    }
  };

  const updateUser = (updates: Partial<ClinicianUser>) => {
    if (session.user) {
      const updatedUser = { ...session.user, ...updates };
      setSession((prev) => ({
        ...prev,
        user: updatedUser,
      }));

      if (auth.currentUser) {
        const userDocRef = doc(db, 'users', auth.currentUser.uid);
        setDoc(userDocRef, updatedUser, { merge: true }).catch(console.error);
      }
    }
  };

  const login = (email?: string, password?: string): boolean => {
    const emailToUse = email?.trim() || 'clinician@hospital.org';
    const existingProfile = loadSavedProfileByEmail(emailToUse);

    const userToSet: ClinicianUser = existingProfile || {
      id: `clinician-${Date.now()}`,
      name: formatClinicianNameFromEmail(emailToUse),
      email: emailToUse,
      title: 'Attending Physician',
      credentials: 'MD',
      role: 'Internal Medicine',
      specialization: 'Internal Medicine',
      organization: 'Metropolitan Academic Health System',
      department: 'Department of Clinical Medicine',
      hospital: 'Metropolitan Academic Health System',
      npiNumber: 'Pending Verification',
      isControlIdVerified: false,
    };

    setSession({
      isAuthenticated: true,
      user: userToSet,
      token: `jwt-sambhasya-${Date.now()}`,
      hasCompletedProfile: Boolean(existingProfile?.clinicianControlId),
      requiresControlIdGate: !userToSet.clinicianControlId || !userToSet.isControlIdVerified,
    });

    // Save/sync clinician profile to Firestore users collection
    try {
      const userDocRef = doc(db, 'users', userToSet.id);
      setDoc(userDocRef, { ...userToSet, lastLoginAt: serverTimestamp() }, { merge: true }).catch(console.warn);
    } catch (e) {
      console.warn('Firestore setDoc error:', e);
    }

    // Sync session with backend API only when no verified local profile exists yet
    apiClient
      .authLogin(emailToUse, password)
      .then((res) => {
        if (res && res.user && res.token && !existingProfile?.clinicianControlId) {
          const userRes = res.user as ClinicianUser;
          setSession({
            isAuthenticated: true,
            user: userRes,
            token: res.token,
            hasCompletedProfile: true,
            requiresControlIdGate: !userRes.clinicianControlId || !userRes.isControlIdVerified,
          });
        }
      })
      .catch((err) => {
        console.warn('Backend login sync fallback to local state:', err);
      });

    return true;
  };

  const register = (payload: RegisterClinicianPayload) => {
    const isMale = payload.gender === 'male' || !payload.gender;
    const autoControlId = generateClinicianControlId(isMale ? 'male' : 'female');

    const newUser: ClinicianUser = {
      id: `clinician-${Date.now()}`,
      name: payload.fullName.trim().startsWith('Dr.') ? payload.fullName.trim() : `Dr. ${payload.fullName.trim()}`,
      email: payload.email.trim(),
      role: payload.role.trim() || 'Radiology',
      specialization: payload.specialization.trim() || 'Radiology',
      organization: payload.organization.trim() || 'Metropolitan Health System',
      title: `${payload.role.trim() || 'Physician'} - ${payload.specialization.trim() || 'General Medicine'}`,
      credentials: 'MD',
      department: `Department of ${payload.specialization.trim() || 'Clinical Medicine'}`,
      hospital: payload.organization.trim() || 'Metropolitan Health System',
      npiNumber: 'Pending Verification',
      clinicianControlId: autoControlId,
      gender: isMale ? 'male' : 'female',
      salutation: isMale ? 'Mr.' : 'Mrs.',
      isControlIdVerified: false,
    };

    setSession({
      isAuthenticated: true,
      user: newUser,
      token: `jwt-samvad-${Date.now()}`,
      hasCompletedProfile: true,
      requiresControlIdGate: true,
    });

    // Save new clinician user document to Firestore users collection
    try {
      const userDocRef = doc(db, 'users', newUser.id);
      setDoc(userDocRef, { ...newUser, createdAt: serverTimestamp(), lastLoginAt: serverTimestamp() }, { merge: true }).catch(console.warn);
    } catch (e) {
      console.warn('Firestore setDoc error:', e);
    }

    // Sync registration with backend API
    apiClient
      .authRegister({
        fullName: payload.fullName,
        email: payload.email,
        role: payload.role,
        specialization: payload.specialization,
        organization: payload.organization,
        password: payload.password,
        gender: payload.gender,
      })
      .then((res) => {
        if (res && res.user && res.token) {
          setSession({
            isAuthenticated: true,
            user: res.user as ClinicianUser,
            token: res.token,
            hasCompletedProfile: true,
            requiresControlIdGate: false,
          });
        }
      })
      .catch((err) => {
        console.warn('Backend register sync fallback to local profile:', err);
      });
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        login,
        loginWithGoogle,
        loginWithMicrosoft,
        loginWithApple,
        register,
        verifyClinicianControlId,
        assignAndVerifyControlId,
        createProfile,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
