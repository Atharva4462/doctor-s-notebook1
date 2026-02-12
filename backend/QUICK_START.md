# Quick Start Guide - Doctor's Notebook Backend

## Prerequisites

- Node.js v16+
- PostgreSQL v12+
- npm or yarn
- AWS Account (for S3) or Supabase Account

## Installation & Setup

### 1. Clone & Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment Variables

Create `.env` file from template:

```bash
cp .env.example .env
```

Edit `.env` with your credentials:

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/doctors_notebook

# JWT
JWT_SECRET=your_super_secret_key_min_32_characters
JWT_EXPIRY=7d

# AWS S3
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_S3_BUCKET=doctors-notebook-bucket

# Server
PORT=5000
NODE_ENV=development
```

### 3. Set Up Database

```bash
# Run migrations
npm run prisma:migrate

# (Optional) Open Prisma Studio to view data
npm run prisma:studio
```

### 4. Start Development Server

```bash
npm run dev
```

Server will start on `http://localhost:5000`

---

## API Usage Examples

### Authentication

#### Register Doctor
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Dr. John Doe",
    "email": "john@example.com",
    "password": "SecurePass123",
    "specialization": "Cardiology"
  }'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "clh1234567890abcdef",
    "name": "Dr. John Doe",
    "email": "john@example.com",
    "specialization": "Cardiology",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Login Doctor
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123"
  }'
```

---

### Patient Management

All patient endpoints require JWT token in header:
```
Authorization: Bearer YOUR_JWT_TOKEN
```

#### Create Patient
```bash
curl -X POST http://localhost:5000/api/patients \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Smith",
    "age": 45,
    "gender": "male",
    "phone": "9876543210",
    "address": "123 Main St, City, State 12345",
    "bloodGroup": "O+",
    "emergencyContact": "9876543211",
    "allergies": "Penicillin",
    "medicalHistory": "Hypertension, Diabetes Type 2",
    "medications": "Metformin 500mg, Lisinopril 10mg"
  }'
```

#### List Patients (with pagination and search)
```bash
# Basic listing
curl http://localhost:5000/api/patients \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# With search and pagination
curl "http://localhost:5000/api/patients?search=John&page=1&limit=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Get Single Patient
```bash
curl http://localhost:5000/api/patients/patient-id \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Update Patient
```bash
curl -X PUT http://localhost:5000/api/patients/patient-id \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "medications": "Metformin 500mg, Lisinopril 10mg, Atorvastatin 20mg"
  }'
```

#### Delete Patient
```bash
curl -X DELETE http://localhost:5000/api/patients/patient-id \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

### Visit Management

#### Create Visit
```bash
curl -X POST http://localhost:5000/api/visits \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "patientId": "patient-id",
    "visitDate": "2024-02-06T14:00:00Z",
    "chiefComplaint": "Persistent headache",
    "symptoms": "Migraine, sensitivity to light, nausea",
    "diagnosis": "Migraine without aura",
    "vitalsJson": {
      "bloodPressure": "120/80",
      "heartRate": 72,
      "temperature": 98.6,
      "respiratoryRate": 16
    },
    "followUpDate": "2024-02-13T14:00:00Z",
    "doctorNotes": "Prescribed Sumatriptan, advised rest in dark room"
  }'
```

#### Get Visits for Patient
```bash
curl "http://localhost:5000/api/visits/patient/patient-id?page=1&limit=5" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Update Visit
```bash
curl -X PUT http://localhost:5000/api/visits/visit-id \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "diagnosis": "Migraine with aura",
    "doctorNotes": "Updated diagnosis after follow-up tests"
  }'
```

---

### Case Paper Templates

#### Create Template
```bash
curl -X POST http://localhost:5000/api/templates \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "templateName": "Standard Case Paper v1",
    "templateFileUrl": "https://s3.amazonaws.com/bucket/template.html"
  }'
```

#### List Templates
```bash
curl http://localhost:5000/api/templates \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Update Template
```bash
curl -X PUT http://localhost:5000/api/templates/template-id \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "templateName": "Standard Case Paper v2",
    "templateFileUrl": "https://s3.amazonaws.com/bucket/template-v2.html"
  }'
```

---

### Case Papers

#### Create Case Paper
```bash
curl -X POST http://localhost:5000/api/case-papers \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "visitId": "visit-id",
    "templateId": "template-id",
    "prescription": "Aspirin 500mg twice daily, Vitamin D supplement",
    "labTests": "Complete blood count, Liver function tests",
    "treatmentPlan": "Rest, hydration, pain management with prescribed medication",
    "nextVisitDate": "2024-02-13T14:00:00Z"
  }'
```

#### Get Case Paper by Visit
```bash
curl http://localhost:5000/api/case-papers/visit/visit-id \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Get Case Paper History for Patient
```bash
curl http://localhost:5000/api/case-papers/patient/patient-id/history \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Generate PDF
```bash
curl -X POST http://localhost:5000/api/case-papers/case-paper-id/generate-pdf \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Response:**
```json
{
  "success": true,
  "message": "PDF generated successfully",
  "data": {
    "id": "case-paper-id",
    "pdfUrl": "https://s3.amazonaws.com/bucket/case-paper-xxx.pdf",
    "createdAt": "2024-02-06T14:30:00Z"
  }
}
```

#### Update Case Paper
```bash
curl -X PUT http://localhost:5000/api/case-papers/case-paper-id \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "prescription": "Aspirin 500mg three times daily",
    "handwrittenImagesUrls": [
      "https://s3.amazonaws.com/bucket/note-1.jpg",
      "https://s3.amazonaws.com/bucket/note-2.jpg"
    ]
  }'
