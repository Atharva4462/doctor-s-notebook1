import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { apiFetch } from '../lib/api';

export interface PatientPhoto {
  id: string;
  dataUrl: string;
  name: string;
  addedAt: string;
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  phone: string;
  address: string;
  bloodGroup: string;
  emergencyContact: string;
  allergies: string;
  pastHistory: string;
  currentMedications: string;
  followUpDate?: string;
  photos: PatientPhoto[];
  notes: string;
  createdAt: string;
  updatedAt: string;
  lastVisit?: string;
}

export interface Visit {
  id: string;
  patientId: string;
  date: string;
  complaint: string;
  symptoms: string;
  diagnosis: string;
  vitals: {
    bp: string;
    pulse: string;
    temp: string;
    weight: string;
    oxygen: string;
  };
  followUpDate?: string;
  notes: string;
  prescription?: string;
  labTests?: string;
  treatmentPlan?: string;
}

const now = () => new Date().toISOString();


interface PatientStore {
  patients: Patient[];
  visits: Visit[];
  addPatient: (p: Omit<Patient, 'id' | 'createdAt' | 'updatedAt' | 'photos'> & { photos?: PatientPhoto[] }) => string;
  updatePatient: (id: string, p: Partial<Patient>) => void;
  deletePatient: (id: string) => void;
  addPatientPhoto: (patientId: string, photo: Omit<PatientPhoto, 'id' | 'addedAt'>) => void;
  removePatientPhoto: (patientId: string, photoId: string) => void;
  addVisit: (v: Omit<Visit, 'id'>) => void;
  getPatientVisits: (patientId: string) => Visit[];
  nextPatientId: () => string;
}

export const usePatientStore = create<PatientStore>()(
  persist(
    (set, get) => ({
      patients: [],
      visits: [],

      addPatient: async (p) => {
        const res = await apiFetch('/patients', { method: 'POST', body: JSON.stringify(p) });
        // refresh
        const list = await apiFetch('/patients');
        set({ patients: list.data || [] });
        return res.data?.id;
      },

      updatePatient: async (id, updates) => {
        await apiFetch(`/patients/${id}`, { method: 'PUT', body: JSON.stringify(updates) });
        const list = await apiFetch('/patients');
        set({ patients: list.data || [] });
      },

      deletePatient: async (id) => {
        await apiFetch(`/patients/${id}`, { method: 'DELETE' });
        const list = await apiFetch('/patients');
        set({ patients: list.data || [] });
      },

      addPatientPhoto: (patientId, photo) => {
        const newPhoto: PatientPhoto = { ...photo, id: `photo-${Date.now()}`, addedAt: now() };
        set((s) => ({
          patients: s.patients.map((p) => p.id === patientId ? { ...p, photos: [...p.photos, newPhoto], updatedAt: now() } : p),
        }));
      },

      removePatientPhoto: (patientId, photoId) => {
        set((s) => ({
          patients: s.patients.map((p) => p.id === patientId ? { ...p, photos: p.photos.filter((ph) => ph.id !== photoId), updatedAt: now() } : p),
        }));
      },

      addVisit: async (v) => {
        await apiFetch('/visits', { method: 'POST', body: JSON.stringify(v) });
        const visits = await apiFetch('/visits');
        set({ visits: visits.data || [] });
        const list = await apiFetch('/patients');
        set({ patients: list.data || [] });
      },

      getPatientVisits: (patientId) => get().visits.filter((v) => v.patientId === patientId),
      nextPatientId: () => `PT-${String(get().patients.length + 1).padStart(3, '0')}`,
    }),
    { name: 'patient-storage' }
  )
);
