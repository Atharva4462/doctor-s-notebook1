# Doctor's Notebook - System Architecture

## 🏗️ Overall Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND (React)                         │
│            Doctor Interface & Patient Management UI              │
└────────────────────────┬────────────────────────────────────────┘
                         │ HTTP/REST API
                         │ (JWT Authenticated)
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                      EXPRESS.JS BACKEND                          │
│                     (Node.js + TypeScript)                       │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                    API ROUTES (6)                        │   │
│  │  • /api/auth      • /api/patients   • /api/visits       │   │
│  │  • /api/templates • /api/case-papers • /api/files       │   │
│  └──────────────────────────────────────────────────────────┘   │
│                         ▼                                        │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                  MIDDLEWARE LAYER                        │   │
│  │  • JWT Auth      • Input Validation                      │   │
│  │  • Rate Limiting • Error Handling                        │   │
│  └──────────────────────────────────────────────────────────┘   │
│                         ▼                                        │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │              CONTROLLERS (6) & SERVICES (8)             │   │
│  │                   Business Logic                         │   │
│  │                                                          │   │
│  │  • AuthService        • PatientService                  │   │
│  │  • VisitService       • TemplateService                 │   │
│  │  • CasePaperService   • FileService                     │   │
│  │  • StorageService     • PDFService                      │   │
│  └──────────────────────────────────────────────────────────┘   │
│                         ▼                                        │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │              UTILITIES & CONFIGURATION                  │   │
│  │  • JWT Generation  • Password Hashing                   │   │
│  │  • Validation      • Logging                            │   │
│  └──────────────────────────────────────────────────────────┘   │
└──┬──────────────────────────────────────────┬──────────────────┬─┘
   │                                          │                  │
   ▼                                          ▼                  ▼
┌─────────────────────────┐   ┌──────────────────────────┐   ┌──────────┐
│   PostgreSQL Database   │   │   AWS S3 Cloud Storage   │   │  Logging │
│    (Prisma ORM)         │   │  (Files & PDFs)          │   │  (Pino)  │
│                         │   │                          │   │          │
│  • Doctors              │   │  • Case Papers           │   │ Activity │
│  • Patients             │   │  • Templates             │   │  Logs    │
│  • Visits               │   │  • Medical Reports       │   │          │
│  • Case Papers          │   │  • Handwritten Images    │   │ Audit    │
│  • Templates            │   │  • Generated PDFs        │   │ Trails   │
│  • Files                │   │                          │   │          │
│  • Audit Logs           │   │  (Versioning, Encryption)│   └──────────┘
│                         │   │  (Lifecycle Management)  │
└─────────────────────────┘   └──────────────────────────┘
```

---

## 📊 Data Flow Diagram

### Case Paper Generation Flow

```
Doctor Initiates Case Paper Creation
        ▼
┌─────────────────────────────┐
│  1. Create Case Paper       │
│     (POST /case-papers)     │
│  - Link to Visit            │
│  - Select Template          │
│  - Add Prescription         │
│  - Add Lab Tests            │
└────────────┬────────────────┘
             ▼
┌─────────────────────────────┐
│  2. Validate Authorization  │
│     - Check Doctor Token    │
│     - Verify Patient Access │
│     - Confirm Template Owns │
└────────────┬────────────────┘
             ▼
┌─────────────────────────────┐
│  3. Store in Database       │
│     - Save Case Paper       │
│     - Save to Audit Log     │
│     (Prisma → PostgreSQL)   │
└────────────┬────────────────┘
             ▼
┌─────────────────────────────┐
│  4. Upload Images (Optional)│
│     - Doctor uploads        │
│       handwritten notes     │
│     - Upload to S3          │
│     - Get image URLs        │
└────────────┬────────────────┘
             ▼
┌─────────────────────────────┐
│  5. Generate PDF Request    │
│     (POST /generate-pdf)    │
└────────────┬────────────────┘
             ▼
┌─────────────────────────────┐
│  6. PDF Generation          │
│     - Fetch all data        │
│     - Build HTML content    │
│     - Use Puppeteer         │
└────────────┬────────────────┘
             ▼
┌─────────────────────────────┐
│  7. Upload to S3            │
│     - Store PDF file        │
│     - Get download URL      │
│     - Save URL to DB        │
└────────────┬────────────────┘
             ▼
Doctor Receives PDF URL
& Download Link
```

---

## 🔐 Authentication & Authorization Flow

```
┌─────────────────────────────────┐
│   1. Doctor Registration        │
│   POST /api/auth/register       │
│   {name, email, password, spec} │
└────────────┬────────────────────┘
             ▼