```

---

### File Management

#### Upload Handwriting Image
```bash
curl -X POST http://localhost:5000/api/files/handwriting/upload \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "image=@/path/to/handwritten_note.jpg"
```

#### Upload Patient File
```bash
curl -X POST http://localhost:5000/api/files/patient/patient-id \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "file=@/path/to/medical_report.pdf"
```

#### Get Patient Files
```bash
curl http://localhost:5000/api/files/patient/patient-id \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Delete File
```bash
curl -X DELETE http://localhost:5000/api/files/file-id \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## Frontend Integration Examples

### Using Fetch API

```javascript
const API_BASE_URL = 'http://localhost:5000/api';
let authToken = null;

// Register
async function registerDoctor(data) {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  const result = await response.json();
  if (result.success) {
    authToken = result.data.token;
    localStorage.setItem('token', authToken);
  }
  return result;
}

// Login
async function loginDoctor(email, password) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const result = await response.json();
  if (result.success) {
    authToken = result.data.token;
    localStorage.setItem('token', authToken);
  }
  return result;
}

// Get patients with auth
async function getPatients(search = '', page = 1) {
  const params = new URLSearchParams();
  if (search) params.append('search', search);
  params.append('page', page);
  params.append('limit', 10);

  const response = await fetch(`${API_BASE_URL}/patients?${params}`, {
    headers: { 'Authorization': `Bearer ${authToken}` }
  });
  return response.json();
}

// Create patient
async function createPatient(patientData) {
  const response = await fetch(`${API_BASE_URL}/patients`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${authToken}`
    },
    body: JSON.stringify(patientData)
  });
  return response.json();
}

// Generate PDF
async function generateCasePaperPDF(casePaperId) {
  const response = await fetch(
    `${API_BASE_URL}/case-papers/${casePaperId}/generate-pdf`,
    {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${authToken}` }
    }
  );
  const result = await response.json();
  if (result.success && result.data.pdfUrl) {
    // Download or display PDF
    window.open(result.data.pdfUrl, '_blank');
  }
  return result;
}
```

### Using Axios

```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api'
});

// Add interceptor for auth token
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Usage
async function getPatients() {
  try {
    const response = await api.get('/patients', {
      params: { page: 1, limit: 10 }
    });
    return response.data;
  } catch (error) {
    console.error('Error:', error.response.data);
  }
}
```

---

## Testing the API

### Using Postman

1. Import the API endpoints
2. Create environment variable `token` for JWT
3. In auth endpoint, set `token` from response
4. Use `{{token}}` in Authorization header for other requests

### Using REST Client (VS Code Extension)

Create `requests.http`:

```http
@baseUrl = http://localhost:5000/api
@token = 

### Register Doctor
POST {{baseUrl}}/auth/register
Content-Type: application/json

{
  "name": "Dr. Test",
  "email": "test@example.com",
  "password": "Password123",
  "specialization": "General Practice"
}

### Login
POST {{baseUrl}}/auth/login
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "Password123"
}

### List Patients
GET {{baseUrl}}/patients?page=1&limit=10
Authorization: Bearer {{token}}
```

---

## Deployment

### Build for Production

```bash
npm run build
```

### Start Production Server

```bash
npm start
```

### Using Docker

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY dist ./dist
COPY prisma ./prisma

EXPOSE 5000

CMD ["node", "dist/index.js"]
```

Build and run:
```bash
docker build -t doctors-notebook-backend .
docker run -p 5000:5000 --env-file .env doctors-notebook-backend
```

---

## Troubleshooting

### Database Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```
**Solution:** Ensure PostgreSQL is running
```bash
# macOS
brew services start postgresql

# Linux
sudo systemctl start postgresql

# Windows
net start postgresql-x64-15
```

### JWT Token Expired
```json
{
  "success": false,
  "error": { "message": "Invalid or expired token" }
}
```
**Solution:** Login again to get new token

### S3 Upload Fails
```
Error: NoCredentialsError
```
**Solution:** Check AWS credentials in `.env`

### PDF Generation Hangs
**Solution:** Check if Puppeteer is properly installed
```bash
npm install puppeteer --save
```

---

## Database Schema Overview

The application uses 7 main tables:

1. **doctors** - Doctor accounts and info
2. **patients** - Patient records (linked to doctor)
3. **visits** - Visit records (linked to patient)
4. **case_papers** - Case papers (linked to visit)
5. **case_paper_templates** - Templates (created by doctor)
6. **patient_files** - Medical reports and files
7. **audit_logs** - All sensitive operations

All sensitive operations are logged in `audit_logs`.

---

## Security Checklist

- ✅ Change `JWT_SECRET` to a strong random string
- ✅ Use HTTPS in production
- ✅ Enable CORS only for your frontend domain
- ✅ Use environment variables for all secrets
- ✅ Enable PostgreSQL password authentication
- ✅ Use S3 bucket policies to limit access
- ✅ Enable encryption for stored data
- ✅ Set up audit logging
- ✅ Implement rate limiting (already included)
- ✅ Use HTTPS for S3 file transfers

---

## Next Steps

1. Connect frontend to backend API endpoints
2. Set up user authentication in frontend
3. Implement file upload UI
4. Create template design interface
5. Build PDF viewer/download feature
6. Deploy to production environment
