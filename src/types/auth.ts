export type ClinicianGender = 'male' | 'female';

export interface ClinicianUser {
  id: string;
  name: string;
  email: string;
  title: string;
  credentials: string; // e.g. "MD, FACP"
  role: string; // e.g. "Radiologist", "Attending Physician", etc.
  specialization: string; // e.g. "Radiology", "Cardiology", "Internal Medicine"
  organization: string; // e.g. "Metropolitan Academic Health System"
  department: string;
  hospital: string;
  avatarUrl?: string;
  npiNumber?: string;
  // Clinician Access ID & Gender Access Specification (MED-M-XXXX / MED-F-XXXX)
  clinicianControlId?: string; // e.g. "MED-M-8492" or "MED-F-5129"
  gender?: ClinicianGender;
  salutation?: 'Mr.' | 'Mrs.';
  isControlIdVerified?: boolean;
}

export interface RegisterClinicianPayload {
  fullName: string;
  email: string;
  role: string;
  specialization: string;
  organization: string;
  password?: string;
  gender?: ClinicianGender;
  clinicianControlId?: string;
}

export interface AuthSession {
  isAuthenticated: boolean;
  user: ClinicianUser | null;
  token?: string;
  expiresAt?: string;
  hasCompletedProfile?: boolean;
  requiresControlIdGate?: boolean;
}

/**
 * Generates a random Clinician Access ID with M (Male) or F (Female) marker.
 * Format: MED-M-XXXX or MED-F-XXXX
 */
export function generateClinicianControlId(gender: ClinicianGender): string {
  const marker = gender === 'male' ? 'M' : 'F';
  const randomDigits = Math.floor(1000 + Math.random() * 9000); // 4-digit random
  return `MED-${marker}-${randomDigits}`;
}

/**
 * Validates and parses a Clinician Access ID (MED-M-XXXX or MED-F-XXXX)
 */
export function parseClinicianControlId(id: string): {
  valid: boolean;
  gender: ClinicianGender | null;
  salutation: 'Mr.' | 'Mrs.' | null;
  formattedId: string;
} {
  const clean = id.trim().toUpperCase();
  const match = clean.match(/^MED-?([MF])-?([0-9]{3,6})$/);
  if (!match) {
    return { valid: false, gender: null, salutation: null, formattedId: clean };
  }

  const marker = match[1];
  const digits = match[2];
  const isMale = marker === 'M';
  const gender: ClinicianGender = isMale ? 'male' : 'female';
  const salutation: 'Mr.' | 'Mrs.' = isMale ? 'Mr.' : 'Mrs.';

  return {
    valid: true,
    gender,
    salutation,
    formattedId: `MED-${marker}-${digits}`,
  };
}
