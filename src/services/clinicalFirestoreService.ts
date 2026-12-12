import {
  collection,
  doc,
  getDocs,
  setDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import {
  INITIAL_PATIENTS,
  INITIAL_ENCOUNTERS,
  PatientRecord,
  BackendEncounterItem,
} from '../data/clinicalPatientStore';

const PATIENTS_COLLECTION = 'patients';
const ENCOUNTERS_COLLECTION = 'encounters';

export async function fetchPatientsFromFirestore(): Promise<PatientRecord[]> {
  try {
    const querySnapshot = await getDocs(collection(db, PATIENTS_COLLECTION));
    if (querySnapshot.empty) {
      // Seed default initial clinical patients to Firestore
      for (const p of INITIAL_PATIENTS) {
        await setDoc(doc(db, PATIENTS_COLLECTION, p.id), {
          ...p,
          updatedAt: serverTimestamp(),
        });
      }
      return INITIAL_PATIENTS;
    }

    const patients: PatientRecord[] = [];
    querySnapshot.forEach((d) => {
      patients.push(d.data() as PatientRecord);
    });
    return patients;
  } catch (err) {
    console.warn('Firestore fetchPatients failed, using local fallback:', err);
    return INITIAL_PATIENTS;
  }
}

export async function savePatientToFirestore(patient: PatientRecord): Promise<void> {
  try {
    await setDoc(doc(db, PATIENTS_COLLECTION, patient.id), {
      ...patient,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Firestore savePatient failed:', err);
  }
}

export async function fetchEncountersFromFirestore(patientId: string): Promise<BackendEncounterItem[]> {
  try {
    const querySnapshot = await getDocs(collection(db, ENCOUNTERS_COLLECTION));
    if (querySnapshot.empty) {
      // Seed encounters for this patient
      const seedList = INITIAL_ENCOUNTERS[patientId] || INITIAL_ENCOUNTERS['pt-20481'] || [];
      for (const enc of seedList) {
        await setDoc(doc(db, ENCOUNTERS_COLLECTION, enc.id.replace('#', 'enc-')), {
          ...enc,
          updatedAt: serverTimestamp(),
        });
      }
      return seedList;
    }

    const encounters: BackendEncounterItem[] = [];
    querySnapshot.forEach((d) => {
      const data = d.data() as BackendEncounterItem;
      if (data.patientId === patientId) {
        encounters.push(data);
      }
    });

    if (encounters.length === 0) {
      return INITIAL_ENCOUNTERS[patientId] || INITIAL_ENCOUNTERS['pt-20481'] || [];
    }

    return encounters;
  } catch (err) {
    console.warn('Firestore fetchEncounters failed, using fallback:', err);
    return INITIAL_ENCOUNTERS[patientId] || INITIAL_ENCOUNTERS['pt-20481'] || [];
  }
}

export async function saveEncounterToFirestore(encounter: BackendEncounterItem): Promise<void> {
  try {
    const docId = encounter.id.replace('#', 'enc-');
    await setDoc(doc(db, ENCOUNTERS_COLLECTION, docId), {
      ...encounter,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Firestore saveEncounter failed:', err);
  }
}
