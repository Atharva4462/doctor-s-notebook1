# Doctor's Notebook - Backend API

## Overview
Backend API for Doctor-Patient Record Management System built with Node.js, Express, TypeScript, PostgreSQL, and Prisma.

## Features

### Authentication
- Doctor registration and login
- JWT token-based authentication
- Password hashing with bcrypt

### Patient Management
- CRUD operations for patients
- Search and pagination support
- Secure access control

### Visit Management
- Create, update, and delete visits
- Retrieve visits by patient
- Track vital signs and diagnoses

### Case Paper Management
- Create and manage case papers
- Generate PDFs with patient data and handwritten notes
- Track case paper history per patient

### File Management
- Upload medical reports and documents
- Store handwritten images
- Secure file deletion

### PDF Generation
- Generate professional PDFs from case papers
- Include patient data, visit details, and handwritten notes
- AWS S3 storage integration

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Storage**: AWS S3 (or Supabase)
- **Authentication**: JWT
- **PDF Generation**: Puppeteer
- **Validation**: Zod
- **Logging**: Pino

## Project Structure

```
src/
├── controllers/      # Request handlers
├── routes/          # API route definitions
├── middleware/      # Express middleware
├── services/        # Business logic
├── utils/           # Helper functions
├── config/          # Configuration files
└── index.ts         # Main server file
prisma/
├── schema.prisma    # Database schema
└── migrations/      # Database migrations
```

## Installation

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables (see `.env.example`):
```bash
cp .env.example .env
```

3. Set up database:
```bash
npm run prisma:migrate
```

4. Start development server:
```bash
npm run dev
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register doctor
- `POST /api/auth/login` - Login doctor
- `GET /api/auth/me` - Get current doctor info

### Patients
- `POST /api/patients` - Create patient
- `GET /api/patients` - List patients (with search and pagination)
- `GET /api/patients/:patientId` - Get patient details
- `PUT /api/patients/:patientId` - Update patient
- `DELETE /api/patients/:patientId` - Delete patient

### Visits
- `POST /api/visits` - Create visit
- `GET /api/visits/:visitId` - Get visit details
- `PUT /api/visits/:visitId` - Update visit
- `DELETE /api/visits/:visitId` - Delete visit
- `GET /api/visits/patient/:patientId` - Get patient visits

### Case Papers
- `POST /api/case-papers` - Create case paper
- `GET /api/case-papers/:casePaperId` - Get case paper
- `PUT /api/case-papers/:casePaperId` - Update case paper
- `DELETE /api/case-papers/:casePaperId` - Delete case paper
- `GET /api/case-papers/visit/:visitId` - Get case paper by visit
- `GET /api/case-papers/patient/:patientId/history` - Get case paper history
- `POST /api/case-papers/:casePaperId/generate-pdf` - Generate PDF

### Templates
- `POST /api/templates` - Create template
- `GET /api/templates` - List templates
- `GET /api/templates/:templateId` - Get template
- `PUT /api/templates/:templateId` - Update template
- `DELETE /api/templates/:templateId` - Delete template

### Files
- `POST /api/files/patient/:patientId` - Upload patient file
- `GET /api/files/patient/:patientId` - Get patient files
- `DELETE /api/files/:fileId` - Delete file
- `POST /api/files/handwriting/upload` - Upload handwriting image

## Security Features

- **JWT Authentication**: Token-based API access control
- **Rate Limiting**: Prevents brute-force attacks
- **Input Validation**: Zod schema validation
- **CORS**: Cross-origin request handling
- **Helmet**: HTTP headers security
- **Password Hashing**: Bcrypt with salt rounds
- **Role-Based Access**: Doctor can only access their own data

## Audit Logging

All sensitive operations are logged:
- Patient creation, updates, and deletion
- Case paper modifications
- Template changes
- File operations

## Error Handling

Centralized error handling with consistent response format:
```json
{
  "success": false,
  "error": {
    "message": "Error description"
  }
}
```

## Environment Variables

See `.env.example` for complete list:
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Secret key for JWT signing
- `JWT_EXPIRY` - Token expiration time
- `AWS_REGION` - AWS region
- `AWS_ACCESS_KEY_ID` - AWS credentials
- `AWS_SECRET_ACCESS_KEY` - AWS credentials
- `AWS_S3_BUCKET` - S3 bucket name
- `PORT` - Server port (default: 5000)
- `NODE_ENV` - Environment (development/production)

## Development

Build TypeScript:
```bash
npm run build
```

Start production server:
```bash
npm run start
```

Generate Prisma client:
```bash
npm run prisma:generate
```

Open Prisma Studio:
```bash
npm run prisma:studio
```

## Database Migrations

Create new migration:
```bash
npx prisma migrate dev --name migration_name
```

## License

MIT
