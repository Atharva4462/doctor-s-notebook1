import { PrismaClient } from '@prisma/client';
import { AppError } from '../utils/errors';
import logger from '../config/logger';
import {
  PatientCreate,
  PatientUpdate,
} from '../utils/validation';

const prisma = new PrismaClient();

export const createPatient = async (
  doctorId: string,
  data: PatientCreate
) => {
  const patient = await prisma.patient.create({
    data: {
      ...data,
      doctorId,
    },
  });

  // Audit log
  await prisma.auditLog.create({
    data: {
      doctorId,
      action: 'CREATE',
      entityType: 'PATIENT',
      entityId: patient.id,
      changes: patient,
    },
  });

  logger.info(`Patient created: ${patient.id} by doctor: ${doctorId}`);
  return patient;
};

export const getPatientById = async (
  patientId: string,
  doctorId: string
) => {
  const patient = await prisma.patient.findUnique({
    where: { id: patientId },
    include: {
      visits: true,
      files: true,
    },
  });

  if (!patient) {
    throw new AppError(404, 'Patient not found');
  }

  if (patient.doctorId !== doctorId) {
    throw new AppError(403, 'Unauthorized to access this patient');
  }

  return patient;
};

export const updatePatient = async (
  patientId: string,
  doctorId: string,
  data: PatientUpdate
) => {
  // Verify ownership
  const patient = await prisma.patient.findUnique({
    where: { id: patientId },
  });

  if (!patient) {
    throw new AppError(404, 'Patient not found');
  }

  if (patient.doctorId !== doctorId) {
    throw new AppError(403, 'Unauthorized to update this patient');
  }

  const updatedPatient = await prisma.patient.update({
    where: { id: patientId },
    data,
  });

  // Audit log
  await prisma.auditLog.create({
    data: {
      doctorId,
      action: 'UPDATE',
      entityType: 'PATIENT',
      entityId: patientId,
      changes: data,
    },
  });

  logger.info(`Patient updated: ${patientId} by doctor: ${doctorId}`);
  return updatedPatient;
};

export const deletePatient = async (
  patientId: string,
  doctorId: string
) => {
  // Verify ownership
  const patient = await prisma.patient.findUnique({
    where: { id: patientId },
  });

  if (!patient) {
    throw new AppError(404, 'Patient not found');
  }

  if (patient.doctorId !== doctorId) {
    throw new AppError(403, 'Unauthorized to delete this patient');
  }

  await prisma.patient.delete({
    where: { id: patientId },
  });

  // Audit log
  await prisma.auditLog.create({
    data: {
      doctorId,
      action: 'DELETE',
      entityType: 'PATIENT',
      entityId: patientId,
    },
  });

  logger.info(`Patient deleted: ${patientId} by doctor: ${doctorId}`);
};

export const getPatientList = async (
  doctorId: string,
  searchQuery?: string,
  page: number = 1,
  limit: number = 10
) => {
  const skip = (page - 1) * limit;

  const where = {
    doctorId,
    ...(searchQuery && {
      OR: [
        { name: { contains: searchQuery, mode: 'insensitive' as const } },
        { phone: { contains: searchQuery, mode: 'insensitive' as const } },
        { email: undefined }, // dummy condition for OR
      ],
    }),
  };

  const [patients, total] = await Promise.all([
    prisma.patient.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.patient.count({ where }),
  ]);

  return {
    patients,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
  };
};