┌─────────────────────────────────┐
│  2. Validate Email & Password   │
│     - Check email unique        │
│     - Validate format           │
│     - Check password strength   │
└────────────┬────────────────────┘
             ▼
┌─────────────────────────────────┐
│  3. Hash Password (Bcrypt)      │
│     - 10 salt rounds            │
│     - Never store plaintext     │
└────────────┬────────────────────┘
             ▼
┌─────────────────────────────────┐
│  4. Create Doctor Record        │
│     - Save to PostgreSQL        │
│     - Generate unique ID        │
└────────────┬────────────────────┘
             ▼
┌─────────────────────────────────┐
│  5. Generate JWT Token          │
│     - Sign with JWT_SECRET      │
│     - 7-day expiry              │
│     - Contains doctorId         │
└────────────┬────────────────────┘
             ▼
Doctor Receives Token
(Send with Authorization: Bearer)

┌─────────────────────────────────┐
│   Protected API Request Flow     │
│   GET /api/patients             │
│   Header: Authorization: Bearer  │
└────────────┬────────────────────┘
             ▼
┌─────────────────────────────────┐
│  1. Extract Token from Header   │
│     Remove "Bearer " prefix     │
└────────────┬────────────────────┘
             ▼
┌─────────────────────────────────┐
│  2. Verify JWT Signature        │
│     - Validate with JWT_SECRET  │
│     - Check expiration          │
└────────────┬────────────────────┘
             ▼
┌─────────────────────────────────┐
│  3. Extract Doctor ID           │
│     - Decode payload            │
│     - Get doctorId              │
└────────────┬────────────────────┘
             ▼
┌─────────────────────────────────┐
│  4. Attach to Request Context   │
│     - req.doctorId available    │
│     - Service layer uses it     │
└────────────┬────────────────────┘
             ▼
┌─────────────────────────────────┐
│  5. Check Resource Ownership    │
│     - Verify doctor owns data   │
│     - Return 403 if not owner   │
└────────────┬────────────────────┘
             ▼
Request Proceeds
or Returns 401/403
```

---

## 📁 Request/Response Cycle

### Successful Request Example

```
Frontend Request:
┌────────────────────────────────────────┐
│ POST /api/patients                     │
│ Authorization: Bearer token123...      │
│ Content-Type: application/json         │
│                                        │
│ {                                      │
│   "name": "John Patient",              │
│   "age": 45,                           │
│   "gender": "male",                    │
│   ...                                  │
│ }                                      │
└────────────┬─────────────────────────-─┘
             ▼
Route Handler (POST /api/patients)
             ▼
Middleware Chain:
┌────────────────────────────────────────┐
│ 1. JSON Parser (express.json)          │
│ 2. Auth Middleware (verify token)      │
│ 3. Validation Middleware (Zod)         │
│ 4. Rate Limiter (100 req/15 min)       │
└────────────┬─────────────────────────-─┘
             ▼
Controller (patientController.createPatient)
             ▼
Service Layer (patientService.createPatient)
             ▼
Database Operation:
┌────────────────────────────────────────┐
│ prisma.patient.create({                │
│   data: {                              │
│     ...validated data,                 │
│     doctorId: req.doctorId             │
│   }                                    │
│ })                                     │
└────────────┬─────────────────────────-─┘
             ▼
Audit Log:
┌────────────────────────────────────────┐
│ prisma.auditLog.create({               │
│   doctorId: req.doctorId,              │
│   action: 'CREATE',                    │
│   entityType: 'PATIENT',               │
│   entityId: patient.id,                │
│   changes: patient,                    │
│   timestamp: now()                     │
│ })                                     │
└────────────┬─────────────────────────-─┘
             ▼
Success Response:
┌────────────────────────────────────────┐
│ 201 Created                            │
│                                        │
│ {                                      │
│   "success": true,                     │
│   "data": {                            │
│     "id": "pat-123",                   │
│     "name": "John Patient",            │
│     "doctorId": "doc-456",             │
│     "age": 45,                         │
│     ...                                │
│     "createdAt": "2024-02-06..."       │
│   }                                    │
│ }                                      │
└────────────────────────────────────────┘
             ▼
Frontend Receives
& Updates UI
```

### Error Response Example

```
Frontend Request with Invalid Data:
┌────────────────────────────────────────┐
│ POST /api/patients                     │
│ {                                      │
│   "name": "John",  (only 4 chars)      │
│   "age": "invalid" (not a number)      │
│ }                                      │
└────────────┬─────────────────────────-─┘
             ▼
Validation Middleware (Zod)
             ▼
Validation Error
             ▼
Error Handler Middleware
             ▼
