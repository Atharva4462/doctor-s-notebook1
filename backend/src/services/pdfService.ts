import puppeteer, { Browser, Page } from 'puppeteer';
import { uploadPDFToS3 } from './storageService';

let browser: Browser | null = null;

const getBrowser = async (): Promise<Browser> => {
  if (browser) return browser;
  browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  return browser;
};

export const generateCasePaperPDF = async (
  htmlContent: string,
  fileName: string
): Promise<string> => {
  try {
    const browserInstance = await getBrowser();
    const page = await browserInstance.newPage();

    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
    const pdfBuffer = await page.pdf({
      format: 'A4',
      margin: { top: '20px', bottom: '20px', left: '20px', right: '20px' },
    });

    await page.close();

    const pdfUrl = await uploadPDFToS3(pdfBuffer as Buffer, fileName);
    return pdfUrl;
  } catch (error) {
    throw new Error(`PDF generation failed: ${(error as Error).message}`);
  }
};

export const closeBrowser = async (): Promise<void> => {
  if (browser) {
    await browser.close();
    browser = null;
  }
};

// HTML template generator for case paper
export const generateCasePaperHTML = (data: {
  patientName: string;
  patientAge: number;
  patientPhone: string;
  doctorName: string;
  visitDate: string;
  chiefComplaint: string;
  diagnosis: string;
  prescription: string;
  labTests: string;
  treatmentPlan: string;
  handwrittenImagesUrls?: string[];
}): string => {
  const imagesHTML = (data.handwrittenImagesUrls || [])
    .map((url) => `<img src="${url}" style="max-width: 100%; margin: 10px 0;" />`)
    .join('');

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body {
          font-family: Arial, sans-serif;
          margin: 20px;
          color: #333;
        }
        .header {
          border-bottom: 2px solid #333;
          padding-bottom: 10px;
          margin-bottom: 20px;
        }
        .section {
          margin-bottom: 20px;
        }
        .section-title {
          background-color: #f0f0f0;
          padding: 10px;
          font-weight: bold;
          margin-bottom: 10px;
        }
        .row {
          display: flex;
          margin-bottom: 10px;
        }
        .col {
          flex: 1;
          margin-right: 20px;
        }
        .label {
          font-weight: bold;
        }
        .images {
          margin-top: 10px;
          border-top: 1px solid #ddd;
          padding-top: 10px;
        }
        .footer {
          margin-top: 40px;
          border-top: 1px solid #ddd;
          padding-top: 20px;
          text-align: right;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Medical Case Paper</h1>
        <p><strong>Generated on:</strong> ${new Date().toLocaleDateString()}</p>
      </div>

      <div class="section">
        <div class="section-title">Patient Information</div>
        <div class="row">
          <div class="col">
            <span class="label">Name:</span> ${data.patientName}
          </div>
          <div class="col">
            <span class="label">Age:</span> ${data.patientAge}
          </div>
        </div>
        <div class="row">
          <div class="col">
            <span class="label">Phone:</span> ${data.patientPhone}
          </div>
        </div>
      </div>

      <div class="section">
        <div class="section-title">Visit Details</div>
        <div class="row">
          <div class="col">
            <span class="label">Doctor:</span> ${data.doctorName}
          </div>
          <div class="col">
            <span class="label">Visit Date:</span> ${new Date(data.visitDate).toLocaleDateString()}
          </div>
        </div>
      </div>

      <div class="section">
        <div class="section-title">Chief Complaint & Diagnosis</div>
        <div>
          <span class="label">Chief Complaint:</span><br>
          ${data.chiefComplaint}
        </div>
        <div style="margin-top: 10px;">
          <span class="label">Diagnosis:</span><br>
          ${data.diagnosis}
        </div>
      </div>

      <div class="section">
        <div class="section-title">Treatment Plan</div>
        <div>
          <span class="label">Prescription:</span><br>
          ${data.prescription}
        </div>
        <div style="margin-top: 10px;">
          <span class="label">Treatment Plan:</span><br>
          ${data.treatmentPlan}
        </div>
        <div style="margin-top: 10px;">
          <span class="label">Lab Tests:</span><br>
          ${data.labTests}
        </div>
      </div>

      ${imagesHTML ? `<div class="section"><div class="section-title">Handwritten Notes</div><div class="images">${imagesHTML}</div></div>` : ''}

      <div class="footer">
        <p>
          <strong>${data.doctorName}</strong><br>
          Signature: _______________________
        </p>
      </div>
    </body>
    </html>
  `;
};
