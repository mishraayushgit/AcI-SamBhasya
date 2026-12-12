import { Patient, Encounter, SoapNote, ClinicalEntity } from '../types/clinical';

export interface PatientRecord extends Patient {
  notes?: string;
  status: 'Active' | 'Recent' | 'Inactive';
  lastEncounterDate: string;
  encounterCount: number;
}

export interface PatientEntityItem {
  id: string;
  text: string;
  type: 'MEDICATION' | 'DIAGNOSIS' | 'SYMPTOM' | 'PROCEDURE' | 'ANATOMY' | 'ALLERGY' | 'VITAL' | 'LAB_FINDING';
  isNegated: boolean;
  negationCue?: string;
  context: string;
  encounterDate: string;
}

export interface BackendEncounterItem {
  id: string; // e.g. '#1042'
  patientId: string;
  encounterDate: string; // e.g. '11 Sep 2026'
  language: string; // 'English'
  duration: string; // e.g. '04:32'
  validationStatus: 'APPROVED' | 'PENDING REVIEW' | 'IN PROGRESS';
  type: string;
  summary: string;
  clinicalEvent: string;
  soapStatus: 'APPROVED' | 'REVIEW REQUIRED';
  rawTranscript?: string;
  diarizedTranscript?: {
    speaker: string;
    time: string;
    text: string;
  }[];
  soapNote?: {
    subjective: string;
    objective: string;
    assessment: string;
    plan: string;
    status: 'APPROVED' | 'REVIEW REQUIRED';
    generatedBy: string;
    lastUpdated: string;
  };
  entities?: PatientEntityItem[];
  codes?: {
    system: string;
    code: string;
    description: string;
    status: string;
  }[];
}

export const INITIAL_PATIENTS: PatientRecord[] = [
  {
    id: 'pt-20481',
    mrn: 'MRN-20481',
    fullName: 'Rahul Sharma',
    gender: 'male',
    dateOfBirth: '1978-05-14',
    age: 48,
    primaryLanguage: 'English',
    contactNumber: '+91 98765 43210',
    knownAllergies: ['Sulfa Drugs (Macular Rash)', 'Aspirin (Mild Gastritis)'],
    chronicConditions: ['Episodic Migraine', 'Mild Tension Headache'],
    recentEncountersCount: 4,
    status: 'Active',
    lastEncounterDate: '11 Sep 2026',
    encounterCount: 4,
    notes: 'Established patient with episodic migraine without aura. Well responsive to triptan abortive regimen.',
  },
  {
    id: 'pt-89241',
    mrn: 'MRN-7840192',
    fullName: 'Arthur Pendelton',
    gender: 'male',
    dateOfBirth: '1962-04-14',
    age: 64,
    primaryLanguage: 'English',
    contactNumber: '+1 (555) 234-8901',
    knownAllergies: ['Penicillin (Anaphylaxis)', 'Sulfa Drugs'],
    chronicConditions: ['Type 2 Diabetes Mellitus', 'Essential Hypertension', 'Mild Osteoarthritis'],
    recentEncountersCount: 3,
    status: 'Active',
    lastEncounterDate: '25 Sep 2026',
    encounterCount: 3,
    notes: 'Monitored for diabetic peripheral wellness and blood pressure stability.',
  },
  {
    id: 'pt-39012',
    mrn: 'MRN-390124',
    fullName: 'Sunita Patel',
    gender: 'female',
    dateOfBirth: '1985-11-20',
    age: 40,
    primaryLanguage: 'English / Hindi',
    contactNumber: '+91 98112 34567',
    knownAllergies: ['Ciprofloxacin', 'Shellfish'],
    chronicConditions: ['Hypothyroidism', 'Allergic Rhinitis'],
    recentEncountersCount: 2,
    status: 'Recent',
    lastEncounterDate: '08 Aug 2026',
    encounterCount: 2,
    notes: 'Thyroid replacement dose titration ongoing. Symptoms well controlled.',
  },
  {
    id: 'pt-41089',
    mrn: 'MRN-410892',
    fullName: 'David K. Miller',
    gender: 'male',
    dateOfBirth: '1991-03-08',
    age: 35,
    primaryLanguage: 'English',
    contactNumber: '+1 (555) 890-1234',
    knownAllergies: ['None Reported'],
    chronicConditions: ['Bronchial Asthma (Intermittent)'],
    recentEncountersCount: 1,
    status: 'Recent',
    lastEncounterDate: '15 Jul 2026',
    encounterCount: 1,
    notes: 'Inhaled corticosteroid PRN prescribed during seasonal pollen peaks.',
  },
  {
    id: 'pt-55201',
    mrn: 'MRN-552019',
    fullName: 'Meera Iyer',
    gender: 'female',
    dateOfBirth: '1959-09-02',
    age: 67,
    primaryLanguage: 'English / Tamil',
    contactNumber: '+91 94440 12345',
    knownAllergies: ['Codeine (Nausea)', 'NSAIDs'],
    chronicConditions: ['Osteoporosis', 'Hyperlipidemia'],
    recentEncountersCount: 5,
    status: 'Active',
    lastEncounterDate: '02 Sep 2026',
    encounterCount: 5,
    notes: 'Annual bone mineral density evaluation reviewed; calcium & vitamin D compliance checked.',
  },
];