Error Response:
┌────────────────────────────────────────┐
│ 400 Bad Request                        │
│                                        │
│ {                                      │
│   "success": false,                    │
│   "error": {                           │
│     "message": "Name must be at least  │
│       2 characters"                    │
│   }                                    │
│ }                                      │
└────────────────────────────────────────┘
```

---

## 🔄 Database Relationship Diagram

```
┌──────────┐
│ Doctor   │
│          │
│ - id     │
│ - name   │
│ - email  │
│ - pwd    │
│ - spec   │
└─────┬────┘
      │ 1:Many
      │
      ├──────────────────┐
      │                  │
      ▼                  ▼
 ┌─────────────┐    ┌─────────────────┐
 │  Patient    │    │ CasePaperTemplate
 │             │    │
 │ - id        │    │ - id
 │ - name      │    │ - name
 │ - age       │    │ - fileUrl
 │ - phone     │    │ - createdAt
 │ - address   │    └─────┬───────────┘
 │ - medHist   │          │ 1:Many
 │ - createdAt │          │
 └─────┬───────┘          │
       │ 1:Many            │
       │                   │
       ▼                   │
   ┌────────────┐          │
   │   Visit    │          │
   │            │          │
   │ - id       │          │
   │ - date     │          │
   │ - complaint│          │
   │ - symptoms │          │
   │ - diagnosis│          │
   │ - vitals   │          │
   │ - followUp │          │
   └─────┬──────┘          │
         │ 1:1              │
         │                  │
         ▼                  ▼
   ┌──────────────────────────────┐
   │      CasePaper               │
   │                              │
   │ - id                         │
   │ - visitId (FK)               │
   │ - templateId (FK) ◄──────────┘
   │ - prescription               │
   │ - labTests                   │
   │ - treatment                  │
   │ - images[]                   │
   │ - pdfUrl                     │
   │ - createdAt                  │
   └──────────────────────────────┘
         │ 1:Many
         │
         ▼
   ┌──────────────────┐
   │   AuditLog       │
   │                  │
   │ - id             │
   │ - doctorId       │
   │ - action         │
   │ - entityType     │
   │ - entityId       │
   │ - changes        │
   │ - timestamp      │
   └──────────────────┘

Patient has:
├─ Multiple Visits
├─ Multiple Files
└─ Multiple Case Papers (via Visits)
```

---

## 🚀 Deployment Architecture

### Development Setup
```
┌─────────────────────────────────────┐
│      Developer Machine              │
│                                     │
│  ┌──────────────────────────────┐   │
│  │  npm run dev                 │   │
│  │  (TypeScript auto-compile)   │   │
│  │  Port: 5000                  │   │
│  └──────────────────────────────┘   │
│            ▼                         │
│  ┌──────────────────────────────┐   │
│  │  Local PostgreSQL            │   │
│  │  localhost:5432              │   │
│  └──────────────────────────────┘   │
│            ▼                         │
│  ┌──────────────────────────────┐   │
│  │  Puppeteer (local)           │   │
│  │  PDF Generation              │   │
│  └──────────────────────────────┘   │
│            ▼                         │
│  ┌──────────────────────────────┐   │
│  │  AWS S3 (via credentials)    │   │
│  │  File Storage Testing        │   │
│  └──────────────────────────────┘   │
└─────────────────────────────────────┘
```

### Production Setup
```
┌─────────────────────────────────────────────────────────────┐
│                  Cloud Provider (AWS/Heroku/etc)            │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Load Balancer / CloudFlare                          │   │
│  └──────────────────┬───────────────────────────────────┘   │
│                     │                                       │
│  ┌──────────────────┴───────────────────────────────────┐   │
│  │  Docker Container (Node.js)                          │   │
│  │  - npm run build                                     │   │
│  │  - npm start                                         │   │
│  │  - Multiple instances (scaling)                      │   │
│  └──────────────────┬───────────────────────────────────┘   │
│                     │                                       │
│  ┌──────────────────┴──────────────────────────────────┐    │
│  │                                                      │    │
│  ├─────────────────────────────────────────────────┐   │    │
│  │  PostgreSQL Database (AWS RDS/Heroku Postgres) │   │    │
│  │  - Automated backups                           │   │    │
│  │  - Replication                                 │   │    │
│  │  - SSL connections                             │   │    │
│  └─────────────────────────────────────────────────┘   │    │
│  │                                                      │    │
│  ├─────────────────────────────────────────────────┐   │    │
│  │  AWS S3 (Primary Storage)                       │   │    │
│  │  - Case Papers                                  │   │    │
│  │  - Medical Reports                             │   │    │
│  │  - Versioning enabled                          │   │    │
│  │  - Lifecycle policies (auto-archive)           │   │    │
│  │  - CloudFront CDN for fast delivery             │   │    │
│  └─────────────────────────────────────────────────┘   │    │
│  │                                                      │    │
│  ├─────────────────────────────────────────────────┐   │    │
│  │  CloudWatch Logs / Monitoring                   │   │    │
│  │  - Error tracking                              │   │    │
│  │  - Performance metrics                         │   │    │
│  │  - Alerts on failures                          │   │    │
│  └─────────────────────────────────────────────────┘   │    │
│                                                      │    │
└──────────────────────────────────────────────────────┘    │
                                                             │
                                                             ▼
                                            Frontend (React App)
                                         https://yourdomain.com
