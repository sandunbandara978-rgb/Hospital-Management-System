# Advanced Integrated Hospital Management System (HMS)

Production-ready, industrial-level **Integrated Hospital Management System (HMS)** inspired by leading private hospitals (e.g., Nawaloka Hospital), built with a modern React + TypeScript + Vite + Tailwind CSS frontend, a Node.js + Express + TypeScript backend, and pure PostgreSQL database layer (`pg` driver) **without Prisma**.

---

## 🌟 Key Features & Modules

1. **Hospital Command Center Dashboard**: Real-time operational metrics, interactive revenue trend charts, bed occupancy cards, emergency alerts, low stock alerts, and quick action launchpad.
2. **User Roles & Granular RBAC**: 9 roles (`SUPER_ADMIN`, `HOSPITAL_ADMIN`, `DOCTOR`, `NURSE`, `RECEPTIONIST`, `PHARMACIST`, `LAB_TECHNICIAN`, `ACCOUNTANT`, `PATIENT`).
3. **Patient Central Registry & 11-Tab Profile**: Unique patient ID generation (`P-2026-XXXXX`), demographic info, multi-tab profile (*Overview, Medical History, Appointments, Admissions, Prescriptions, Laboratory, Diagnoses, Treatments, Billing, Documents, Timeline*).
4. **Doctor & Staff Roster Management**: Doctor specializations, qualifications, consultation fees, rooms, availability status & weekly schedules.
5. **Appointment Scheduling Desk**: Double-booking anti-conflict validation, calendar & table views, status transitions (*Scheduled, Confirmed, Checked-in, Completed, Cancelled*).
6. **OPD Live Queue & Token System**: Auto-incrementing token numbers (`#101`, `#102`), priority queuing (Normal, Urgent, VIP), live waiting list & token display screen.
7. **Doctor Consultation Workbench**: Single-window medical desk for vitals recording, chief complaint, symptoms, diagnosis, treatment plan, digital prescription creation, and laboratory test requisitioning.
8. **Unified EMR Timeline**: Traceable patient health history displaying all historical medical events chronologically with filters.
9. **Visual Ward & Bed Occupancy Matrix**: Interactive visual grid (*Hospital -> Building -> Floor -> Ward -> Room -> Bed*) with real-time status color badges (*Available, Occupied, Cleaning, Reserved*).
10. **Inpatient Admission & Discharge**: Inpatient admission request, bed allocation, active stay tracking & discharge summary generator.
11. **Emergency Department & Triage Desk**: Dedicated 24/7 ER dashboard, 4-tier triage priority classification (*CRITICAL, HIGH, MEDIUM, LOW*), vitals monitoring & doctor assignment.
12. **Laboratory Information System (LIS)**: Lab request queue, sample collection tracking, technician test result entry, abnormal value flagging & verified printable reports.
13. **Pharmacy & Stock Management**: Medicine catalog, batch expiry tracking, automated low-stock and near-expiry alerts (&lt; 60 days), prescription dispensing desk with automatic inventory deduction.
14. **Equipment & Supplies Inventory**: Medical consumables, surgical gear, purchase orders, and stock movement transaction audit log.
15. **Centralized Billing & Cashier Desk**: Multi-service invoice generation (Consultations, Labs, Pharmacy, Room charges), partial/full payment recording, and printable official payment receipts.
16. **Insurance Claims Pipeline**: Third-party healthcare insurance claim submission, review, approval & settlement tracking.
17. **Notification System**: In-app notifications for appointments, lab results, inventory alerts & emergency cases.
18. **Reports & Executive Analytics**: Monthly revenue charts, patient registration trends, department performance & CSV/PDF export.
19. **Audit Trail Logging**: Administrator-only audit logger capturing User, Action, Module, Record ID, Timestamp, IP Address, and Description.
20. **Cross-Module Global Search**: Instant global search (`Ctrl + K`) across Patients, Doctors, Invoices, Admissions, Prescriptions, and Lab Requests.

---

## 🛠️ Technology Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Lucide React, Recharts, React Router v6, React Hook Form, Zod, Axios, TanStack React Query.
- **Backend**: Node.js, Express.js, TypeScript, JWT (Access & Refresh tokens), `bcryptjs` password hashing, Zod input validation, Helmet security.
- **Database**: PostgreSQL directly using `pg` Node Postgres pool driver — **NO PRISMA**.
- **Containerization**: Docker & Docker Compose.

