# Storage & Case Paper Template Guide

## Table of Contents
1. [Permanent Storage Solutions](#permanent-storage-solutions)
2. [Uploading Case Paper Templates](#uploading-case-paper-templates)
3. [Implementation Guide](#implementation-guide)

---

## Permanent Storage Solutions

### 1. AWS S3 (Recommended for Production)

**Advantages:**
- Highly scalable and reliable
- Cost-effective for large-scale storage
- Built-in versioning and lifecycle policies
- Global content delivery with CloudFront
- Strong security and compliance

**Setup:**

a) **Create AWS S3 Bucket:**
```bash
# Using AWS CLI
aws s3 mb s3://doctors-notebook-bucket --region us-east-1
```

b) **Configure Bucket Policy:**
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicRead",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::doctors-notebook-bucket/*"
    },
    {
      "Sid": "AllowUpload",
      "Effect": "Allow",
      "Principal": {
        "AWS": "arn:aws:iam::YOUR-AWS-ID:user/doctors-notebook"
      },
      "Action": [
        "s3:PutObject",
        "s3:DeleteObject"
      ],
      "Resource": "arn:aws:s3:::doctors-notebook-bucket/*"
    }
  ]
}
```

c) **Enable Versioning:**
```bash
aws s3api put-bucket-versioning \
  --bucket doctors-notebook-bucket \
  --versioning-configuration Status=Enabled
```

d) **Set Lifecycle Rules (Archive old files after 30 days):**
```bash
aws s3api put-bucket-lifecycle-configuration \
  --bucket doctors-notebook-bucket \
  --lifecycle-configuration file://lifecycle.json
```

**Environment Configuration:**
```env
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_S3_BUCKET=doctors-notebook-bucket
```

**Estimated Costs (2024):**
- Storage: ~$0.023 per GB/month
- Upload: $0 (free tier: 20GB/month)
- Download: ~$0.09 per GB
- For 100GB PDFs: ~$2.30/month storage + download costs

---

### 2. Supabase Storage (Alternative - Easier Setup)

**Advantages:**
- Built on top of AWS S3
- Easier authentication with PostgreSQL
- Better integration with Postgres database
- No AWS account needed
- Good for smaller deployments

**Setup:**

a) **Create Supabase Project:**
- Go to https://supabase.com
- Create new project
- Get your URL and anon key

b) **Create Storage Bucket:**
```sql
-- In Supabase SQL Editor
INSERT INTO storage.buckets (id, name) VALUES ('case-papers', 'case-papers');
```

c) **Set Bucket Policies:**
```sql
CREATE POLICY "Public Read" ON storage.objects
  FOR SELECT
  USING (bucket_id = 'case-papers');

CREATE POLICY "Authenticated Upload" ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'case-papers'
    AND auth.role() = 'authenticated'
  );
```

**Environment Configuration:**
```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_BUCKET=case-papers
```

**Pricing:**
- Free tier: 1GB storage
- Pro: $25/month + $5 per GB
- For 100GB: ~$525/month

---

### 3. Google Cloud Storage

**Advantages:**
- Excellent for scalability
- Good integration with other Google services
- Competitive pricing

**Setup:**

```bash
# Create bucket
gsutil mb -c STANDARD -l us-central1 gs://doctors-notebook-bucket

# Set permissions
gsutil iam ch serviceAccount:your-sa@project.iam.gserviceaccount.com:objectAdmin gs://doctors-notebook-bucket
```

---

### 4. Azure Blob Storage

**Advantages:**
- Enterprise-grade security
- Good for Windows/.NET environments

**Setup:**

```powershell
# Create container
az storage container create --name case-papers --account-name yourstorageaccount

# Set permissions
az storage container set-permission --name case-papers --public-access blob --account-name yourstorageaccount
```

---

## Uploading Case Paper Templates

### What is a Template?

A template is an HTML/PDF document that serves as a blueprint for case papers. It contains:
- Placeholder sections for patient data
- Formatting and styling
- Required fields for medical information

### Two Approaches to Templates

#### Approach 1: Upload HTML Template Files

**Best For:** Doctors who want to use custom-designed forms

**Steps:**

1. **Create HTML Template:**
```html
<!-- template.html -->
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; }
    .patient-name { font-weight: bold; }
    .diagnosis { border: 1px solid black; padding: 10px; }
  </style>