```

---

## 📊 Technology Stack Pyramid

```
                    ┌─────────────────┐
                    │   Frontend      │
                    │   (React/ViteJS)│
                    └────────┬────────┘
                             │
                    ┌────────▼────────┐
                    │   REST API      │
                    │ (Express/TypeSc)│
                    └────────┬────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
   ┌────▼────┐         ┌─────▼──────┐      ┌─────▼──────┐
   │  Auth   │         │  Middleware │      │  Services  │
   │ Layer   │         │  Layer      │      │  Layer     │
   └────┬────┘         └─────┬──────┘      └─────┬──────┘
        │                    │                    │
   ┌────▼────┐         ┌─────▼──────┐      ┌─────▼──────┐
   │ JWT     │         │  Validation│      │  Business  │
   │ Bcrypt  │         │  Rate Limit│      │  Logic     │
   │         │         │  Error     │      │  PDF Gen   │
   └────┬────┘         └─────┬──────┘      └─────┬──────┘
        │                    │                    │
        └────────────────────┼────────────────────┘
                             │
                    ┌────────▼────────┐
                    │  Prisma ORM     │
                    │  Database Layer │
                    └────────┬────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
   ┌────▼────┐         ┌─────▼──────┐      ┌─────▼──────┐
   │PostgreSQL│        │   AWS S3    │      │   Logging  │
   │Database  │        │   Storage   │      │   System   │
   │  Tables  │        │   Files     │      │   Pino     │
   └──────────┘        └─────────────┘      └────────────┘
```

---

## 🔄 API Lifecycle Example

```
Request Timeline for Creating a Patient

T+0ms      Frontend sends POST /api/patients
           ├─ Headers: Authorization, Content-Type
           └─ Body: Patient data

T+1ms      Express receives request
           └─ Body parser (express.json) processes

T+2ms      Middleware chain executes
           ├─ Auth middleware verifies JWT
           ├─ Validation middleware checks schema
           └─ Request attached with doctorId

T+5ms      Route handler: patientController.createPatient
           └─ Extracts params

T+8ms      Service layer: patientService.createPatient
           ├─ Validates doctor-patient relationship
           ├─ Prepares data
           └─ Calls Prisma

T+12ms     Prisma client
           ├─ Builds SQL query
           └─ Sends to PostgreSQL

T+20ms     PostgreSQL
           ├─ Validates constraints
           ├─ Inserts record
           └─ Returns inserted row

T+25ms     Audit log created
           ├─ Records action
           └─ Returns to service

T+28ms     Service returns patient data
           └─ To controller

T+30ms     Controller formats response
           ├─ Sets status 201
           └─ Returns JSON

T+31ms     Express middleware
           ├─ Sets response headers
           └─ Serializes response

T+32ms     Response sent to frontend
           └─ ~31ms round trip

Frontend receives:
{
  "success": true,
  "data": { patient object }
}
```

---

## 📈 Scalability Considerations

```
Current Architecture:
├─ Single Express Server (can be multi-instance)
├─ PostgreSQL (single or replicated)
├─ AWS S3 (auto-scales)
└─ Puppeteer (local or serverless)

Scaling Options:
├─ Load Balancer (distribute requests)
├─ Database Replicas (read scaling)
├─ S3 + CloudFront (global delivery)
├─ Lambda (serverless PDF generation)
├─ Redis Cache (session/data caching)
├─ RabbitMQ (async task queue)
└─ CDN (static asset delivery)

Expected Capacity:
├─ Current: 1000-5000 concurrent users
├─ With load balancing: 10000+ users
├─ With caching: 50000+ users
└─ With full optimization: 100000+ users
```

---

This architecture provides:
✅ **Security** - Multiple layers of validation
✅ **Scalability** - Modular, cloud-ready design
✅ **Reliability** - Error handling, audit logs
✅ **Performance** - Efficient queries, caching ready
✅ **Maintainability** - Clear separation of concerns
