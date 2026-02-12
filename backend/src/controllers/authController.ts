import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import * as authService from '../services/authService';
import { DoctorLogin, DoctorRegister } from '../utils/validation';
import { AppError } from '../utils/errors';

export const register = async (req: AuthRequest, res: Response) => {
  try {
    const data: DoctorRegister = req.body;
    const doctor = await authService.registerDoctor(data);
    res.status(201).json({
      success: true,
      data: doctor,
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

export const login = async (req: AuthRequest, res: Response) => {
  try {
    const data: DoctorLogin = req.body;
    const doctor = await authService.loginDoctor(data);
    res.status(200).json({
      success: true,
      data: doctor,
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

export const me = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.doctorId) {
      return res.status(401).json({
        success: false,
        error: { message: 'Unauthorized' },
      });
    }
    const doctor = await authService.getDoctorById(req.doctorId);
    res.status(200).json({
      success: true,
      data: {
        id: doctor.id,
        name: doctor.name,
        email: doctor.email,
        specialization: doctor.specialization,
      },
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