</head>
<body>
  <h1>Medical Case Paper</h1>
  <div class="patient-info">
    <p><strong>Patient Name:</strong> {PATIENT_NAME}</p>
    <p><strong>Age:</strong> {PATIENT_AGE}</p>
    <p><strong>Date:</strong> {VISIT_DATE}</p>
  </div>
  <div class="diagnosis">
    <h2>Chief Complaint:</h2>
    <p>{CHIEF_COMPLAINT}</p>
    <h2>Diagnosis:</h2>
    <p>{DIAGNOSIS}</p>
  </div>
</body>
</html>
```

2. **Upload Template via API:**

```bash
# First, upload the HTML file to S3
curl -X POST http://localhost:5000/api/templates \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "templateName": "Standard Case Paper",
    "templateFileUrl": "https://s3.amazonaws.com/doctors-notebook-bucket/template-123.html"
  }'
```

3. **Response:**
```json
{
  "success": true,
  "data": {
    "id": "template-123",
    "doctorId": "doctor-456",
    "templateName": "Standard Case Paper",
    "templateFileUrl": "https://s3.amazonaws.com/doctors-notebook-bucket/template-123.html",
    "createdAt": "2024-02-06T10:00:00Z"
  }
}
```

#### Approach 2: Use Default System Template

**Best For:** Quick start, standardized workflows

**Default Template Features:**
- Pre-designed professional layout
- All required fields included
- Automatic patient data population
- Built-in signature section

**Using Default Template:**
```bash
# No upload needed - use system template ID
curl -X POST http://localhost:5000/api/case-papers \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "visitId": "visit-789",
    "templateId": "default-template",
    "prescription": "Aspirin 500mg twice daily",
    "labTests": "Blood test, X-ray",
    "treatmentPlan": "Rest and medication"
  }'
```

---

## Implementation Guide

### Complete Workflow: Upload Template → Create Case Paper → Generate PDF

#### Step 1: Upload Template (Doctor's Initial Setup)

```bash
# 1. Upload HTML template to S3
# (Can use AWS CLI or your app's file upload feature)

# 2. Create template record
curl -X POST http://localhost:5000/api/templates \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "templateName": "Cardiology Case Paper",
    "templateFileUrl": "https://s3.amazonaws.com/doctors-notebook-bucket/cardio-template.html"
  }'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "tmpl-abc123",
    "doctorId": "doc-xyz789",
    "templateName": "Cardiology Case Paper",
    "templateFileUrl": "https://s3.amazonaws.com/doctors-notebook-bucket/cardio-template.html",
    "createdAt": "2024-02-06T10:30:00Z"
  }
}
```

#### Step 2: Create Visit

```bash
curl -X POST http://localhost:5000/api/visits \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "patientId": "pat-123",
    "visitDate": "2024-02-06T14:00:00Z",
    "chiefComplaint": "Chest pain",
    "symptoms": "Mild chest discomfort, shortness of breath",
    "diagnosis": "Stable angina",
    "vitalsJson": {
      "bloodPressure": "140/90",
      "heartRate": 85,
      "temperature": 98.6
    }
  }'
```

#### Step 3: Create Case Paper

```bash
curl -X POST http://localhost:5000/api/case-papers \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "visitId": "visit-456",
    "templateId": "tmpl-abc123",
    "prescription": "Aspirin 100mg daily, Atorvastatin 20mg",
    "labTests": "ECG, Troponin levels, Lipid panel",
    "treatmentPlan": "Cardiac monitoring, lifestyle modification",
    "nextVisitDate": "2024-02-20T14:00:00Z"
  }'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "cp-999",
    "visitId": "visit-456",
    "templateId": "tmpl-abc123",
    "prescription": "Aspirin 100mg daily, Atorvastatin 20mg",
    "labTests": "ECG, Troponin levels, Lipid panel",
    "treatmentPlan": "Cardiac monitoring, lifestyle modification",
    "nextVisitDate": "2024-02-20T14:00:00Z",
    "handwrittenImagesUrls": [],
    "pdfUrl": null,
    "createdAt": "2024-02-06T10:45:00Z"
  }
}
```

#### Step 4: Upload Handwritten Images (Optional)

```bash
# Upload handwritten notes/sketches
curl -X POST http://localhost:5000/api/files/handwriting/upload \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "image=@patient_sketch.jpg"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "fileUrl": "https://s3.amazonaws.com/doctors-notebook-bucket/handwriting-123.jpg"
  }
}
```

Then update case paper with image URL:
```bash
curl -X PUT http://localhost:5000/api/case-papers/cp-999 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "handwrittenImagesUrls": [
      "https://s3.amazonaws.com/doctors-notebook-bucket/handwriting-123.jpg"
    ]
  }'
