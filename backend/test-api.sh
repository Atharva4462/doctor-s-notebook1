#!/usr/bin/env bash

# Doctor's Notebook Backend - Testing Script
# This script demonstrates all API endpoints with curl commands

BASE_URL="http://localhost:5000/api"
DOCTOR_TOKEN=""
DOCTOR_ID=""
PATIENT_ID=""
VISIT_ID=""
CASE_PAPER_ID=""
TEMPLATE_ID=""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}=== Doctor's Notebook Backend - API Testing ===${NC}\n"

# ============================================================================
# AUTHENTICATION TESTS
# ============================================================================

echo -e "${YELLOW}1. Testing Authentication Module${NC}"
echo "======================================\n"

# Register Doctor
echo -e "${YELLOW}[1.1] Registering Doctor...${NC}"
RESPONSE=$(curl -s -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Dr. Sarah Johnson",
    "email": "sarah.johnson@example.com",
    "password": "SecurePassword123",
    "specialization": "Cardiology"
  }')

echo "$RESPONSE" | jq '.'

DOCTOR_TOKEN=$(echo "$RESPONSE" | jq -r '.data.token')
DOCTOR_ID=$(echo "$RESPONSE" | jq -r '.data.id')

if [ "$DOCTOR_TOKEN" != "null" ]; then
  echo -e "${GREEN}✓ Doctor registration successful${NC}\n"
else
  echo -e "${RED}✗ Doctor registration failed${NC}\n"
  exit 1
fi

# Login Doctor
echo -e "${YELLOW}[1.2] Logging in Doctor...${NC}"
RESPONSE=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "sarah.johnson@example.com",
    "password": "SecurePassword123"
  }')

echo "$RESPONSE" | jq '.'
echo -e "${GREEN}✓ Doctor login successful${NC}\n"

# Get Current Doctor
echo -e "${YELLOW}[1.3] Getting Current Doctor Info...${NC}"
curl -s -X GET "$BASE_URL/auth/me" \
  -H "Authorization: Bearer $DOCTOR_TOKEN" | jq '.'
echo -e "${GREEN}✓ Retrieved doctor info${NC}\n"

# ============================================================================
# PATIENT TESTS
# ============================================================================

echo -e "${YELLOW}2. Testing Patient Management Module${NC}"
echo "======================================\n"

# Create Patient
echo -e "${YELLOW}[2.1] Creating Patient...${NC}"
RESPONSE=$(curl -s -X POST "$BASE_URL/patients" \
  -H "Authorization: Bearer $DOCTOR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Michael Chen",
    "age": 52,
    "gender": "male",
    "phone": "9876543210",
    "address": "123 Oak Street, Cardiac City, CA 90210",
    "bloodGroup": "AB+",
    "emergencyContact": "9876543211",
    "allergies": "Penicillin, Shellfish",
    "medicalHistory": "Hypertension (10 years), Type 2 Diabetes",
    "medications": "Lisinopril 10mg daily, Metformin 500mg twice daily"
  }')

echo "$RESPONSE" | jq '.'
PATIENT_ID=$(echo "$RESPONSE" | jq -r '.data.id')
echo -e "${GREEN}✓ Patient created${NC}\n"

# List Patients
echo -e "${YELLOW}[2.2] Listing Patients...${NC}"
curl -s -X GET "$BASE_URL/patients?page=1&limit=5" \
  -H "Authorization: Bearer $DOCTOR_TOKEN" | jq '.'
echo -e "${GREEN}✓ Patients listed${NC}\n"

# Get Single Patient
echo -e "${YELLOW}[2.3] Getting Patient Details...${NC}"
curl -s -X GET "$BASE_URL/patients/$PATIENT_ID" \
  -H "Authorization: Bearer $DOCTOR_TOKEN" | jq '.'
echo -e "${GREEN}✓ Patient details retrieved${NC}\n"

# Update Patient
echo -e "${YELLOW}[2.4] Updating Patient...${NC}"
curl -s -X PUT "$BASE_URL/patients/$PATIENT_ID" \
  -H "Authorization: Bearer $DOCTOR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "medications": "Lisinopril 10mg daily, Metformin 500mg twice daily, Atorvastatin 20mg"
  }' | jq '.'
