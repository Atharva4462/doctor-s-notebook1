import fs from 'fs-extra';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';
const STORAGE_TYPE = process.env.STORAGE_TYPE || 'local'; // 'local' or 's3'

// Ensure upload directory exists
fs.ensureDirSync(UPLOAD_DIR);
fs.ensureDirSync(path.join(UPLOAD_DIR, 'case-papers'));
fs.ensureDirSync(path.join(UPLOAD_DIR, 'templates'));
fs.ensureDirSync(path.join(UPLOAD_DIR, 'handwriting'));

export const uploadFileLocally = async (
  file: Buffer,
  fileName: string,
  category: 'case-papers' | 'templates' | 'handwriting' = 'case-papers'
): Promise<string> => {
  const uniqueName = `${Date.now()}-${uuidv4()}-${fileName}`;
  const filePath = path.join(UPLOAD_DIR, category, uniqueName);

  await fs.writeFile(filePath, file);

  // Return relative path for storage in database
  return `/uploads/${category}/${uniqueName}`;
};

export const deleteFileLocally = async (filePath: string): Promise<void> => {
  const fullPath = path.join(process.cwd(), filePath);

  if (await fs.pathExists(fullPath)) {
    await fs.remove(fullPath);
  }
};

export const getFileLocalPath = (fileUrl: string): string => {
  if (fileUrl.startsWith('/uploads/')) {
    return path.join(process.cwd(), fileUrl);
  }
  return fileUrl;
};

export const readFileLocally = async (fileUrl: string): Promise<Buffer> => {
  const filePath = getFileLocalPath(fileUrl);
  return fs.readFile(filePath);
};

// Load template HTML (local only)
export const loadTemplateHtml = async (templateUrl: string): Promise<string> => {
  if (STORAGE_TYPE === 'local') {
    const buf = await readFileLocally(templateUrl);
    return buf.toString('utf-8');
  }

  // For S3 or remote URLs, caller should fetch template HTML via URL
  throw new Error('loadTemplateHtml: remote template loading not implemented; fetch template URL directly');
};

// Simple placeholder replacement function.
// Replaces placeholders like {PATIENT_NAME}, {DOCTOR_NAME}, {VISIT_DATE}, etc.
export const renderTemplateWithData = (
  templateHtml: string,
  data: Record<string, any>
): string => {
  let out = templateHtml;

  // Flatten keys to uppercase placeholders
  for (const [key, value] of Object.entries(data)) {
    const placeholder = new RegExp(`\\{${key.toUpperCase()}\\}`, 'g');

    if (Array.isArray(value)) {
      // Render arrays (e.g., handwritten images) as joined HTML
      const rendered = value
        .map((v) => {
          if (typeof v === 'string' && v.match(/\.(png|jpe?g|gif|svg)$/i)) {
            return `<img src=\"${v}\" style=\"max-width:100%;margin:8px 0;\"/>`;
          }
          return String(v);
        })
        .join('\n');
      out = out.replace(placeholder, rendered);
    } else {
      out = out.replace(placeholder, value !== undefined && value !== null ? String(value) : '');
    }
  }

  return out;
};

// Convenience: load a template by URL and inject case/visit/patient data into it
export const getTemplateFilledHtml = async (
  templateUrl: string,
  data: {
    patientName?: string;
    patientAge?: number | string;
    patientPhone?: string;
    doctorName?: string;
    visitDate?: string;
    chiefComplaint?: string;
    diagnosis?: string;
    prescription?: string;
    labTests?: string;
    treatmentPlan?: string;
    handwrittenImagesUrls?: string[];
    [key: string]: any;
  }
): Promise<string> => {
  // Load template HTML (local)
  const templateHtml = await loadTemplateHtml(templateUrl);

  // Prepare replacement map: keys in templates should be uppercase placeholders
  const replacements: Record<string, any> = {
    PATIENT_NAME: data.patientName || '',
    PATIENT_AGE: data.patientAge ?? '',
    PATIENT_PHONE: data.patientPhone || '',
    DOCTOR_NAME: data.doctorName || '',
    VISIT_DATE: data.visitDate || '',
    CHIEF_COMPLAINT: data.chiefComplaint || '',
    DIAGNOSIS: data.diagnosis || '',
    PRESCRIPTION: data.prescription || '',
    LAB_TESTS: data.labTests || '',
    TREATMENT_PLAN: data.treatmentPlan || '',
    HANDWRITTEN_IMAGES: data.handwrittenImagesUrls || [],
  };

  // Allow additional keys provided by caller
  for (const k of Object.keys(data)) {
    const up = k.toUpperCase();
    if (!Object.prototype.hasOwnProperty.call(replacements, up)) {
      replacements[up] = (data as any)[k];
    }
  }

  return renderTemplateWithData(templateHtml, replacements);
};

export const uploadFile = async (
  file: Buffer,
  fileName: string,
  mimeType: string,
  category: 'case-papers' | 'templates' | 'handwriting' = 'case-papers'
): Promise<string> => {
  if (STORAGE_TYPE === 'local') {
    return uploadFileLocally(file, fileName, category);
  } else {
    // Use AWS S3
    const { uploadFileToS3 } = await import('./storageService');
    return uploadFileToS3(file, fileName, mimeType);
  }
};

export const deleteFile = async (fileUrl: string): Promise<void> => {
  if (STORAGE_TYPE === 'local') {
    return deleteFileLocally(fileUrl);
  } else {
    // Use AWS S3
    const { deleteFileFromS3 } = await import('./storageService');
    return deleteFileFromS3(fileUrl);
  }
};

export const readFile = async (fileUrl: string): Promise<Buffer> => {
  if (STORAGE_TYPE === 'local') {
    return readFileLocally(fileUrl);
  } else {
    // For S3, download from URL (requires different handling)
    throw new Error('Reading from S3 requires direct HTTP request');
  }
};

export const getPublicFileUrl = (fileUrl: string): string => {
  if (STORAGE_TYPE === 'local' && fileUrl.startsWith('/uploads/')) {
    return `http://localhost:${process.env.PORT || 5000}${fileUrl}`;
  }
  return fileUrl;
};
