import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import * as fileService from '../services/fileService';
import { AppError } from '../utils/errors';

export const uploadPatientFile = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.doctorId) {
      return res.status(401).json({
        success: false,
        error: { message: 'Unauthorized' },
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: { message: 'No file provided' },
      });
    }

    const { patientId } = req.params;
    const patientFile = await fileService.uploadPatientFile(
      patientId,
      req.doctorId,
      req.file
    );

    res.status(201).json({
      success: true,
      data: patientFile,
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

export const getPatientFiles = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.doctorId) {
      return res.status(401).json({
        success: false,
        error: { message: 'Unauthorized' },
      });
    }

    const { patientId } = req.params;
    const files = await fileService.getPatientFiles(patientId, req.doctorId);

    res.status(200).json({
      success: true,
      data: files,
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

export const deletePatientFile = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.doctorId) {
      return res.status(401).json({
        success: false,
        error: { message: 'Unauthorized' },
      });
    }

    const { fileId } = req.params;
    await fileService.deletePatientFile(fileId, req.doctorId);

    res.status(200).json({
      success: true,
      message: 'File deleted successfully',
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

export const uploadHandwritingImage = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.doctorId) {
      return res.status(401).json({
        success: false,
        error: { message: 'Unauthorized' },
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: { message: 'No file provided' },
      });
    }

    const fileUrl = await fileService.uploadHandwritingImage(req.file);

    res.status(201).json({
      success: true,
      data: { fileUrl },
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
