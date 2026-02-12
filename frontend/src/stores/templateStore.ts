import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { apiFetch } from '../lib/api';

export interface Template {
  id: string;
  name: string;
  type: 'pdf' | 'image';
  dataUrl: string;
  isDefault: boolean;
  createdAt: string;
}

export interface CanvasPage {
  id: string;
  json: string;
}

export interface CasePaperData {
  id: string;
  patientId: string;
  visitId: string;
  templateId?: string;
  pages: CanvasPage[];
  createdAt: string;
  updatedAt: string;
}

interface TemplateStore {
  templates: Template[];
  casePapers: CasePaperData[];
  addTemplate: (t: Omit<Template, 'id' | 'createdAt'>) => void;
  setDefaultTemplate: (id: string) => void;
  removeTemplate: (id: string) => void;
  getDefaultTemplate: () => Template | undefined;
  saveCasePaper: (cp: Omit<CasePaperData, 'id' | 'createdAt' | 'updatedAt'>) => string;
  updateCasePaper: (id: string, pages: CanvasPage[]) => void;
  getCasePaper: (id: string) => CasePaperData | undefined;
  getPatientCasePapers: (patientId: string) => CasePaperData[];
}

export const useTemplateStore = create<TemplateStore>()(
  persist(
    (set, get) => ({
      templates: [],
      casePapers: [],
      addTemplate: (t) => {
        const id = `tmpl-${Date.now()}`;
        const newTemplate = { ...t, id, createdAt: new Date().toISOString() };
        set((s) => ({
          templates: t.isDefault
            ? [...s.templates.map((x) => ({ ...x, isDefault: false })), newTemplate]
            : [...s.templates, newTemplate],
        }));
      },
      setDefaultTemplate: (id) =>
        set((s) => ({
          templates: s.templates.map((t) => ({ ...t, isDefault: t.id === id })),
        })),
      removeTemplate: (id) =>
        set((s) => ({ templates: s.templates.filter((t) => t.id !== id) })),
      getDefaultTemplate: () => get().templates.find((t) => t.isDefault),
      saveCasePaper: async (cp) => {
        const res = await apiFetch('/case-papers', { method: 'POST', body: JSON.stringify(cp) });
        // refresh local list
        const list = await apiFetch(`/case-papers/patient/${cp.patientId}/history`);
        set({ casePapers: list.data || [] });
        return res.data?.id;
      },
      updateCasePaper: async (id, pages) => {
        await apiFetch(`/case-papers/${id}`, { method: 'PUT', body: JSON.stringify({ pages }) });
        // refresh all case papers if needed
      },
      getCasePaper: async (id) => {
        const res = await apiFetch(`/case-papers/${id}`);
        return res.data;
      },
      getPatientCasePapers: async (patientId) => {
        const res = await apiFetch(`/case-papers/patient/${patientId}/history`);
        set({ casePapers: res.data || [] });
        return res.data || [];
      },
    }),
    { name: 'template-storage' }
  )
);
