import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import * as patientService from '../services/patientService';
import { PatientCreate, PatientUpdate } from '../utils/validation';
import { AppError } from '../utils/errors';

export const createPatient = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.doctorId) {
      return res.status(401).json({
        success: false,
        error: { message: 'Unauthorized' },
      });
    }

    const data: PatientCreate = req.body;
    const patient = await patientService.createPatient(req.doctorId, data);

    res.status(201).json({
      success: true,
      data: patient,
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

export const getPatient = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.doctorId) {
      return res.status(401).json({
        success: false,
        error: { message: 'Unauthorized' },
      });
    }

    const { patientId } = req.params;
    const patient = await patientService.getPatientById(
      patientId,
      req.doctorId
    );

    res.status(200).json({
      success: true,
      data: patient,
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

export const updatePatient = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.doctorId) {
      return res.status(401).json({
        success: false,
        error: { message: 'Unauthorized' },
      });
    }

    const { patientId } = req.params;
    const data: PatientUpdate = req.body;
    const patient = await patientService.updatePatient(
      patientId,
      req.doctorId,
      data
    );

    res.status(200).json({
      success: true,
      data: patient,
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

export const deletePatient = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.doctorId) {
      return res.status(401).json({
        success: false,
        error: { message: 'Unauthorized' },
      });
    }

    const { patientId } = req.params;
    await patientService.deletePatient(patientId, req.doctorId);

    res.status(200).json({
      success: true,
      message: 'Patient deleted successfully',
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

export const listPatients = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.doctorId) {
      return res.status(401).json({
        success: false,
        error: { message: 'Unauthorized' },
      });
    }

    const { search, page = '1', limit = '10' } = req.query;
    const result = await patientService.getPatientList(
      req.doctorId,
      search as string | undefined,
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
