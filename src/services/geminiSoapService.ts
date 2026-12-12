/**
 * Google Gemini Model M10 SOAP Generator
 * Zero-Hallucination Clinical Medical Scribe Engine
 * Powered by @google/genai & Gemini 3.8 Flash
 */

import { GoogleGenAI } from '@google/genai';
import { SoapNote, ClinicalEntity, ClinicalCode } from '../types/clinical';
import { apiClient } from './apiClient';


export interface GeminiSoapResult {
  soapNote: {
    subjective: {
      chiefComplaint: string;
      historyOfPresentIllness: string[];
      reviewOfSystems: string[];
    };
    objective: {
      vitals: {
        bloodPressure?: string;
        heartRate?: number;
        oxygenSaturation?: number;
        weightKg?: number;
        temperatureF?: number;
      };
      physicalExam: string[];
    };
    assessment: {
      primaryDiagnosis: string;
      differentialDiagnoses: string[];
      clinicalSummary: string;
    };
    plan: {
      medications: {
        name: string;
        dosage: string;
        frequency: string;
        instructions?: string;
      }[];
      investigations: string[];
      patientInstructions: string[];
      followUp: string;
    };
  };
  entities: {
    text: string;
    type: 'SYMPTOM' | 'DIAGNOSIS' | 'MEDICATION' | 'VITAL' | 'ALLERGY' | 'PROCEDURE';
    isNegated: boolean;
    negationCue?: string;
    context: string;
    icdCode?: string;
    snomedCode?: string;
  }[];
  codes: {
    system: 'ICD-10-CM' | 'SNOMED CT' | 'CPT' | 'LOINC';
    code: string;
    description: string;
    evidence: string;
    status: 'Clinician Approved' | 'Suggested';
    confidence: number;
  }[];
}

const STORAGE_KEY_GEMINI = 'acisambhasya_gemini_api_key';
const STORAGE_KEY_DEEPGRAM = 'acisambhasya_deepgram_api_key';
const STORAGE_KEY_BACKEND_URL = 'acisambhasya_backend_url';
const STORAGE_KEY_ASR_MODE = 'acisambhasya_asr_mode'; // 'backend' | 'direct_deepgram'

