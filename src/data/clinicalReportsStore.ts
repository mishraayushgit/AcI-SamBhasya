import { ClinicalReportItem } from '../types/reports';

export const INITIAL_CLINICAL_REPORTS: ClinicalReportItem[] = [
  {
    id: 'rep-1042',
    encounterId: '#1042',
    patientId: 'pt-20481',
    patientName: 'Rahul Sharma',
    mrn: 'MRN-20481',
    age: 48,
    gender: 'male',
    dateOfBirth: '1978-05-14',
    encounterDate: '11 Sep 2026',
    encounterType: 'ACI-SAMBHASYA Consultation',
    specialty: 'Neurology',
    clinicianName: 'Attending Clinician',
    clinicianTitle: 'Consultant Neurologist & Clinical Imaging Specialist',
    clinicianHospital: 'Metropolitan Academic Health System',
    validationStatus: 'APPROVED',
    reportStatus: 'Ready',
    soapNote: {
      subjective:
        'CHIEF COMPLAINT: Persistent morning throbbing headache and photophobia x 3 days.\n\nHPI: 48-year-old male presents with 3-day history of bilateral frontotemporal throbbing headache occurring primarily upon morning awakening. Associated with mild morning nausea and photophobia under screen glare. Emesis is explicitly negated ("no vomiting"). Denies visual aura, focal numbness, or fever.',
      objective:
        'VITALS: BP 122/78 mmHg, HR 72 bpm regular, SpO2 99% on room air, Weight 74.5 kg, Temp 98.4°F.\n\nPHYSICAL EXAM: HEENT: Normocephalic, atraumatic. Pupils equal, round, and reactive to light. Funduscopic exam demonstrates sharp optic disc margins bilaterally without papilledema. Supple neck, negative Kernig/Brudzinski. Cranial nerves II-XII intact. Motor strength 5/5 bilaterally.',
      assessment:
        '1. Episodic Migraine without Aura (ICD-10: G43.909) - Primary clinical diagnosis.\n2. Morning nausea without vomiting (ICD-10: R11.0).\n3. Secondary intracranial etiology ruled out by absence of papilledema and normal neurological examination.',
      plan:
        '1. Acute Abortive: Sumatriptan 50 mg PO at onset of moderate-severe headache. Repeat once after 2 hours if partial relief (max 200 mg/24h).\n2. Adjunctive: Naproxen 500 mg PO PRN with meals.\n3. Lifestyle: Regular sleep hygiene, hydration, blue-light screen filters, and headache symptom diary.\n4. Follow-up in clinic in 4 weeks.',
      status: 'APPROVED',
      generatedBy: 'ACI-SAMBHASYA M10 Pipeline (Deepgram Nova-3 Medical)',
      lastUpdated: '11 Sep 2026 · 10:48 AM',
    },
    codes: [
      {
        system: 'ICD-10-CM',
        code: 'G43.909',
        description: 'Migraine, unspecified, not intractable, without status migrainosus',
        status: 'Approved',
      },
      {
        system: 'ICD-10-CM',
        code: 'R11.0',
        description: 'Nausea without vomiting',
        status: 'Approved',
      },
      {
        system: 'SNOMED CT',
        code: '37796009',
        description: 'Migraine (disorder)',
        status: 'Approved',
      },
      {
        system: 'SNOMED CT',
        code: '387532002',
        description: 'Sumatriptan (substance)',
        status: 'Approved',
      },
      {
        system: 'CPT',
        code: '99213',
        description: 'Office or other outpatient visit, established patient, low-to-moderate MDM (20-29 min)',
        status: 'Approved',
      },
      {
        system: 'LOINC',
        code: '8480-6',
        description: 'Systolic blood pressure (sitting)',
        status: 'Approved',
      },
      {
        system: 'LOINC',
        code: '8462-4',
        description: 'Diastolic blood pressure (sitting)',
        status: 'Approved',
      },
    ],
    timeline: [
      {
        id: 't1',
        timestampDescription: '3 days prior to visit',
        category: 'Symptom onset',
        description: 'Awoke with bilateral frontotemporal throbbing headache with morning nausea.',
      },
      {
        id: 't2',
        timestampDescription: '2 days prior to visit',
        category: 'Investigation',
        description: 'Trialed OTC paracetamol with minimal symptom relief; noted increased photophobia.',
      },
      {
        id: 't3',
        timestampDescription: '11 Sep 2026 10:30 AM',
        category: 'Consultation',
        description: 'Ambient acoustic consultation recorded via Deepgram Nova-3 Medical ASR.',
      },
      {
        id: 't4',
        timestampDescription: '11 Sep 2026 10:45 AM',
        category: 'Assessment',
        description: 'Episodic migraine without aura diagnosed; secondary intracranial signs ruled out.',
      },
      {
        id: 't5',
        timestampDescription: '11 Sep 2026 10:48 AM',
        category: 'Plan',
        description: 'Sumatriptan 50mg prescribed; physician verified and digitally signed.',
      },
    ],
  },
  {
    id: 'rep-1028',
    encounterId: '#1028',
    patientId: 'pt-20481',
    patientName: 'Rahul Sharma',
    mrn: 'MRN-20481',
    age: 48,
    gender: 'male',
    dateOfBirth: '1978-05-14',
    encounterDate: '20 Aug 2026',
    encounterType: 'Follow-up Consultation',
    specialty: 'Neurology',
    clinicianName: 'Attending Clinician',
    clinicianTitle: 'Consultant Neurologist',
    clinicianHospital: 'Metropolitan Academic Health System',
    validationStatus: 'APPROVED',
    reportStatus: 'Ready',
    soapNote: {
      subjective:
        'CHIEF COMPLAINT: Neck stiffness and intermittent tension headache.\n\nHPI: Patient presents for routine follow-up. Reports mild bilateral occipital tightness associated with prolonged computer work. Responsive to intermittent Naproxen.',
      objective:
        'VITALS: BP 124/80 mmHg, HR 70 bpm, SpO2 99%.\nPHYSICAL EXAM: Neck supple, mild paraspinal muscle tenderness, full active range of cervical motion. Neuro exam intact.',
      assessment:
        '1. Cervicogenic tension headache (ICD-10: G44.209) - Stable.\n2. Ergonomic strain related to remote computer posture.',
      plan:
        '1. Continue Naproxen 220mg PRN for tension flares.\n2. Physical therapy and ergonomic monitor height optimization.',
      status: 'APPROVED',
      generatedBy: 'ACI-SAMBHASYA M10 Pipeline',
      lastUpdated: '20 Aug 2026 · 11:40 AM',
    },
    codes: [
      {
        system: 'ICD-10-CM',
        code: 'G44.209',
        description: 'Tension-type headache, unspecified, not intractable',
        status: 'Approved',
      },
      {
        system: 'CPT',
        code: '99213',
        description: 'Office outpatient visit, established patient',
        status: 'Approved',
      },
    ],
    timeline: [
      {
        id: 't6',
        timestampDescription: '20 Aug 2026 11:15 AM',
        category: 'Consultation',
        description: 'Follow-up consultation regarding work-related tension and neck tightness.',
      },
      {
        id: 't7',
        timestampDescription: '20 Aug 2026 11:40 AM',
        category: 'Plan',
        description: 'Ergonomic optimization and Naproxen PRN documented and approved.',
      },
    ],
  },
  {
    id: 'rep-1019',
    encounterId: '#1019',
    patientId: 'pt-20481',
    patientName: 'Rahul Sharma',
    mrn: 'MRN-20481',
    age: 48,
    gender: 'male',
    dateOfBirth: '1978-05-14',
    encounterDate: '03 Jul 2026',
    encounterType: 'Initial Intake',
    specialty: 'Neurology',
    clinicianName: 'Attending Clinician',
    clinicianTitle: 'Consultant Neurologist',
    clinicianHospital: 'Metropolitan Academic Health System',
    validationStatus: 'PENDING_PHYSICIAN_VALIDATION',
    reportStatus: 'Pending Review',
    soapNote: {
      subjective:
        'CHIEF COMPLAINT: New onset recurrent temporal headaches.\n\nHPI: Patient describes 2-month history of episodic bilateral temple throbbing occurring weekly.',
      objective:
        'VITALS: BP 128/82 mmHg, HR 76 bpm, SpO2 98%.\nPHYSICAL EXAM: Unremarkable general neurological examination.',
      assessment:
        '1. Recurrent episodic headache, etiology to be clarified (ICD-10: R51.9).',
      plan:
        '1. Maintain structured headache diary.\n2. Baseline serum comprehensive metabolic panel.\n3. Return in 6 weeks.',
      status: 'REVIEW REQUIRED',
      generatedBy: 'ACI-SAMBHASYA M10 Pipeline',
      lastUpdated: '03 Jul 2026 · 09:25 AM',
    },
    codes: [
      {
        system: 'ICD-10-CM',
        code: 'R51.9',
        description: 'Headache, unspecified',
        status: 'Pending Review',
      },
    ],
    timeline: [
      {
        id: 't8',
        timestampDescription: '03 Jul 2026 09:00 AM',
        category: 'Consultation',
        description: 'Initial intake for bilateral temporal headaches.',
      },
    ],
  },
  {
    id: 'rep-1048',
    encounterId: '#1048',
    patientId: 'pt-89241',
    patientName: 'Arthur Pendelton',
    mrn: 'MRN-7840192',
    age: 64,
    gender: 'male',
    dateOfBirth: '1962-04-14',
    encounterDate: '25 Sep 2026',
    encounterType: 'Comprehensive Follow-up',
    specialty: 'Internal Medicine',
    clinicianName: 'Attending Clinician',
    clinicianTitle: 'Attending Physician & Clinical Specialist',
    clinicianHospital: 'Metropolitan Academic Health System',
    validationStatus: 'APPROVED',
    reportStatus: 'Ready',
    soapNote: {
      subjective:
        'CHIEF COMPLAINT: Exertional shortness of breath and pedal fullness.\n\nHPI: 64-year-old male with history of type 2 diabetes mellitus and hypertension presents for 3-month comprehensive check. Mentions shortness of breath when climbing stairs.',
      objective:
        'VITALS: BP 138/86 mmHg, HR 74 bpm, SpO2 97%, Weight 88.2 kg.\nPHYSICAL EXAM: Bilateral trace pretibial edema (1+). Lungs clear to auscultation bilaterally. Heart: Regular rate and rhythm, no murmurs.',
      assessment:
        '1. Essential hypertension with mild fluid retention (ICD-10: I10).\n2. Type 2 Diabetes Mellitus without acute complications (ICD-10: E11.9).',
      plan:
        '1. Continue Lisinopril 20mg PO daily.\n2. Order Comprehensive Metabolic Panel (CMP) and HbA1c.\n3. Recommend sodium restriction <2g/day and daily weight monitoring.',
      status: 'APPROVED',
      generatedBy: 'ACI-SAMBHASYA M10 Pipeline',
      lastUpdated: '25 Sep 2026 · 11:15 AM',
    },
    codes: [
      {
        system: 'ICD-10-CM',
        code: 'I10',
        description: 'Essential (primary) hypertension',
        status: 'Approved',
      },
      {
        system: 'ICD-10-CM',
        code: 'E11.9',
        description: 'Type 2 diabetes mellitus without complications',
        status: 'Approved',
      },
      {
        system: 'CPT',
        code: '99214',
        description: 'Office or other outpatient visit, established patient, moderate MDM (30-39 min)',
        status: 'Approved',
      },
      {
        system: 'LOINC',
        code: '4548-4',
        description: 'Hemoglobin A1c/Hemoglobin.total in Blood',
        status: 'Approved',
      },
    ],
    timeline: [
      {
        id: 't9',
        timestampDescription: '25 Sep 2026 10:30 AM',
        category: 'Consultation',
        description: 'Quarterly chronic disease management review.',
      },
      {
        id: 't10',
        timestampDescription: '25 Sep 2026 11:15 AM',
        category: 'Plan',
        description: 'Diagnostic labs ordered and pharmacological maintenance approved.',
      },
    ],
  },
  {
    id: 'rep-1035',
    encounterId: '#1035',
    patientId: 'pt-39012',
    patientName: 'Sunita Patel',
    mrn: 'MRN-390124',
    age: 40,
    gender: 'female',
    dateOfBirth: '1985-11-20',
    encounterDate: '08 Aug 2026',
    encounterType: 'Endocrine Review',
    specialty: 'Endocrinology',
    clinicianName: 'Attending Clinician',
    clinicianTitle: 'Consultant Physician',
    clinicianHospital: 'Metropolitan Academic Health System',
    validationStatus: 'APPROVED',
    reportStatus: 'Ready',
    soapNote: {
      subjective:
        'CHIEF COMPLAINT: Thyroid replacement monitoring and mild fatigue.\n\nHPI: 40-year-old female presents for routine monitoring of hypothyroidism. Reports steady energy improvement since last dose adjustment.',
      objective:
        'VITALS: BP 118/74 mmHg, HR 68 bpm, SpO2 99%, Temp 98.6°F.\nPHYSICAL EXAM: Thyroid gland non-tender, no palpable nodules or thyromegaly. Deep tendon reflexes brisk and symmetrical.',
      assessment:
        '1. Hypothyroidism, unspecified, clinically euthyroid on replacement (ICD-10: E03.9).',
      plan:
        '1. Maintain Levothyroxine 75 mcg PO daily on empty stomach.\n2. Repeat Serum TSH and Free T4 in 6 months.',
      status: 'APPROVED',
      generatedBy: 'ACI-SAMBHASYA M10 Pipeline',
      lastUpdated: '08 Aug 2026 · 02:30 PM',
    },
    codes: [
      {
        system: 'ICD-10-CM',
        code: 'E03.9',
        description: 'Hypothyroidism, unspecified',
        status: 'Approved',
      },
      {
        system: 'LOINC',
        code: '3016-3',
        description: 'Thyrotropin [Units/volume] in Serum or Plasma',
        status: 'Approved',
      },
    ],
    timeline: [
      {
        id: 't11',
        timestampDescription: '08 Aug 2026 02:00 PM',
        category: 'Consultation',
        description: 'Endocrine replacement titration consultation.',
      },
    ],
  },
  {
    id: 'rep-1012',
    encounterId: '#1012',
    patientId: 'pt-41089',
    patientName: 'David K. Miller',
    mrn: 'MRN-410892',
    age: 35,
    gender: 'male',
    dateOfBirth: '1991-03-08',
    encounterDate: '15 Jul 2026',
    encounterType: 'Pulmonary Assessment',
    specialty: 'Pulmonology',
    clinicianName: 'Attending Clinician',
    clinicianTitle: 'Consultant Physician',
    clinicianHospital: 'Metropolitan Academic Health System',
    validationStatus: 'APPROVED',
    reportStatus: 'Ready',
    soapNote: {
      subjective:
        'CHIEF COMPLAINT: Seasonal wheezing exacerbation following pollen exposure.\n\nHPI: 35-year-old male with intermittent asthma presents after recent outdoor activity triggered nocturnal cough and wheezing.',
      objective:
        'VITALS: BP 120/78 mmHg, HR 78 bpm, SpO2 98% room air, RR 16 /min.\nPHYSICAL EXAM: Chest auscultation reveals mild end-expiratory bilateral wheezing. No accessory muscle use.',
      assessment:
        '1. Mild intermittent asthma with acute exacerbation (ICD-10: J45.21).',
      plan:
        '1. Albuterol HFA inhaler 2 puffs Q4-6H PRN acute symptoms.\n2. Inhaled fluticasone 110 mcg 1 puff BID x 14 days.\n3. Return if symptoms worsen or peak flow drops <80%.',
      status: 'APPROVED',
      generatedBy: 'ACI-SAMBHASYA M10 Pipeline',
      lastUpdated: '15 Jul 2026 · 04:15 PM',
    },
    codes: [
      {
        system: 'ICD-10-CM',
        code: 'J45.21',
        description: 'Mild intermittent asthma with (acute) exacerbation',
        status: 'Approved',
      },
      {
        system: 'CPT',
        code: '94010',
        description: 'Spirometry, including graphic record, total and timed vital capacity',
        status: 'Approved',
      },
    ],
    timeline: [
      {
        id: 't12',
        timestampDescription: '15 Jul 2026 03:45 PM',
        category: 'Consultation',
        description: 'Acute seasonal pulmonary evaluation.',
      },
    ],
  },
];