export const INITIAL_ENCOUNTERS: Record<string, BackendEncounterItem[]> = {
  'pt-20481': [
    {
      id: '#1042',
      patientId: 'pt-20481',
      encounterDate: '11 Sep 2026',
      language: 'English',
      duration: '04:32',
      validationStatus: 'APPROVED',
      type: 'Consultation',
      summary: 'Patient presented with 3-day history of throbbing morning frontotemporal headaches with photophobia and nausea without vomiting.',
      clinicalEvent: 'Headache reported & Sumatriptan 50mg prescribed',
      soapStatus: 'APPROVED',
      rawTranscript: 'Doctor: Good morning Rahul, what brings you in? Patient: I have had bad morning headaches on both sides of my forehead for 3 days. Light hurts my eyes and I feel nauseous, though no vomiting. Doctor: Any vision blur or neck stiffness? Patient: No vision problems or neck stiffness. Doctor: Let us examine your cranial nerves and optic discs. All clear. Prescribing Sumatriptan 50mg.',
      diarizedTranscript: [
        { speaker: 'Attending Clinician', time: '10:30:14', text: 'Good morning Rahul. What brings you into the neurology clinic today?' },
        { speaker: 'Rahul Sharma', time: '10:30:28', text: 'Good morning doctor. I have been having this persistent throbbing headache for the last three days, mostly in the mornings across my temples.' },
        { speaker: 'Attending Clinician', time: '10:30:45', text: 'Have you noticed any nausea or vomiting with these morning episodes?' },
        { speaker: 'Rahul Sharma', time: '10:31:02', text: 'Some mild nausea when I first get out of bed, but definitely no vomiting. Light really hurts my eyes too when looking at my laptop screen.' },
        { speaker: 'Attending Clinician', time: '10:31:25', text: 'Any visual aura, zigzag patterns, or weakness in your arms or legs?' },
        { speaker: 'Rahul Sharma', time: '10:31:38', text: 'No visual changes at all, and no weakness. Just that pounding ache.' },
        { speaker: 'Attending Clinician', time: '10:32:10', text: 'Understood. Let me examine your cranial nerves and sharp optic disc margins. Everything looks reassuring. I will initiate oral Sumatriptan 50mg.' },
      ],
      soapNote: {
        subjective: 'CHIEF COMPLAINT: Persistent morning throbbing headache and photophobia x 3 days.\nHPI: 48-year-old male presents with 3-day history of bilateral frontotemporal throbbing headache occurring primarily upon morning awakening. Associated with mild morning nausea and photophobia under screen glare. Emesis is explicitly negated ("no vomiting"). Denies visual aura, focal numbness, or fever.',
        objective: 'VITALS: BP 122/78 mmHg, HR 72 bpm regular, SpO2 99% on room air, Weight 74.5 kg, Temp 98.4°F.\nPHYSICAL EXAM: HEENT: Normocephalic, atraumatic. Pupils equal, round, and reactive to light. Funduscopic exam demonstrates sharp optic disc margins bilaterally without papilledema. Supple neck, negative Kernig/Brudzinski. Cranial nerves II-XII intact.',
        assessment: '1. Episodic Migraine without Aura (ICD-10: G43.909) - Primary clinical diagnosis.\n2. Morning nausea without vomiting (ICD-10: R11.0).\n3. Secondary intracranial etiology ruled out by absence of papilledema and normal neurological examination.',
        plan: '1. Acute Abortive: Sumatriptan 50 mg PO at onset of moderate-severe headache. Repeat once after 2 hours if partial relief (max 200 mg/24h).\n2. Adjunctive: Naproxen 500 mg PO PRN with meals.\n3. Lifestyle: Regular sleep hygiene, hydration, blue-light screen filters, and headache symptom diary.\n4. Follow-up in clinic in 4 weeks.',
        status: 'APPROVED',
        generatedBy: 'ACI-SAMBHASYA M10 Pipeline (Deepgram Nova-3 Medical)',
        lastUpdated: '11 Sep 2026 · 10:48 AM',
      },
      entities: [
        { id: 'e1', text: 'Morning headache', type: 'SYMPTOM', isNegated: false, context: 'Persistent throbbing headache for the last three days across temples.', encounterDate: '11 Sep 2026' },
        { id: 'e2', text: 'Vomiting', type: 'SYMPTOM', isNegated: true, negationCue: 'no vomiting', context: 'Some mild nausea when I first get out of bed, but definitely no vomiting.', encounterDate: '11 Sep 2026' },
        { id: 'e3', text: 'Visual aura / Scotoma', type: 'SYMPTOM', isNegated: true, negationCue: 'no visual changes', context: 'No visual changes at all, and no weakness.', encounterDate: '11 Sep 2026' },
        { id: 'e4', text: 'Photophobia', type: 'SYMPTOM', isNegated: false, context: 'Light really hurts my eyes too when looking at my laptop screen.', encounterDate: '11 Sep 2026' },
        { id: 'e5', text: 'Nausea', type: 'SYMPTOM', isNegated: false, context: 'Some mild nausea when I first get out of bed.', encounterDate: '11 Sep 2026' },
        { id: 'e6', text: 'Episodic Migraine', type: 'DIAGNOSIS', isNegated: false, context: 'Presentation consistent with episodic migraine without aura.', encounterDate: '11 Sep 2026' },
        { id: 'e7', text: 'Sumatriptan 50mg', type: 'MEDICATION', isNegated: false, context: 'Prescribe Sumatriptan 50mg PO at onset of headache.', encounterDate: '11 Sep 2026' },
        { id: 'e8', text: 'Sulfa Drugs', type: 'ALLERGY', isNegated: false, context: 'Known allergy to sulfa drugs verified in pre-encounter chart.', encounterDate: '11 Sep 2026' },
        { id: 'e9', text: 'Blood Pressure 122/78 mmHg', type: 'VITAL', isNegated: false, context: 'Sitting triage vitals BP 122/78 mmHg recorded.', encounterDate: '11 Sep 2026' },
      ],
      codes: [
        { system: 'ICD-10-CM', code: 'G43.909', description: 'Migraine, unspecified, not intractable, without status migrainosus', status: 'Approved' },
        { system: 'ICD-10-CM', code: 'R11.0', description: 'Nausea without vomiting', status: 'Approved' },
        { system: 'CPT', code: '99213', description: 'Office outpatient visit, established patient, low-moderate MDM (20-29m)', status: 'Approved' },
        { system: 'SNOMED CT', code: '37796009', description: 'Migraine disorder', status: 'Approved' },
        { system: 'LOINC', code: '8480-6', description: 'Systolic blood pressure (sitting)', status: 'Approved' },
      ],
    },
    {
      id: '#1028',
      patientId: 'pt-20481',
      encounterDate: '20 Aug 2026',
      language: 'English',
      duration: '06:10',
      validationStatus: 'APPROVED',
      type: 'Follow-up',
      summary: 'Follow-up consultation regarding work-related tension and neck tightness. Ergonomic adjustments reviewed.',
      clinicalEvent: 'Medication reviewed & Ergonomics advised',
      soapStatus: 'APPROVED',
      rawTranscript: 'Doctor: Hello Rahul, how have your headaches been since July? Patient: Better doctor, but I have neck stiffness after long laptop work. Doctor: Let us review your posture and OTC pain reliever usage.',
      diarizedTranscript: [
        { speaker: 'Attending Clinician', time: '11:15:02', text: 'Hello Rahul, how have your headaches been since July?' },
        { speaker: 'Rahul Sharma', time: '11:15:18', text: 'Better doctor, but I have neck stiffness after long laptop work. Naproxen helps when needed.' },
        { speaker: 'Attending Clinician', time: '11:16:04', text: 'Let us check your cervical spine range of motion. No radiculopathy noted.' },
      ],
      soapNote: {
        subjective: 'CHIEF COMPLAINT: Neck stiffness and intermittent tension headache.\nHPI: Patient presents for routine follow-up. Reports mild bilateral occipital tightness associated with prolonged computer work. Responsive to intermittent Naproxen.',
        objective: 'VITALS: BP 124/80 mmHg, HR 70 bpm, SpO2 99%.\nPHYSICAL EXAM: Neck supple, mild paraspinal muscle tenderness, full active range of cervical motion. Neuro exam intact.',
        assessment: '1. Cervicogenic tension headache (ICD-10: G44.209) - Stable.\n2. Ergonomic strain.',
        plan: '1. Continue Naproxen 220mg PRN for tension flares.\n2. Physical therapy and ergonomic monitor height optimization.',
        status: 'APPROVED',
        generatedBy: 'ACI-SAMBHASYA M10 Pipeline',
        lastUpdated: '20 Aug 2026 · 11:40 AM',
      },
      entities: [
        { id: 'e10', text: 'Neck stiffness', type: 'SYMPTOM', isNegated: false, context: 'Occipital tightness and paraspinal muscle tension.', encounterDate: '20 Aug 2026' },
        { id: 'e11', text: 'Naproxen', type: 'MEDICATION', isNegated: false, context: 'Intermittent Naproxen used as needed.', encounterDate: '20 Aug 2026' },
      ],
      codes: [
        { system: 'ICD-10-CM', code: 'G44.209', description: 'Tension-type headache, unspecified, not intractable', status: 'Approved' },
        { system: 'CPT', code: '99213', description: 'Office outpatient visit, established patient', status: 'Approved' },
      ],
    },
    {
      id: '#1019',
      patientId: 'pt-20481',
      encounterDate: '03 Jul 2026',
      language: 'English',
      duration: '05:44',
      validationStatus: 'PENDING REVIEW',
      type: 'Initial Consultation',
      summary: 'Initial intake for bilateral temporal headaches. Lifestyle triggers, sleep pattern, and baseline labs ordered.',
      clinicalEvent: 'New symptom documented & Baseline intake',
      soapStatus: 'REVIEW REQUIRED',
      rawTranscript: 'Doctor: Welcome Rahul. Tell me about when these headaches began. Patient: Started about 2 months ago, usually 1-2 times per week.',
      diarizedTranscript: [
        { speaker: 'Attending Clinician', time: '09:00:10', text: 'Welcome Rahul. Tell me about when these headaches began.' },
        { speaker: 'Rahul Sharma', time: '09:00:30', text: 'Started about 2 months ago, usually 1-2 times per week, pounding in nature.' },
      ],
      soapNote: {
        subjective: 'CHIEF COMPLAINT: New onset recurrent temporal headaches.\nHPI: Patient describes 2-month history of episodic bilateral temple throbbing occurring weekly.',
        objective: 'VITALS: BP 128/82 mmHg, HR 76 bpm, SpO2 98%.\nPHYSICAL EXAM: Unremarkable general neurological examination.',
        assessment: '1. Recurrent episodic headache, etiology to be clarified (ICD-10: R51.9).',
        plan: '1. Maintain structured headache diary.\n2. Baseline serum comprehensive metabolic panel.\n3. Return in 6 weeks.',
        status: 'REVIEW REQUIRED',
        generatedBy: 'ACI-SAMBHASYA M10 Pipeline',
        lastUpdated: '03 Jul 2026 · 09:25 AM',
      },
      entities: [
        { id: 'e12', text: 'Recurrent headache', type: 'SYMPTOM', isNegated: false, context: '2-month history of episodic bilateral temple throbbing.', encounterDate: '03 Jul 2026' },
      ],
      codes: [
        { system: 'ICD-10-CM', code: 'R51.9', description: 'Headache, unspecified', status: 'Pending Review' },
      ],
    },
  ],
  'pt-89241': [
    {
      id: '#1048',
      patientId: 'pt-89241',
      encounterDate: '25 Sep 2026',
      language: 'English',
      duration: '08:12',
      validationStatus: 'APPROVED',
      type: 'Follow-up',
      summary: 'Follow-up for chronic hypertension and exertional dyspnea with mild lower extremity edema.',
      clinicalEvent: 'Blood pressure checked & Lisinopril 20mg continued',
      soapStatus: 'APPROVED',
      soapNote: {
        subjective: 'Shortness of breath on exertion and bilateral ankle swelling for 10 days.',
        objective: 'BP 138/86 mmHg, HR 74 bpm, pedal edema 1+ bilaterally.',
        assessment: 'Essential hypertension with mild fluid retention.',
        plan: 'Continue Lisinopril 20mg daily, order basic metabolic panel and ECG.',
        status: 'APPROVED',
        generatedBy: 'ACI-SAMBHASYA M10 Pipeline',
        lastUpdated: '25 Sep 2026 · 11:00 AM',
      },
      entities: [
        { id: 'e13', text: 'Hypertension', type: 'DIAGNOSIS', isNegated: false, context: 'History of essential hypertension.', encounterDate: '25 Sep 2026' },
        { id: 'e14', text: 'Lisinopril 20mg', type: 'MEDICATION', isNegated: false, context: 'Patient continues Lisinopril 20mg PO daily.', encounterDate: '25 Sep 2026' },
        { id: 'e15', text: 'Penicillin', type: 'ALLERGY', isNegated: false, context: 'Known allergy to penicillin causing anaphylaxis.', encounterDate: '25 Sep 2026' },
      ],
      codes: [
        { system: 'ICD-10-CM', code: 'I10', description: 'Essential (primary) hypertension', status: 'Approved' },
      ],
    },
  ],
};
