import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import * as casePaperService from '../services/casePaperService';
import { CasePaperCreate, CasePaperUpdate } from '../utils/validation';
import { AppError } from '../utils/errors';

export const createCasePaper = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.doctorId) {
      return res.status(401).json({
        success: false,
        error: { message: 'Unauthorized' },
      });
    }

    const data: CasePaperCreate = req.body;
    const casePaper = await casePaperService.createCasePaper(req.doctorId, data);

    res.status(201).json({
      success: true,
      data: casePaper,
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

export const getCasePaper = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.doctorId) {
      return res.status(401).json({
        success: false,
        error: { message: 'Unauthorized' },
      });
    }

    const { casePaperId } = req.params;
    const casePaper = await casePaperService.getCasePaperById(
      casePaperId,
      req.doctorId
    );

    res.status(200).json({
      success: true,
      data: casePaper,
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

export const updateCasePaper = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.doctorId) {
      return res.status(401).json({
        success: false,
        error: { message: 'Unauthorized' },
      });
    }

    const { casePaperId } = req.params;
    const data: CasePaperUpdate = req.body;
    const casePaper = await casePaperService.updateCasePaper(
      casePaperId,
      req.doctorId,
      data
    );

    res.status(200).json({
      success: true,
      data: casePaper,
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

export const deleteCasePaper = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.doctorId) {
      return res.status(401).json({
        success: false,
        error: { message: 'Unauthorized' },
      });
    }

    const { casePaperId } = req.params;
    await casePaperService.deleteCasePaper(casePaperId, req.doctorId);

    res.status(200).json({
      success: true,
      message: 'Case paper deleted successfully',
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

export const getCasePaperByVisit = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.doctorId) {
      return res.status(401).json({
        success: false,
        error: { message: 'Unauthorized' },
      });
    }

    const { visitId } = req.params;
    const casePaper = await casePaperService.getCasePaperByVisit(
      visitId,
      req.doctorId
    );

    res.status(200).json({
      success: true,
      data: casePaper,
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

export const getCasePaperHistory = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.doctorId) {
      return res.status(401).json({
        success: false,
        error: { message: 'Unauthorized' },
      });
    }

    const { patientId } = req.params;
    const casePapers = await casePaperService.getCasePaperHistory(
      patientId,
      req.doctorId
    );

    res.status(200).json({
      success: true,
      data: casePapers,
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

export const generatePDF = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.doctorId) {
      return res.status(401).json({
        success: false,
        error: { message: 'Unauthorized' },
      });
    }

    const { casePaperId } = req.params;
    const casePaper = await casePaperService.generatePDF(
      casePaperId,
      req.doctorId
    );

    res.status(200).json({
      success: true,
      message: 'PDF generated successfully',
      data: casePaper,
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
