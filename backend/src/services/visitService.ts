import { PrismaClient } from '@prisma/client';
import { AppError } from '../utils/errors';
import logger from '../config/logger';
import {
  VisitCreate,
  VisitUpdate,
} from '../utils/validation';

const prisma = new PrismaClient();

export const createVisit = async (
  doctorId: string,
  data: VisitCreate
) => {
  // Verify patient belongs to doctor
  const patient = await prisma.patient.findUnique({
    where: { id: data.patientId },
  });

  if (!patient || patient.doctorId !== doctorId) {
    throw new AppError(403, 'Unauthorized to create visit for this patient');
  }

  const visit = await prisma.visit.create({
    data,
  });

  // Audit log
  await prisma.auditLog.create({
    data: {
      doctorId,
      action: 'CREATE',
      entityType: 'VISIT',
      entityId: visit.id,
      changes: visit,
    },
  });

  logger.info(`Visit created: ${visit.id} for patient: ${data.patientId}`);
  return visit;
};

export const getVisitById = async (visitId: string, doctorId: string) => {
  const visit = await prisma.visit.findUnique({
    where: { id: visitId },
    include: { patient: true, casePaper: true },
  });

  if (!visit) {
    throw new AppError(404, 'Visit not found');
  }

  if (visit.patient.doctorId !== doctorId) {
    throw new AppError(403, 'Unauthorized to access this visit');
  }

  return visit;
};

export const updateVisit = async (
  visitId: string,
  doctorId: string,
  data: VisitUpdate
) => {
  // Verify authorization
  const visit = await prisma.visit.findUnique({
    where: { id: visitId },
    include: { patient: true },
  });

  if (!visit) {
    throw new AppError(404, 'Visit not found');
  }

  if (visit.patient.doctorId !== doctorId) {
    throw new AppError(403, 'Unauthorized to update this visit');
  }

  const updatedVisit = await prisma.visit.update({
    where: { id: visitId },
    data,
  });

  // Audit log
  await prisma.auditLog.create({
    data: {
      doctorId,
      action: 'UPDATE',
      entityType: 'VISIT',
      entityId: visitId,
      changes: data,
    },
  });

  logger.info(`Visit updated: ${visitId}`);
  return updatedVisit;
};

export const deleteVisit = async (visitId: string, doctorId: string) => {
  // Verify authorization
  const visit = await prisma.visit.findUnique({
    where: { id: visitId },
    include: { patient: true },
  });

  if (!visit) {
    throw new AppError(404, 'Visit not found');
  }

  if (visit.patient.doctorId !== doctorId) {
    throw new AppError(403, 'Unauthorized to delete this visit');
  }

  await prisma.visit.delete({
    where: { id: visitId },
  });

  // Audit log
  await prisma.auditLog.create({
    data: {
      doctorId,
      action: 'DELETE',
      entityType: 'VISIT',
      entityId: visitId,
    },
  });

  logger.info(`Visit deleted: ${visitId}`);
};

export const getVisitsByPatient = async (
  patientId: string,
  doctorId: string,
  page: number = 1,
  limit: number = 10
) => {
  // Verify patient belongs to doctor
  const patient = await prisma.patient.findUnique({
    where: { id: patientId },
  });

  if (!patient || patient.doctorId !== doctorId) {
    throw new AppError(403, 'Unauthorized to access this patient');
  }

  const skip = (page - 1) * limit;

  const [visits, total] = await Promise.all([
    prisma.visit.findMany({
      where: { patientId },
      skip,
      take: limit,
      include: { casePaper: true },
      orderBy: { visitDate: 'desc' },
    }),
    prisma.visit.count({ where: { patientId } }),
  ]);

  return {
    visits,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
  };
};