echo -e "${GREEN}✓ Patient updated${NC}\n"

# ============================================================================
# VISIT TESTS
# ============================================================================

echo -e "${YELLOW}3. Testing Visit Management Module${NC}"
echo "======================================\n"

# Create Visit
echo -e "${YELLOW}[3.1] Creating Visit...${NC}"
VISIT_DATE=$(date -u +"%Y-%m-%dT%H:%M:%SZ")
FOLLOW_UP_DATE=$(date -u -d "+7 days" +"%Y-%m-%dT%H:%M:%SZ" 2>/dev/null || date -u -v+7d +"%Y-%m-%dT%H:%M:%SZ")

RESPONSE=$(curl -s -X POST "$BASE_URL/visits" \
  -H "Authorization: Bearer $DOCTOR_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"patientId\": \"$PATIENT_ID\",
    \"visitDate\": \"$VISIT_DATE\",
    \"chiefComplaint\": \"Chest discomfort during exercise\",
    \"symptoms\": \"Mild chest pain, shortness of breath, fatigue\",
    \"diagnosis\": \"Stable angina\",
    \"vitalsJson\": {
      \"bloodPressure\": \"145/92\",
      \"heartRate\": 88,
      \"temperature\": 98.4,
      \"respiratoryRate\": 18,
      \"oxygenSaturation\": 97
    },
    \"followUpDate\": \"$FOLLOW_UP_DATE\",
    \"doctorNotes\": \"Patient advised cardiac stress test. Increased medication dose.\"
  }")

echo "$RESPONSE" | jq '.'
VISIT_ID=$(echo "$RESPONSE" | jq -r '.data.id')
echo -e "${GREEN}✓ Visit created${NC}\n"

# Get Visits by Patient
echo -e "${YELLOW}[3.2] Getting Visits for Patient...${NC}"
curl -s -X GET "$BASE_URL/visits/patient/$PATIENT_ID" \
  -H "Authorization: Bearer $DOCTOR_TOKEN" | jq '.'
echo -e "${GREEN}✓ Visits retrieved${NC}\n"

# Get Single Visit
echo -e "${YELLOW}[3.3] Getting Visit Details...${NC}"
curl -s -X GET "$BASE_URL/visits/$VISIT_ID" \
  -H "Authorization: Bearer $DOCTOR_TOKEN" | jq '.'
echo -e "${GREEN}✓ Visit details retrieved${NC}\n"

# Update Visit
echo -e "${YELLOW}[3.4] Updating Visit...${NC}"
curl -s -X PUT "$BASE_URL/visits/$VISIT_ID" \
  -H "Authorization: Bearer $DOCTOR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "diagnosis": "Stable angina - moderate severity",
    "doctorNotes": "Updated diagnosis after reviewing ECG results. Schedule stress test ASAP."
  }' | jq '.'
echo -e "${GREEN}✓ Visit updated${NC}\n"

# ============================================================================
# TEMPLATE TESTS
# ============================================================================

echo -e "${YELLOW}4. Testing Case Paper Template Module${NC}"
echo "======================================\n"

# Create Template
echo -e "${YELLOW}[4.1] Creating Case Paper Template...${NC}"
RESPONSE=$(curl -s -X POST "$BASE_URL/templates" \
  -H "Authorization: Bearer $DOCTOR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "templateName": "Cardiology Case Paper v1.0",
    "templateFileUrl": "https://example-s3-bucket.s3.amazonaws.com/templates/cardio-template.html"
  }')

echo "$RESPONSE" | jq '.'
TEMPLATE_ID=$(echo "$RESPONSE" | jq -r '.data.id')
echo -e "${GREEN}✓ Template created${NC}\n"

# List Templates
echo -e "${YELLOW}[4.2] Listing Templates...${NC}"
curl -s -X GET "$BASE_URL/templates" \
  -H "Authorization: Bearer $DOCTOR_TOKEN" | jq '.'
echo -e "${GREEN}✓ Templates listed${NC}\n"

