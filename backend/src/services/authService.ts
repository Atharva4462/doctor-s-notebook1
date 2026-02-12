import { PrismaClient } from '@prisma/client';
import { hashPassword, comparePassword } from '../utils/password';
import { generateToken } from '../utils/jwt';
import { AppError } from '../utils/errors';
import logger from '../config/logger';
import {
  DoctorRegister,
  DoctorLogin,
} from '../utils/validation';

const prisma = new PrismaClient();

export const registerDoctor = async (data: DoctorRegister) => {
  // Check if doctor already exists
  const existingDoctor = await prisma.doctor.findUnique({
    where: { email: data.email },
  });

  if (existingDoctor) {
    throw new AppError(409, 'Doctor with this email already exists');
  }

  // Hash password
  const passwordHash = await hashPassword(data.password);

  // Create doctor
  const doctor = await prisma.doctor.create({
    data: {
      name: data.name,
      email: data.email,
      passwordHash,
      specialization: data.specialization,
    },
  });

  logger.info(`Doctor registered: ${doctor.id}`);

  const token = generateToken(doctor.id);
  return {
    id: doctor.id,
    name: doctor.name,
    email: doctor.email,
    specialization: doctor.specialization,
    token,
  };
};

export const loginDoctor = async (data: DoctorLogin) => {
  // Find doctor
  const doctor = await prisma.doctor.findUnique({
    where: { email: data.email },
  });

  if (!doctor) {
    throw new AppError(401, 'Invalid email or password');
  }

  // Verify password
  const isPasswordValid = await comparePassword(
    data.password,
    doctor.passwordHash
  );

  if (!isPasswordValid) {
    throw new AppError(401, 'Invalid email or password');
  }

  logger.info(`Doctor logged in: ${doctor.id}`);

  const token = generateToken(doctor.id);
  return {
    id: doctor.id,
    name: doctor.name,
    email: doctor.email,
    specialization: doctor.specialization,
    token,
  };
};

export const getDoctorById = async (id: string) => {
  const doctor = await prisma.doctor.findUnique({
    where: { id },
  });

  if (!doctor) {
    throw new AppError(404, 'Doctor not found');
  }

  return doctor;
};
