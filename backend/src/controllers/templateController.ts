import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import * as templateService from '../services/templateService';
import * as visitService from '../services/visitService';
import * as localStorageService from '../services/localStorageService';
import { PrismaClient } from '@prisma/client';
import { TemplateCreate, TemplateUpdate } from '../utils/validation';
import { AppError } from '../utils/errors';

export const createTemplate = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.doctorId) {
      return res.status(401).json({
        success: false,
        error: { message: 'Unauthorized' },
      });
    }

    const data: TemplateCreate = req.body;
    const template = await templateService.createTemplate(req.doctorId, data);

    res.status(201).json({
      success: true,
      data: template,
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({
        success: false,
        error: { message: error.message },
      });
    }
    res.status(500).json({
      success: false,
      error: { message: 'Internal server error' },
    });
  }
};

export const getTemplate = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.doctorId) {
      return res.status(401).json({
        success: false,
        error: { message: 'Unauthorized' },
      });
    }

    const { templateId } = req.params;
    const template = await templateService.getTemplateById(
      templateId,
      req.doctorId
    );

    res.status(200).json({
      success: true,
      data: template,
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({
        success: false,
        error: { message: error.message },
      });
    }
    res.status(500).json({
      success: false,
      error: { message: 'Internal server error' },
    });
  }
};

export const updateTemplate = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.doctorId) {
      return res.status(401).json({
        success: false,
        error: { message: 'Unauthorized' },
      });
    }

    const { templateId } = req.params;
    const data: TemplateUpdate = req.body;
    const template = await templateService.updateTemplate(
      templateId,
      req.doctorId,
      data
    );

    res.status(200).json({
      success: true,
      data: template,
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({
        success: false,
        error: { message: error.message },
      });
    }
    res.status(500).json({
      success: false,
      error: { message: 'Internal server error' },
    });
  }
};

export const deleteTemplate = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.doctorId) {
      return res.status(401).json({
        success: false,
        error: { message: 'Unauthorized' },
      });
    }

    const { templateId } = req.params;
    await templateService.deleteTemplate(templateId, req.doctorId);

    res.status(200).json({
      success: true,
      message: 'Template deleted successfully',
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({
        success: false,
        error: { message: error.message },
      });
    }
    res.status(500).json({
      success: false,
      error: { message: 'Internal server error' },
    });
  }
};

export const listTemplates = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.doctorId) {
      return res.status(401).json({
        success: false,
        error: { message: 'Unauthorized' },
      });
    }

    const templates = await templateService.listTemplates(req.doctorId);

    res.status(200).json({
      success: true,
      data: templates,
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({
        success: false,
        error: { message: error.message },
      });
    }
    res.status(500).json({
      success: false,
      error: { message: 'Internal server error' },
    });
  }
};

export const renderTemplate = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.doctorId) {
      return res.status(401).json({
        success: false,
        error: { message: 'Unauthorized' },
      });
    }

    const prisma = new PrismaClient();
    const { templateId } = req.params;
    const { visitId } = req.query;

    // Ensure template exists and belongs to doctor
    const template = await templateService.getTemplateById(
      templateId,
      req.doctorId
    );

    const data: Record<string, any> = {};

    if (visitId) {
      const visit = await visitService.getVisitById(String(visitId), req.doctorId);
      const visitAny: any = visit;
      const patient: any = visitAny.patient;
      data.patientName = patient?.name || '';
      if (patient?.birthDate) {
        const bd = new Date(patient.birthDate as any);
        const age = Math.floor((Date.now() - bd.getTime()) / (365.25 * 24 * 3600 * 1000));
        data.patientAge = age;
      }
      data.patientPhone = patient?.phone || '';
      data.visitDate = visit.visitDate ? new Date(visit.visitDate).toLocaleDateString() : '';
      data.chiefComplaint = visitAny.chiefComplaint || '';
      data.diagnosis = visitAny.diagnosis || '';
      data.prescription = visitAny.prescription || '';
      data.treatmentPlan = visitAny.treatmentPlan || '';
    }

    // Doctor name
    const doctor = await prisma.doctor.findUnique({ where: { id: req.doctorId } });
    if (doctor) {
      const d: any = doctor;
      data.doctorName = [d.firstName || d.name, d.lastName].filter(Boolean).join(' ');
    }

    // Render template (local storage only for now)
    const filledHtml = await localStorageService.getTemplateFilledHtml(
      template.templateFileUrl,
      data
    );

    res.status(200).send(filledHtml);
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({
        success: false,
        error: { message: error.message },
      });
    }
    res.status(500).json({
      success: false,
      error: { message: 'Internal server error' },
    });
  }
};