```

#### Step 5: Generate PDF

```bash
curl -X POST http://localhost:5000/api/case-papers/cp-999/generate-pdf \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Response:**
```json
{
  "success": true,
  "message": "PDF generated successfully",
  "data": {
    "id": "cp-999",
    "visitId": "visit-456",
    "templateId": "tmpl-abc123",
    "pdfUrl": "https://s3.amazonaws.com/doctors-notebook-bucket/case-paper-cp-999-1707206700000.pdf",
    "createdAt": "2024-02-06T10:45:00Z"
  }
}
```

---

## Best Practices

### For Storage

1. **Use S3 with CloudFront CDN** for faster global delivery
2. **Enable versioning** for audit trail and recovery
3. **Set lifecycle policies** to archive old PDFs to Glacier after 30 days
4. **Use encryption** for sensitive medical data
5. **Regular backups** - S3 handles this automatically
6. **Monitor costs** - Use AWS Cost Explorer

### For Templates

1. **Create standard templates** for common procedures
2. **Version templates** when updating (e.g., v1, v2)
3. **Test templates** before doctor deployment
4. **Document placeholders** clearly for doctors
5. **Use CSS for consistent styling** across PDFs

### For PDFs

1. **Store PDF URLs** in database for easy retrieval
2. **Generate PDFs on-demand** for latest data
3. **Implement signed URLs** for temporary access
4. **Archive old PDFs** to save costs
5. **Add watermarks** to prevent unauthorized sharing

---

## Cost Comparison Table

| Service | Storage | Upload | Download | Monthly (100GB) |
|---------|---------|--------|----------|-----------------|
| AWS S3 | $0.023/GB | Free (20GB) | $0.09/GB | ~$11 |
| Supabase | $0/GB (1GB) | Included | Included | $25+ |
| Google Cloud | $0.020/GB | Free | $0.12/GB | ~$12 |
| Azure Blob | $0.018/GB | Free | $0.087/GB | ~$11 |

---

## Troubleshooting

### PDF Generation Issues

```bash
# Check Puppeteer installation
npm list puppeteer

# If missing, reinstall
npm install puppeteer --save
```

### S3 Upload Fails

```bash
# Verify credentials
aws sts get-caller-identity

# Check bucket permissions
aws s3api get-bucket-acl --bucket doctors-notebook-bucket
```

### Template Not Found

```bash
# List templates for doctor
curl http://localhost:5000/api/templates \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## Security Considerations

1. **Private Bucket**: Keep S3 bucket private, use signed URLs for downloads
2. **Encryption**: Enable server-side encryption (SSE-S3)
3. **Access Control**: Use IAM policies to limit doctor access to own files
4. **Audit Logs**: Enable S3 access logging
5. **Data Retention**: Implement retention policies for HIPAA compliance
6. **HTTPS Only**: Always use HTTPS for file transfers

---

## Recommended Architecture

```
┌─────────────┐
│   Frontend  │
│  (React)    │
└──────┬──────┘
       │
       │ API Requests
       ▼
┌─────────────┐
│   Backend   │
│  (Express)  │
└──────┬──────┘
       │
       ├─ Patient Data
       │  └─► PostgreSQL
       │
       └─ Files & PDFs
          └─► AWS S3
              ├─ Case Papers
              ├─ Templates
              ├─ Handwritten Images
              └─ Medical Reports
```

This architecture provides:
- Scalability
- Security
- Cost-effectiveness
- Easy backups and recovery
- HIPAA compliance potential