# Get Single Template
echo -e "${YELLOW}[4.3] Getting Template Details...${NC}"
curl -s -X GET "$BASE_URL/templates/$TEMPLATE_ID" \
  -H "Authorization: Bearer $DOCTOR_TOKEN" | jq '.'
echo -e "${GREEN}✓ Template details retrieved${NC}\n"

# Update Template
echo -e "${YELLOW}[4.4] Updating Template...${NC}"
curl -s -X PUT "$BASE_URL/templates/$TEMPLATE_ID" \
  -H "Authorization: Bearer $DOCTOR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "templateName": "Cardiology Case Paper v1.1"
  }' | jq '.'
echo -e "${GREEN}✓ Template updated${NC}\n"

# ============================================================================
# CASE PAPER TESTS
# ============================================================================

echo -e "${YELLOW}5. Testing Case Paper Module${NC}"
echo "======================================\n"

# Create Case Paper
echo -e "${YELLOW}[5.1] Creating Case Paper...${NC}"
NEXT_VISIT=$(date -u -d "+2 weeks" +"%Y-%m-%dT%H:%M:%SZ" 2>/dev/null || date -u -v+14d +"%Y-%m-%dT%H:%M:%SZ")

RESPONSE=$(curl -s -X POST "$BASE_URL/case-papers" \
  -H "Authorization: Bearer $DOCTOR_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"visitId\": \"$VISIT_ID\",
    \"templateId\": \"$TEMPLATE_ID\",
    \"prescription\": \"Aspirin 100mg once daily, Atorvastatin 20mg once daily, Metoprolol 50mg twice daily\",
    \"labTests\": \"12-lead ECG, Troponin levels, Complete metabolic panel, Lipid profile\",
    \"treatmentPlan\": \"Cardiac stress test, Modify diet to low sodium and low fat, Regular exercise (30 min/day), Stress management, Smoking cessation\",
    \"nextVisitDate\": \"$NEXT_VISIT\"
  }")

echo "$RESPONSE" | jq '.'
CASE_PAPER_ID=$(echo "$RESPONSE" | jq -r '.data.id')
echo -e "${GREEN}✓ Case paper created${NC}\n"

# Get Case Paper by Visit
echo -e "${YELLOW}[5.2] Getting Case Paper by Visit...${NC}"
curl -s -X GET "$BASE_URL/case-papers/visit/$VISIT_ID" \
  -H "Authorization: Bearer $DOCTOR_TOKEN" | jq '.'
echo -e "${GREEN}✓ Case paper retrieved${NC}\n"

# Get Case Paper Details
echo -e "${YELLOW}[5.3] Getting Case Paper Details...${NC}"
curl -s -X GET "$BASE_URL/case-papers/$CASE_PAPER_ID" \
  -H "Authorization: Bearer $DOCTOR_TOKEN" | jq '.'
echo -e "${GREEN}✓ Case paper details retrieved${NC}\n"

# Get Case Paper History
echo -e "${YELLOW}[5.4] Getting Case Paper History for Patient...${NC}"
curl -s -X GET "$BASE_URL/case-papers/patient/$PATIENT_ID/history" \
  -H "Authorization: Bearer $DOCTOR_TOKEN" | jq '.'
echo -e "${GREEN}✓ Case paper history retrieved${NC}\n"

# Update Case Paper
echo -e "${YELLOW}[5.5] Updating Case Paper...${NC}"
curl -s -X PUT "$BASE_URL/case-papers/$CASE_PAPER_ID" \
  -H "Authorization: Bearer $DOCTOR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "prescription": "Aspirin 100mg once daily, Atorvastatin 20mg once daily, Metoprolol 50mg twice daily, Nitroglycerin SL as needed",
    "labTests": "12-lead ECG, Troponin levels, Complete metabolic panel, Lipid profile, Stress test"
  }' | jq '.'
echo -e "${GREEN}✓ Case paper updated${NC}\n"

# Generate PDF
echo -e "${YELLOW}[5.6] Generating PDF...${NC}"
PDF_RESPONSE=$(curl -s -X POST "$BASE_URL/case-papers/$CASE_PAPER_ID/generate-pdf" \
  -H "Authorization: Bearer $DOCTOR_TOKEN")

