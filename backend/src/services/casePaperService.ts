import { PrismaClient } from '@prisma/client';
import { AppError } from '../utils/errors';
import { generateCasePaperHTML, generateCasePaperPDF } from './pdfService';
import logger from '../config/logger';
import {
  CasePaperCreate,
  CasePaperUpdate,
} from '../utils/validation';

const prisma = new PrismaClient();

export const createCasePaper = async (
  doctorId: string,
  data: CasePaperCreate
) => {
  // Verify visit belongs to doctor's patient
  const visit = await prisma.visit.findUnique({
    where: { id: data.visitId },
    include: { patient: true },
  });

  if (!visit) {
    throw new AppError(404, 'Visit not found');
  }

  if (visit.patient.doctorId !== doctorId) {
    throw new AppError(403, 'Unauthorized to create case paper for this visit');
  }

  // Verify template belongs to doctor
  const template = await prisma.casePaperTemplate.findUnique({
    where: { id: data.templateId },
  });

  if (!template || template.doctorId !== doctorId) {
    throw new AppError(403, 'Unauthorized to use this template');
  }

  const casePaper = await prisma.casePaper.create({
    data,
    include: { visit: true, template: true },
  });

  // Audit log
  await prisma.auditLog.create({
    data: {
      doctorId,
      action: 'CREATE',
      entityType: 'CASE_PAPER',
      entityId: casePaper.id,
      changes: casePaper,
    },
  });

  logger.info(`Case paper created: ${casePaper.id} for visit: ${data.visitId}`);
  return casePaper;
};

export const getCasePaperById = async (
  casePaperId: string,
  doctorId: string
) => {
  const casePaper = await prisma.casePaper.findUnique({
    where: { id: casePaperId },
    include: {
      visit: {
        include: { patient: true },
      },
      template: true,
    },
  });

  if (!casePaper) {
    throw new AppError(404, 'Case paper not found');
  }

  if (casePaper.visit.patient.doctorId !== doctorId) {
    throw new AppError(403, 'Unauthorized to access this case paper');
  }

  return casePaper;
};

export const updateCasePaper = async (
  casePaperId: string,
  doctorId: string,
  data: CasePaperUpdate
) => {
  // Verify authorization
  const casePaper = await prisma.casePaper.findUnique({
    where: { id: casePaperId },
    include: {
      visit: {
        include: { patient: true },
      },
    },
  });

  if (!casePaper) {
    throw new AppError(404, 'Case paper not found');
  }

  if (casePaper.visit.patient.doctorId !== doctorId) {
    throw new AppError(403, 'Unauthorized to update this case paper');
  }

  const updatedCasePaper = await prisma.casePaper.update({
    where: { id: casePaperId },
    data,
    include: { visit: true, template: true },
  });

  // Audit log
  await prisma.auditLog.create({
    data: {
      doctorId,
      action: 'UPDATE',
      entityType: 'CASE_PAPER',
      entityId: casePaperId,
      changes: data,
    },
  });

  logger.info(`Case paper updated: ${casePaperId}`);
  return updatedCasePaper;
};

export const deleteCasePaper = async (
  casePaperId: string,
  doctorId: string
) => {
  // Verify authorization
  const casePaper = await prisma.casePaper.findUnique({
    where: { id: casePaperId },
    include: {
      visit: {
        include: { patient: true },
      },
    },
  });

  if (!casePaper) {
    throw new AppError(404, 'Case paper not found');
  }

  if (casePaper.visit.patient.doctorId !== doctorId) {
    throw new AppError(403, 'Unauthorized to delete this case paper');
  }

  await prisma.casePaper.delete({
    where: { id: casePaperId },
  });

  // Audit log
  await prisma.auditLog.create({
    data: {
      doctorId,
      action: 'DELETE',
      entityType: 'CASE_PAPER',
      entityId: casePaperId,
    },
  });

  logger.info(`Case paper deleted: ${casePaperId}`);
};

export const getCasePaperByVisit = async (
  visitId: string,
  doctorId: string
) => {
  const casePaper = await prisma.casePaper.findUnique({
    where: { visitId },
    include: {
      visit: {
        include: { patient: true },
      },
      template: true,
    },
  });

  if (!casePaper) {
    throw new AppError(404, 'Case paper not found for this visit');
  }

  if (casePaper.visit.patient.doctorId !== doctorId) {
    throw new AppError(403, 'Unauthorized to access this case paper');
  }

  return casePaper;
};

export const getCasePaperHistory = async (
  patientId: string,
  doctorId: string
) => {
  // Verify patient belongs to doctor
  const patient = await prisma.patient.findUnique({
    where: { id: patientId },
  });

  if (!patient || patient.doctorId !== doctorId) {
    throw new AppError(403, 'Unauthorized to access this patient');
  }

  const casePapers = await prisma.casePaper.findMany({
    where: {
      visit: {
        patientId,
      },
    },
    include: {
      visit: true,
      template: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  return casePapers;
};

export const generatePDF = async (
  casePaperId: string,
  doctorId: string
) => {
  // Get case paper with all related data
  const casePaper = await getCasePaperById(casePaperId, doctorId);
  const { visit } = casePaper;

  // Get doctor info
  const doctor = await prisma.doctor.findUnique({
    where: { id: doctorId },
  });

  if (!doctor) {
    throw new AppError(404, 'Doctor not found');
  }

  // Generate HTML content
  const htmlContent = generateCasePaperHTML({
    patientName: visit.patient.name,
    patientAge: visit.patient.age,
    patientPhone: visit.patient.phone,
    doctorName: doctor.name,
    visitDate: visit.visitDate.toISOString(),
    chiefComplaint: visit.chiefComplaint,
    diagnosis: visit.diagnosis || 'Not specified',
    prescription: casePaper.prescription || 'Not specified',
    labTests: casePaper.labTests || 'Not specified',
    treatmentPlan: casePaper.treatmentPlan || 'Not specified',
    handwrittenImagesUrls: casePaper.handwrittenImagesUrls || [],
  });

  // Generate PDF
  const fileName = `case-paper-${casePaperId}-${Date.now()}.pdf`;
  const pdfUrl = await generateCasePaperPDF(htmlContent, fileName);

  // Save PDF URL to database
  const updatedCasePaper = await prisma.casePaper.update({
    where: { id: casePaperId },
    data: { pdfUrl },
    include: { visit: true, template: true },
  });

  logger.info(`PDF generated for case paper: ${casePaperId}`);
  return updatedCasePaper;
};
