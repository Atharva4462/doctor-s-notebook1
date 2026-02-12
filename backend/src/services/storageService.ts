import AWS from 'aws-sdk';
import { v4 as uuidv4 } from 'uuid';
import dotenv from 'dotenv';
dotenv.config();

import { supabase, supabaseAdmin } from './supabaseClient';

const S3_BUCKET = process.env.AWS_S3_BUCKET || 'doctors-notebook-bucket';
const SUPABASE_BUCKET = process.env.SUPABASE_BUCKET || 'case-papers';

const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION,
});

export const uploadFileToS3 = async (
  file: Buffer,
  fileName: string,
  mimeType: string
): Promise<string> => {
  // If Supabase is configured, use Supabase storage instead of S3
  const useSupabase = !!(process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY);
  if (useSupabase) {
    const client = supabaseAdmin || supabase;
    const key = `${Date.now()}-${uuidv4()}-${fileName}`;
    const { error } = await client.storage.from(SUPABASE_BUCKET).upload(key, file, {
      contentType: mimeType,
      upsert: false,
    });

    if (error) throw error;

    const { data } = client.storage.from(SUPABASE_BUCKET).getPublicUrl(key);
    return data.publicUrl;
  }

  const key = `${Date.now()}-${uuidv4()}-${fileName}`;

  const params = {
    Bucket: S3_BUCKET,
    Key: key,
    Body: file,
    ContentType: mimeType,
    ACL: 'public-read' as const,
  };

  const result = await s3.upload(params).promise();
  return result.Location;
};

export const deleteFileFromS3 = async (fileUrl: string): Promise<void> => {
  const useSupabase = !!(process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY);
  if (useSupabase) {
    const client = supabaseAdmin || supabase;
    try {
      const url = new URL(fileUrl);
      const parts = url.pathname.split('/').filter(Boolean);
      // Public URL format: /storage/v1/object/public/<bucket>/<path>
      const idx = parts.indexOf('public');
      const key = parts.slice(idx + 2).join('/');
      if (key) {
        await client.storage.from(SUPABASE_BUCKET).remove([key]);
      }
    } catch (err) {
      // ignore
    }
    return;
  }

  const key = fileUrl.split('/').pop();
  if (!key) return;

  const params = {
    Bucket: S3_BUCKET,
    Key: key,
  };

  await s3.deleteObject(params).promise();
};

export const uploadPDFToS3 = async (
  pdfBuffer: Buffer,
  fileName: string
): Promise<string> => {
  return uploadFileToS3(pdfBuffer, fileName, 'application/pdf');
};