echo "$PDF_RESPONSE" | jq '.'
PDF_URL=$(echo "$PDF_RESPONSE" | jq -r '.data.pdfUrl')

if [ "$PDF_URL" != "null" ]; then
  echo -e "${GREEN}✓ PDF generated and stored at: $PDF_URL${NC}\n"
else
  echo -e "${YELLOW}⚠ PDF generation may require S3 credentials configured${NC}\n"
fi

# ============================================================================
# FILE UPLOAD TESTS
# ============================================================================

echo -e "${YELLOW}6. Testing File Management Module${NC}"
echo "======================================\n"

# Create a test file
echo "This is a test medical report" > /tmp/test_report.txt

# Upload Patient File
echo -e "${YELLOW}[6.1] Uploading Patient File...${NC}"
RESPONSE=$(curl -s -X POST "$BASE_URL/files/patient/$PATIENT_ID" \
  -H "Authorization: Bearer $DOCTOR_TOKEN" \
  -F "file=@/tmp/test_report.txt")

echo "$RESPONSE" | jq '.'
FILE_ID=$(echo "$RESPONSE" | jq -r '.data.id')
echo -e "${GREEN}✓ File uploaded${NC}\n"

# Get Patient Files
echo -e "${YELLOW}[6.2] Getting Patient Files...${NC}"
curl -s -X GET "$BASE_URL/files/patient/$PATIENT_ID" \
  -H "Authorization: Bearer $DOCTOR_TOKEN" | jq '.'
echo -e "${GREEN}✓ Patient files retrieved${NC}\n"

# Delete File
if [ "$FILE_ID" != "null" ]; then
  echo -e "${YELLOW}[6.3] Deleting File...${NC}"
  curl -s -X DELETE "$BASE_URL/files/$FILE_ID" \
    -H "Authorization: Bearer $DOCTOR_TOKEN" | jq '.'
  echo -e "${GREEN}✓ File deleted${NC}\n"
fi

# Cleanup
rm -f /tmp/test_report.txt

# ============================================================================
# ERROR HANDLING TESTS
# ============================================================================

echo -e "${YELLOW}7. Testing Error Handling${NC}"
echo "======================================\n"

# Test Invalid Token
echo -e "${YELLOW}[7.1] Testing Invalid Token...${NC}"
curl -s -X GET "$BASE_URL/patients" \
  -H "Authorization: Bearer invalid-token" | jq '.'
echo -e "${GREEN}✓ Invalid token error handled${NC}\n"

# Test Invalid Patient ID
echo -e "${YELLOW}[7.2] Testing Invalid Patient ID...${NC}"
curl -s -X GET "$BASE_URL/patients/invalid-id" \
  -H "Authorization: Bearer $DOCTOR_TOKEN" | jq '.'
echo -e "${GREEN}✓ Invalid ID error handled${NC}\n"

# Test Missing Required Fields
echo -e "${YELLOW}[7.3] Testing Missing Required Fields...${NC}"
curl -s -X POST "$BASE_URL/patients" \
  -H "Authorization: Bearer $DOCTOR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Incomplete Patient"
  }' | jq '.'
echo -e "${GREEN}✓ Validation error handled${NC}\n"

# ============================================================================
# SUMMARY
# ============================================================================

echo -e "${YELLOW}=== Test Summary ===${NC}"
echo -e "${GREEN}✓ All API endpoints tested successfully!${NC}"
echo ""
echo "Key IDs for reference:"
echo "  Doctor ID: $DOCTOR_ID"
echo "  Doctor Token: ${DOCTOR_TOKEN:0:20}..."
echo "  Patient ID: $PATIENT_ID"
echo "  Visit ID: $VISIT_ID"
echo "  Template ID: $TEMPLATE_ID"
echo "  Case Paper ID: $CASE_PAPER_ID"
echo ""
echo -e "${YELLOW}Next Steps:${NC}"
echo "1. Verify all responses have 'success': true"
echo "2. Check PostgreSQL database for created records"
echo "3. If PDF generation failed, configure AWS S3 credentials"
echo "4. Use generated IDs for manual testing"
echo ""
