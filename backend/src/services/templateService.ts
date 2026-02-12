import { PrismaClient } from '@prisma/client';
import { AppError } from '../utils/errors';
import logger from '../config/logger';
import {
  TemplateCreate,
  TemplateUpdate,
} from '../utils/validation';

const prisma = new PrismaClient();

export const createTemplate = async (
  doctorId: string,
  data: TemplateCreate
) => {
  const template = await prisma.casePaperTemplate.create({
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
      entityType: 'TEMPLATE',
      entityId: template.id,
      changes: template,
    },
  });

  logger.info(`Template created: ${template.id} by doctor: ${doctorId}`);
  return template;
};

export const getTemplateById = async (templateId: string, doctorId: string) => {
  const template = await prisma.casePaperTemplate.findUnique({
    where: { id: templateId },
  });

  if (!template) {
    throw new AppError(404, 'Template not found');
  }

  if (template.doctorId !== doctorId) {
    throw new AppError(403, 'Unauthorized to access this template');
  }

  return template;
};

export const updateTemplate = async (
  templateId: string,
  doctorId: string,
  data: TemplateUpdate
) => {
  // Verify ownership
  const template = await prisma.casePaperTemplate.findUnique({
    where: { id: templateId },
  });

  if (!template) {
    throw new AppError(404, 'Template not found');
  }

  if (template.doctorId !== doctorId) {
    throw new AppError(403, 'Unauthorized to update this template');
  }

  const updatedTemplate = await prisma.casePaperTemplate.update({
    where: { id: templateId },
    data,
  });

  // Audit log
  await prisma.auditLog.create({
    data: {
      doctorId,
      action: 'UPDATE',
      entityType: 'TEMPLATE',
      entityId: templateId,
      changes: data,
    },
  });

  logger.info(`Template updated: ${templateId} by doctor: ${doctorId}`);
  return updatedTemplate;
};

export const deleteTemplate = async (templateId: string, doctorId: string) => {
  // Verify ownership
  const template = await prisma.casePaperTemplate.findUnique({
    where: { id: templateId },
  });

  if (!template) {
    throw new AppError(404, 'Template not found');
  }

  if (template.doctorId !== doctorId) {
    throw new AppError(403, 'Unauthorized to delete this template');
  }

  await prisma.casePaperTemplate.delete({
    where: { id: templateId },
  });

  // Audit log
  await prisma.auditLog.create({
    data: {
      doctorId,
      action: 'DELETE',
      entityType: 'TEMPLATE',
      entityId: templateId,
    },
  });

  logger.info(`Template deleted: ${templateId} by doctor: ${doctorId}`);
};

export const listTemplates = async (doctorId: string) => {
  const templates = await prisma.casePaperTemplate.findMany({
    where: { doctorId },
    orderBy: { createdAt: 'desc' },
  });

  return templates;
};
