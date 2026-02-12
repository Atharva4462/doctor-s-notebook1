import { z } from 'zod';

// Auth Schemas
export const doctorRegisterSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  specialization: z.string().min(2, 'Specialization is required'),
});

export const doctorLoginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
});

// Patient Schemas
export const patientCreateSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  age: z.number().int().min(0).max(150, 'Age must be between 0 and 150'),
  gender: z.enum(['male', 'female', 'other'], {
    errorMap: () => ({ message: 'Gender must be male, female, or other' }),
  }),
  phone: z.string().regex(/^\d{10}$/, 'Phone must be 10 digits'),
  address: z.string().min(5, 'Address must be at least 5 characters'),
  bloodGroup: z.enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']),
  emergencyContact: z.string().regex(/^\d{10}$/, 'Emergency contact must be 10 digits'),
  allergies: z.string().optional(),
  medicalHistory: z.string().optional(),
  medications: z.string().optional(),
});

export const patientUpdateSchema = patientCreateSchema.partial();

// Visit Schemas
export const visitCreateSchema = z.object({
  patientId: z.string().cuid('Invalid patient ID'),
  visitDate: z.string().datetime(),
  chiefComplaint: z.string().min(5, 'Chief complaint must be at least 5 characters'),
  symptoms: z.string().min(5, 'Symptoms must be at least 5 characters'),
  diagnosis: z.string().optional(),
  vitalsJson: z.record(z.any()).optional(),
  followUpDate: z.string().datetime().optional(),
  doctorNotes: z.string().optional(),
});

export const visitUpdateSchema = visitCreateSchema.partial();

// Case Paper Template Schemas
export const templateCreateSchema = z.object({
  templateName: z.string().min(3, 'Template name must be at least 3 characters'),
  templateFileUrl: z.string().url('Invalid URL for template file'),
});

export const templateUpdateSchema = templateCreateSchema.partial();

// Case Paper Schemas
export const casePaperCreateSchema = z.object({
  visitId: z.string().cuid('Invalid visit ID'),
  templateId: z.string().cuid('Invalid template ID'),
  prescription: z.string().optional(),
  labTests: z.string().optional(),
  treatmentPlan: z.string().optional(),
  nextVisitDate: z.string().datetime().optional(),
  handwrittenNotesJson: z.record(z.any()).optional(),
  handwrittenImagesUrls: z.array(z.string().url()).optional(),
});

export const casePaperUpdateSchema = casePaperCreateSchema.partial().omit({
  visitId: true,
  templateId: true,
});

export type DoctorRegister = z.infer<typeof doctorRegisterSchema>;
export type DoctorLogin = z.infer<typeof doctorLoginSchema>;
export type PatientCreate = z.infer<typeof patientCreateSchema>;
export type PatientUpdate = z.infer<typeof patientUpdateSchema>;
export type VisitCreate = z.infer<typeof visitCreateSchema>;
export type VisitUpdate = z.infer<typeof visitUpdateSchema>;
export type TemplateCreate = z.infer<typeof templateCreateSchema>;
export type TemplateUpdate = z.infer<typeof templateUpdateSchema>;
export type CasePaperCreate = z.infer<typeof casePaperCreateSchema>;
export type CasePaperUpdate = z.infer<typeof casePaperUpdateSchema>;
