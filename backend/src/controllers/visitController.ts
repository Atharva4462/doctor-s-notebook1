import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import * as visitService from '../services/visitService';
import { VisitCreate, VisitUpdate } from '../utils/validation';
import { AppError } from '../utils/errors';

export const createVisit = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.doctorId) {
      return res.status(401).json({
        success: false,
        error: { message: 'Unauthorized' },
      });
    }

    const data: VisitCreate = req.body;
    const visit = await visitService.createVisit(req.doctorId, data);

    res.status(201).json({
      success: true,
      data: visit,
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

export const getVisit = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.doctorId) {
      return res.status(401).json({
        success: false,
        error: { message: 'Unauthorized' },
      });
    }

    const { visitId } = req.params;
    const visit = await visitService.getVisitById(visitId, req.doctorId);

    res.status(200).json({
      success: true,
      data: visit,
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

export const updateVisit = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.doctorId) {
      return res.status(401).json({
        success: false,
        error: { message: 'Unauthorized' },
      });
    }

    const { visitId } = req.params;
    const data: VisitUpdate = req.body;
    const visit = await visitService.updateVisit(visitId, req.doctorId, data);

    res.status(200).json({
      success: true,
      data: visit,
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

export const deleteVisit = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.doctorId) {
      return res.status(401).json({
        success: false,
        error: { message: 'Unauthorized' },
      });
    }

    const { visitId } = req.params;
    await visitService.deleteVisit(visitId, req.doctorId);

    res.status(200).json({
      success: true,
      message: 'Visit deleted successfully',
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

export const listVisitsByPatient = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.doctorId) {
      return res.status(401).json({
        success: false,
        error: { message: 'Unauthorized' },
      });
    }

    const { patientId } = req.params;
    const { page = '1', limit = '10' } = req.query;

    const result = await visitService.getVisitsByPatient(
      patientId,
      req.doctorId,
      parseInt(page as string),
      parseInt(limit as string)
    );

    res.status(200).json({
      success: true,
      data: result,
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