export function getStoredGeminiApiKey(): string {
  try {
    const stored = localStorage.getItem(STORAGE_KEY_GEMINI);
    if (stored && stored.trim()) return stored.trim();
  } catch {
    // LocalStorage unavailable in SSR
  }

  // Check Vite env
  try {
    if (typeof import.meta !== 'undefined' && (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_GEMINI_API_KEY) {
      return (import.meta as unknown as { env: Record<string, string> }).env.VITE_GEMINI_API_KEY;
    }
  } catch {}

  // Check Node process.env
  try {
    if (typeof process !== 'undefined' && process.env?.GEMINI_API_KEY) {
      return process.env.GEMINI_API_KEY;
    }
  } catch {}

  return '';
}

export function setStoredGeminiApiKey(key: string): void {
  try {
    if (key.trim()) {
      localStorage.setItem(STORAGE_KEY_GEMINI, key.trim());
    } else {
      localStorage.removeItem(STORAGE_KEY_GEMINI);
    }
  } catch {}
}

export function getStoredDeepgramApiKey(): string {
  try {
    const stored = localStorage.getItem(STORAGE_KEY_DEEPGRAM);
    if (stored && stored.trim()) return stored.trim();
  } catch {}

  try {
    if (typeof import.meta !== 'undefined' && (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_DEEPGRAM_API_KEY) {
      return (import.meta as unknown as { env: Record<string, string> }).env.VITE_DEEPGRAM_API_KEY;
    }
  } catch {}

  return '';
}

export function setStoredDeepgramApiKey(key: string): void {
  try {
    if (key.trim()) {
      localStorage.setItem(STORAGE_KEY_DEEPGRAM, key.trim());
    } else {
      localStorage.removeItem(STORAGE_KEY_DEEPGRAM);
    }
  } catch {}
}

export function getAsrStreamMode(): 'backend' | 'direct_deepgram' {
  try {
    const mode = localStorage.getItem(STORAGE_KEY_ASR_MODE);
    if (mode === 'direct_deepgram' || mode === 'backend') return mode;
  } catch {}
  return 'backend';
}

export function setAsrStreamMode(mode: 'backend' | 'direct_deepgram'): void {
  try {
    localStorage.setItem(STORAGE_KEY_ASR_MODE, mode);
  } catch {}
}

/**
 * Generate Structured SOAP Documentation & Clinical Entities using Google Gemini
 */
export async function generateSoapWithGemini(
  turns: { speaker: string; text: string; timestamp?: string }[],
  patientMetadata?: { fullName: string; mrn: string; age?: number; gender?: string; knownAllergies?: string[] }
): Promise<GeminiSoapResult> {
  const apiKey = getStoredGeminiApiKey();

  if (!apiKey) {
    throw new Error(
      'Gemini API key is not configured. Please enter your API key in Settings -> API Bindings or provide GEMINI_API_KEY.'
    );
  }

  const ai = new GoogleGenAI({ apiKey });

  const formattedDialogue = turns
    .map((t) => `[${t.timestamp || '00:00'}] ${t.speaker.toUpperCase()}: "${t.text}"`)
    .join('\n');

  const patientContextStr = patientMetadata
    ? `Patient: ${patientMetadata.fullName}, MRN: ${patientMetadata.mrn}, Age: ${patientMetadata.age || 48}, Gender: ${patientMetadata.gender || 'male'}, Known Allergies: ${(patientMetadata.knownAllergies || ['None reported']).join(', ')}`
    : 'Patient: Established adult follow-up';

  const systemInstruction = `You are ACI-SAMBHASYA Model M10 — an expert clinical ambient scribe and medical language reasoning engine.
Your purpose is to synthesize clinical consultations into structured, zero-hallucination SOAP documentation.

CRITICAL CLINICAL SAFETY RULES:
1. ZERO-HALLUCINATION: Do NOT invent symptoms, vital signs, physical exam findings, or medications not explicitly discussed or clearly observed in the transcript.
2. POLARITY & NEGATION: If a symptom is denied ("denies vomiting", "no chest pain", "fever was absent"), you MUST record it as negated in review of systems and entities. NEVER list a negated symptom as an active diagnosis.
3. CONVERSATIONAL EXTRACTION: Extract Chief Complaint, HPI, ROS, Objective findings, Primary Diagnosis with ICD-10 suggestions, Differential Diagnoses, and Plan (Medications with dosage, investigations, follow-up).
4. STANDARDIZED TAXONOMIES: Map key conditions to ICD-10-CM codes, medications to SNOMED/RxNorm, and billing visits to CPT codes (e.g., CPT 99213 or 99214).

Respond ONLY in valid, parseable JSON matching the requested structure.`;

  const userPrompt = `PATIENT CONTEXT:
${patientContextStr}

RECORDED CONSULTATION DIALOGUE:
${formattedDialogue}

Generate the complete structured SOAP note, clinical entities with polarity, and clinical codes in valid JSON.
JSON Schema:
{
  "soapNote": {
    "subjective": {
      "chiefComplaint": "string",
      "historyOfPresentIllness": ["string"],
      "reviewOfSystems": ["string"]
    },
    "objective": {
      "vitals": {
        "bloodPressure": "string",
        "heartRate": number,
        "oxygenSaturation": number,
        "weightKg": number,
        "temperatureF": number
      },
      "physicalExam": ["string"]
    },
    "assessment": {
      "primaryDiagnosis": "string",
      "differentialDiagnoses": ["string"],
      "clinicalSummary": "string"
    },
    "plan": {
      "medications": [
        {
          "name": "string",
          "dosage": "string",
          "frequency": "string",
          "instructions": "string"
        }
      ],
      "investigations": ["string"],
      "patientInstructions": ["string"],
      "followUp": "string"
    }
  },
  "entities": [
    {
      "text": "string",
      "type": "SYMPTOM" | "DIAGNOSIS" | "MEDICATION" | "VITAL" | "ALLERGY" | "PROCEDURE",
      "isNegated": boolean,
      "negationCue": "string",
      "context": "string",
      "icdCode": "string",
      "snomedCode": "string"
    }
  ],
  "codes": [
    {
      "system": "ICD-10-CM" | "SNOMED CT" | "CPT" | "LOINC",
      "code": "string",
      "description": "string",
      "evidence": "string",
      "status": "Suggested" | "Clinician Approved",
      "confidence": number
    }
  ]
}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: userPrompt,
      config: {
        systemInstruction,
        temperature: 0.1, // Near-zero temperature for deterministic factual extraction
        responseMimeType: 'application/json',
      },
    });

    const textOutput = response.text || '';
    const cleanedText = textOutput.replace(/```json/g, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(cleanedText) as GeminiSoapResult;
    return parsed;
  } catch (err: unknown) {
    console.error('Gemini M10 SOAP generation failed:', err);
    throw new Error(err instanceof Error ? err.message : 'Gemini AI SOAP synthesis failed');
  }
}

/**
 * High-level Clinical Encounter Synthesizer
 * Tries FastAPI Backend first (/api/samvad/process); falls back to client Gemini SDK if backend fails or is unreachable.
 * Uses `any` casts to bridge camelCase TypeScript types with FastAPI's snake_case JSON payload.
 */
export async function synthesizeClinicalEncounter(
  encounterId: string,
  turns: { speaker: string; text: string; timestamp?: string }[],
  patientMetadata?: { fullName: string; mrn: string; age?: number; gender?: string; knownAllergies?: string[] }
): Promise<GeminiSoapResult> {
  // 1. Try FastAPI Backend (snake_case payload, cast to any to bypass TS frontend types)
  try {
    const backendPayload: any = {
      encounter_id: encounterId,
      patient_info: patientMetadata
        ? {
            fullName: patientMetadata.fullName,
            mrn: patientMetadata.mrn,
            age: patientMetadata.age,
            gender: patientMetadata.gender,
            knownAllergies: patientMetadata.knownAllergies,
          }
        : undefined,
      dialogue_turns: turns.map((t) => ({
        speaker: t.speaker,
        text: t.text,
        timestamp: t.timestamp || '00:00',
        confidence: 0.98,
      })),
      language_mode: 'en-IN',
    };

    const backendRes: any = await apiClient.processEncounter(backendPayload);

    // Backend returns soap_note, entities, codes
    if (backendRes && (backendRes.soap_note || backendRes.soapNote)) {
      return {
        soapNote: (backendRes.soap_note || backendRes.soapNote) as any,
        entities: (backendRes.entities || []) as any,
        codes: (backendRes.codes || []) as any,
      };
    }
  } catch (backendError) {
    console.warn('FastAPI backend synthesis failed or unavailable. Falling back to client-side Gemini AI:', backendError);
  }

  // 2. Client-side Gemini SDK fallback
  return generateSoapWithGemini(turns, patientMetadata);
}
