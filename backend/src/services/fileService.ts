import { PrismaClient } from '@prisma/client';
import { AppError } from '../utils/errors';
import { uploadFileToS3, deleteFileFromS3 } from './storageService';
import logger from '../config/logger';

const prisma = new PrismaClient();

export const uploadPatientFile = async (
  patientId: string,
  doctorId: string,
  file: Express.Multer.File
) => {
  // Verify patient belongs to doctor
  const patient = await prisma.patient.findUnique({
    where: { id: patientId },
  });

  if (!patient || patient.doctorId !== doctorId) {
    throw new AppError(403, 'Unauthorized to upload file for this patient');
  }

  // Upload to S3
  const fileUrl = await uploadFileToS3(
    file.buffer,
    file.originalname,
    file.mimetype
  );

  // Create file record in database
  const patientFile = await prisma.patientFile.create({
    data: {
      patientId,
      fileName: file.originalname,
      fileUrl,
      fileType: file.mimetype,
      fileSize: file.size,
    },
  });

  logger.info(`File uploaded for patient: ${patientId}, file: ${patientFile.id}`);
  return patientFile;
};

export const getPatientFiles = async (
  patientId: string,
  doctorId: string
) => {
  // Verify patient belongs to doctor
  const patient = await prisma.patient.findUnique({
    where: { id: patientId },
  });

  if (!patient || patient.doctorId !== doctorId) {
    throw new AppError(403, 'Unauthorized to access files for this patient');
  }

  const files = await prisma.patientFile.findMany({
    where: { patientId },
    orderBy: { uploadedAt: 'desc' },
  });

  return files;
};

export const deletePatientFile = async (
  fileId: string,
  doctorId: string
) => {
  // Get file and verify authorization
  const file = await prisma.patientFile.findUnique({
    where: { id: fileId },
    include: { patient: true },
  });

  if (!file) {
    throw new AppError(404, 'File not found');
  }

  if (file.patient.doctorId !== doctorId) {
    throw new AppError(403, 'Unauthorized to delete this file');
  }

  // Delete from S3
  await deleteFileFromS3(file.fileUrl);

  // Delete from database
  await prisma.patientFile.delete({
    where: { id: fileId },
  });

  logger.info(`File deleted: ${fileId}`);
};

export const uploadHandwritingImage = async (
  file: Express.Multer.File
): Promise<string> => {
  const fileUrl = await uploadFileToS3(
    file.buffer,
    file.originalname,
    file.mimetype
  );

  logger.info(`Handwriting image uploaded: ${fileUrl}`);
  return fileUrl;
};