---

## 🔑 Demo Login Credentials

All seed accounts use the default password: `Password123!`

| Role | Email Address | Access Level |
| :--- | :--- | :--- |
| **Super Admin** | `admin@hms.com` | Complete system access & audit logs |
| **Hospital Admin** | `hospadmin@hms.com` | Hospital operations, staff & reports |
| **Cardiologist Doctor** | `doctor.cardio@hms.com` | Consultations, EMR, prescriptions, lab orders |
| **Neurologist Doctor** | `doctor.neuro@hms.com` | Consultations, EMR, prescriptions, lab orders |
| **Nurse** | `nurse.joy@hms.com` | Ward & bed management, patient observations |
| **Receptionist** | `reception.sam@hms.com` | Registration, appointments, OPD queue tokens |
| **Pharmacist** | `pharmacy.linda@hms.com` | Prescription dispensing & medicine stock |
| **Lab Technician** | `lab.tech@hms.com` | Lab request processing & result verification |
| **Accountant** | `accountant@hms.com` | Invoices, payments, insurance claims |
| **Patient** | `patient.john@hms.com` | Patient portal view |

---

## 🚀 Quick Setup Instructions

### 1. Docker Compose Setup (Recommended)
Make sure Docker Desktop is installed and running:
```bash
docker compose up --build
```
Access the web frontend at `http://localhost:5173` and backend API at `http://localhost:5000`.

---

### 2. Standalone Local Setup

#### Prerequisites
- Node.js (v18+)
- PostgreSQL installed and running locally with database `hms_db`

#### Backend Setup
```bash
cd backend
npm install
```

Configure your environment in `backend/.env`:
```env
PORT=5000
NODE_ENV=development
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/hms_db
JWT_SECRET=super_secret_hms_jwt_access_token_key_2026
JWT_REFRESH_SECRET=super_secret_hms_jwt_refresh_token_key_2026
FRONTEND_URL=http://localhost:5173
```

Run database migrations and seed realistic demo data:
```bash
npm run migrate
npm run seed
```

Start the backend development server:
```bash
npm run dev
```

#### Frontend Setup
In a separate terminal:
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 📡 Key REST API Endpoints

```text
POST   /api/auth/login                - User sign-in & JWT generation
POST   /api/auth/refresh              - Refresh access token
GET    /api/patients                  - List patients with pagination & search
GET    /api/patients/:id              - Get patient 11-tab full profile details
POST   /api/patients                  - Register new patient (P-2026-XXXXX)
GET    /api/doctors                   - List doctors & schedules
GET    /api/appointments              - List appointments
POST   /api/appointments              - Book appointment (Anti double-booking)
GET    /api/opd/queue                 - Live OPD waiting queue
POST   /api/opd/tokens                - Issue OPD token
POST   /api/consultations             - Doctor consultation workbench submit
GET    /api/emr/patient/:id/timeline  - Patient chronological EMR timeline
GET    /api/wards/hierarchy           - Visual Ward, Room & Bed tree
PATCH  /api/wards/beds/:id/status     - Update bed status
GET    /api/admissions                - List inpatient admissions
POST   /api/admissions/discharge      - Process discharge & generate summary
GET    /api/emergency                 - Emergency triage cases
POST   /api/laboratory/results        - Technician result entry & verification
POST   /api/pharmacy/prescriptions/:id/dispense - Dispense prescription
POST   /api/billing/invoices          - Generate invoice
POST   /api/billing/payments          - Record payment & receipt
GET    /api/reports/dashboard-metrics - Command center dashboard KPIs
GET    /api/audit-logs                - Admin audit trail logs
GET    /api/search                    - Global cross-module search
```

---

## 🔒 Security & Architecture Compliance

- **No Prisma**: Pure SQL queries using PostgreSQL parameterization (`$1, $2`).
- **Data Integrity**: Foreign key constraints (`ON DELETE RESTRICT/CASCADE`), check constraints for genders, bed statuses, triage levels, and SQL transactions for consultations & dispensing.
- **Audit Compliance**: All mutating operations logged in `audit_logs`.
