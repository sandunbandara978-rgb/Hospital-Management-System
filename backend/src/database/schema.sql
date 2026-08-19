-- PostgreSQL Schema for Integrated Hospital Management System (HMS)
-- Built without Prisma - Pure SQL with Foreign Keys, Constraints, Indexes

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Roles & Permissions
CREATE TABLE IF NOT EXISTS roles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(50) UNIQUE NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS permissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  module VARCHAR(50) NOT NULL,
  action VARCHAR(50) NOT NULL,
  description TEXT,
  UNIQUE(module, action)
);

CREATE TABLE IF NOT EXISTS role_permissions (
  role_id UUID REFERENCES roles(id) ON DELETE CASCADE,
  permission_id UUID REFERENCES permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);

-- 2. Users
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  role_id UUID REFERENCES roles(id) ON DELETE RESTRICT,
  is_active BOOLEAN DEFAULT TRUE,
  last_login TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Departments
CREATE TABLE IF NOT EXISTS departments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code VARCHAR(20) UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  head_doctor_id UUID, -- Foreign key added later to resolve cyclic reference
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Doctors
CREATE TABLE IF NOT EXISTS doctors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  department_id UUID REFERENCES departments(id) ON DELETE RESTRICT,
  doctor_code VARCHAR(30) UNIQUE NOT NULL,
  specialization VARCHAR(100) NOT NULL,
  qualification VARCHAR(255) NOT NULL,
  consultation_fee NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  availability_status VARCHAR(30) DEFAULT 'AVAILABLE', -- AVAILABLE, ON_LEAVE, BUSY
  room_number VARCHAR(30),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Add head_doctor_id FK to departments
ALTER TABLE departments ADD CONSTRAINT fk_departments_head_doctor FOREIGN KEY (head_doctor_id) REFERENCES doctors(id) ON DELETE SET NULL;

-- 5. Doctor Schedules
CREATE TABLE IF NOT EXISTS doctor_schedules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  doctor_id UUID REFERENCES doctors(id) ON DELETE CASCADE,
  day_of_week INT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6), -- 0=Sunday, 6=Saturday
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  max_patients INT DEFAULT 20,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Staff
CREATE TABLE IF NOT EXISTS staff (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  department_id UUID REFERENCES departments(id) ON DELETE SET NULL,
  staff_code VARCHAR(30) UNIQUE NOT NULL,
  designation VARCHAR(100) NOT NULL,
  shift VARCHAR(30) DEFAULT 'MORNING', -- MORNING, EVENING, NIGHT
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. Patients
CREATE TABLE IF NOT EXISTS patients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_number VARCHAR(30) UNIQUE NOT NULL, -- e.g. P-2026-00001
  user_id UUID UNIQUE REFERENCES users(id) ON DELETE SET NULL,
  full_name VARCHAR(255) NOT NULL,
  dob DATE NOT NULL,
  gender VARCHAR(20) NOT NULL CHECK (gender IN ('MALE', 'FEMALE', 'OTHER')),
  nic_passport VARCHAR(50),
  phone VARCHAR(50) NOT NULL,
  email VARCHAR(255),
  address TEXT,
  emergency_contact_name VARCHAR(255),
  emergency_contact_phone VARCHAR(50),
  blood_group VARCHAR(10),
  allergies TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. Medical Histories & Insurance
CREATE TABLE IF NOT EXISTS medical_histories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
  condition_name VARCHAR(255) NOT NULL,
  diagnosed_date DATE,
  notes TEXT,
  status VARCHAR(30) DEFAULT 'ACTIVE', -- ACTIVE, RECOVERED, CHRONIC
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS patient_insurance (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
  provider_name VARCHAR(100) NOT NULL,
  policy_number VARCHAR(100) NOT NULL,
  coverage_amount NUMERIC(12, 2) NOT NULL,
  valid_until DATE NOT NULL,
  status VARCHAR(30) DEFAULT 'ACTIVE', -- ACTIVE, EXPIRED, CANCELLED
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 9. Appointments
CREATE TABLE IF NOT EXISTS appointments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  appointment_number VARCHAR(30) UNIQUE NOT NULL,
  patient_id UUID REFERENCES patients(id) ON DELETE RESTRICT,
  doctor_id UUID REFERENCES doctors(id) ON DELETE RESTRICT,
  department_id UUID REFERENCES departments(id) ON DELETE RESTRICT,
  appointment_date TIMESTAMP WITH TIME ZONE NOT NULL,
  priority VARCHAR(20) DEFAULT 'NORMAL', -- NORMAL, URGENT, VIP
  status VARCHAR(30) DEFAULT 'SCHEDULED', -- SCHEDULED, CONFIRMED, CHECKED_IN, IN_CONSULTATION, COMPLETED, CANCELLED, NO_SHOW
  reason TEXT,
  cancellation_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 10. OPD Queue
CREATE TABLE IF NOT EXISTS opd_queue (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  token_number INT NOT NULL,
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
  doctor_id UUID REFERENCES doctors(id) ON DELETE RESTRICT,
  appointment_id UUID REFERENCES appointments(id) ON DELETE SET NULL,
  queue_date DATE NOT NULL DEFAULT CURRENT_DATE,
  priority VARCHAR(20) DEFAULT 'NORMAL',
  status VARCHAR(30) DEFAULT 'WAITING', -- WAITING, IN_CONSULTATION, COMPLETED, SKIPPED
  estimated_time TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 11. Consultations
CREATE TABLE IF NOT EXISTS consultations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  appointment_id UUID REFERENCES appointments(id) ON DELETE SET NULL,
  patient_id UUID REFERENCES patients(id) ON DELETE RESTRICT,
  doctor_id UUID REFERENCES doctors(id) ON DELETE RESTRICT,
  consultation_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  chief_complaint TEXT NOT NULL,
  symptoms TEXT,
  vitals_json JSONB DEFAULT '{}'::jsonb, -- blood_pressure, pulse_rate, temperature, weight, oxygen_sat
  physical_exam TEXT,
  diagnosis TEXT NOT NULL,
  treatment_plan TEXT,
  doctor_notes TEXT,
  follow_up_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 12. Prescriptions
CREATE TABLE IF NOT EXISTS prescriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  prescription_number VARCHAR(30) UNIQUE NOT NULL,
  consultation_id UUID REFERENCES consultations(id) ON DELETE SET NULL,
  patient_id UUID REFERENCES patients(id) ON DELETE RESTRICT,
  doctor_id UUID REFERENCES doctors(id) ON DELETE RESTRICT,
  status VARCHAR(30) DEFAULT 'PENDING', -- PENDING, DISPENSED, PARTIALLY_DISPENSED, CANCELLED
  instructions TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 13. Wards, Rooms & Beds
CREATE TABLE IF NOT EXISTS wards (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code VARCHAR(30) UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  building VARCHAR(50) NOT NULL,
  floor VARCHAR(20) NOT NULL,
  ward_type VARCHAR(50) NOT NULL, -- GENERAL, ICU, PRIVATE, PEDIATRIC, SURGICAL
  capacity INT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS rooms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ward_id UUID REFERENCES wards(id) ON DELETE CASCADE,
  room_number VARCHAR(30) NOT NULL,
  room_type VARCHAR(50) NOT NULL, -- SINGLE, DOUBLE, SUITE, DELUXE
  charge_per_day NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(ward_id, room_number)
);

CREATE TABLE IF NOT EXISTS beds (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  room_id UUID REFERENCES rooms(id) ON DELETE CASCADE,
  bed_number VARCHAR(30) NOT NULL,
  status VARCHAR(30) DEFAULT 'AVAILABLE', -- AVAILABLE, OCCUPIED, RESERVED, CLEANING, MAINTENANCE
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(room_id, bed_number)
);

-- 14. Inpatient Admissions & Discharges
CREATE TABLE IF NOT EXISTS admissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  admission_number VARCHAR(30) UNIQUE NOT NULL,
  patient_id UUID REFERENCES patients(id) ON DELETE RESTRICT,
  doctor_id UUID REFERENCES doctors(id) ON DELETE RESTRICT,
  ward_id UUID REFERENCES wards(id) ON DELETE RESTRICT,
  room_id UUID REFERENCES rooms(id) ON DELETE RESTRICT,
  bed_id UUID REFERENCES beds(id) ON DELETE RESTRICT,
  admission_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  discharge_date TIMESTAMP WITH TIME ZONE,
  admission_reason TEXT NOT NULL,
  initial_diagnosis TEXT,
  status VARCHAR(30) DEFAULT 'ADMITTED', -- ADMITTED, DISCHARGED, TRANSFERRED
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS discharges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  admission_id UUID UNIQUE REFERENCES admissions(id) ON DELETE CASCADE,
  discharge_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  discharge_reason TEXT NOT NULL,
  discharge_summary TEXT NOT NULL,
  doctor_id UUID REFERENCES doctors(id) ON DELETE RESTRICT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 15. Emergency Department
CREATE TABLE IF NOT EXISTS emergency_cases (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  emergency_number VARCHAR(30) UNIQUE NOT NULL,
  patient_id UUID REFERENCES patients(id) ON DELETE SET NULL,
  temp_patient_name VARCHAR(255),
  triage_level VARCHAR(20) NOT NULL CHECK (triage_level IN ('CRITICAL', 'HIGH', 'MEDIUM', 'LOW')),
  chief_complaint TEXT NOT NULL,
  vitals_json JSONB DEFAULT '{}'::jsonb,
  assigned_doctor_id UUID REFERENCES doctors(id) ON DELETE SET NULL,
  bed_id UUID REFERENCES beds(id) ON DELETE SET NULL,
  status VARCHAR(30) DEFAULT 'IN_TRIAGE', -- IN_TRIAGE, UNDER_TREATMENT, ADMITTED, DISCHARGED, DECEASED
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 16. Laboratory Management
CREATE TABLE IF NOT EXISTS lab_test_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) UNIQUE NOT NULL,
  description TEXT
);

CREATE TABLE IF NOT EXISTS lab_test_types (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category_id UUID REFERENCES lab_test_categories(id) ON DELETE RESTRICT,
  code VARCHAR(30) UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  price NUMERIC(10, 2) NOT NULL,
  sample_type VARCHAR(50) NOT NULL, -- BLOOD, URINE, SWAB, TISSUE, SPUTUM
  reference_range VARCHAR(255),
  unit VARCHAR(30)
);

CREATE TABLE IF NOT EXISTS lab_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  request_number VARCHAR(30) UNIQUE NOT NULL,
  patient_id UUID REFERENCES patients(id) ON DELETE RESTRICT,
  doctor_id UUID REFERENCES doctors(id) ON DELETE RESTRICT,
  consultation_id UUID REFERENCES consultations(id) ON DELETE SET NULL,
  emergency_id UUID REFERENCES emergency_cases(id) ON DELETE SET NULL,
  priority VARCHAR(20) DEFAULT 'NORMAL', -- NORMAL, URGENT, STAT
  status VARCHAR(30) DEFAULT 'REQUESTED', -- REQUESTED, SAMPLE_COLLECTED, PROCESSING, COMPLETED, CANCELLED
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS lab_samples (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lab_request_id UUID REFERENCES lab_requests(id) ON DELETE CASCADE,
  sample_code VARCHAR(50) UNIQUE NOT NULL,
  sample_type VARCHAR(50) NOT NULL,
  collected_at TIMESTAMP WITH TIME ZONE,
  technician_id UUID REFERENCES users(id) ON DELETE SET NULL,
  status VARCHAR(30) DEFAULT 'PENDING' -- PENDING, COLLECTED, REJECTED, PROCESSED
);

CREATE TABLE IF NOT EXISTS lab_results (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lab_request_id UUID REFERENCES lab_requests(id) ON DELETE CASCADE,
  test_type_id UUID REFERENCES lab_test_types(id) ON DELETE RESTRICT,
  result_value TEXT NOT NULL,
  reference_range VARCHAR(255),
  unit VARCHAR(30),
  is_abnormal BOOLEAN DEFAULT FALSE,
  remarks TEXT,
  verified_by_id UUID REFERENCES users(id) ON DELETE SET NULL,
  verified_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 17. Pharmacy & Inventory
CREATE TABLE IF NOT EXISTS suppliers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(150) NOT NULL,
  contact_person VARCHAR(100),
  phone VARCHAR(50) NOT NULL,
  email VARCHAR(255),
  address TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS medicines (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code VARCHAR(30) UNIQUE NOT NULL,
  name VARCHAR(150) NOT NULL,
  generic_name VARCHAR(150),
  category VARCHAR(100) NOT NULL, -- ANTIBIOTICS, ANALGESICS, CARDIOVASCULAR, etc.
  manufacturer VARCHAR(100),
  unit_price NUMERIC(10, 2) NOT NULL,
  min_stock_level INT DEFAULT 20,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS medicine_batches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  medicine_id UUID REFERENCES medicines(id) ON DELETE CASCADE,
  batch_number VARCHAR(50) NOT NULL,
  quantity INT NOT NULL CHECK (quantity >= 0),
  expiry_date DATE NOT NULL,
  purchase_price NUMERIC(10, 2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS prescription_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  prescription_id UUID REFERENCES prescriptions(id) ON DELETE CASCADE,
  medicine_id UUID REFERENCES medicines(id) ON DELETE RESTRICT,
  dosage VARCHAR(100) NOT NULL,
  frequency VARCHAR(100) NOT NULL,
  duration_days INT NOT NULL,
  quantity INT NOT NULL,
  status VARCHAR(30) DEFAULT 'PENDING' -- PENDING, DISPENSED
);

CREATE TABLE IF NOT EXISTS medicine_dispensing (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  prescription_item_id UUID REFERENCES prescription_items(id) ON DELETE SET NULL,
  medicine_id UUID REFERENCES medicines(id) ON DELETE RESTRICT,
  patient_id UUID REFERENCES patients(id) ON DELETE RESTRICT,
  quantity INT NOT NULL,
  total_price NUMERIC(10, 2) NOT NULL,
  dispensed_by_id UUID REFERENCES users(id) ON DELETE RESTRICT,
  dispensed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS inventory_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  item_code VARCHAR(30) UNIQUE NOT NULL,
  name VARCHAR(150) NOT NULL,
  category VARCHAR(100) NOT NULL, -- EQUIPMENT, CONSUMABLES, SURGICAL
  quantity INT NOT NULL DEFAULT 0,
  min_stock_level INT DEFAULT 10,
  unit VARCHAR(30) NOT NULL,
  unit_price NUMERIC(10, 2) NOT NULL,
  supplier_id UUID REFERENCES suppliers(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS inventory_transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  item_id UUID REFERENCES inventory_items(id) ON DELETE SET NULL,
  medicine_id UUID REFERENCES medicines(id) ON DELETE SET NULL,
  transaction_type VARCHAR(30) NOT NULL, -- STOCK_IN, STOCK_OUT, ADJUSTMENT
  quantity INT NOT NULL,
  reason TEXT,
  performed_by_id UUID REFERENCES users(id) ON DELETE RESTRICT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 18. Billing, Payments & Insurance Claims
CREATE TABLE IF NOT EXISTS services (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code VARCHAR(30) UNIQUE NOT NULL,
  name VARCHAR(150) NOT NULL,
  category VARCHAR(50) NOT NULL, -- CONSULTATION, LAB, PHARMACY, ROOM, EMERGENCY, SURGERY
  price NUMERIC(10, 2) NOT NULL
);

CREATE TABLE IF NOT EXISTS invoices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  invoice_number VARCHAR(30) UNIQUE NOT NULL,
  patient_id UUID REFERENCES patients(id) ON DELETE RESTRICT,
  total_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  discount_amount NUMERIC(12, 2) DEFAULT 0.00,
  tax_amount NUMERIC(12, 2) DEFAULT 0.00,
  net_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  paid_amount NUMERIC(12, 2) DEFAULT 0.00,
  due_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  status VARCHAR(30) DEFAULT 'PENDING', -- DRAFT, PENDING, PARTIALLY_PAID, PAID, CANCELLED
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS invoice_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  invoice_id UUID REFERENCES invoices(id) ON DELETE CASCADE,
  service_id UUID REFERENCES services(id) ON DELETE SET NULL,
  description VARCHAR(255) NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  unit_price NUMERIC(10, 2) NOT NULL,
  total_price NUMERIC(10, 2) NOT NULL
);

CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  payment_number VARCHAR(30) UNIQUE NOT NULL,
  invoice_id UUID REFERENCES invoices(id) ON DELETE RESTRICT,
  amount NUMERIC(12, 2) NOT NULL,
  payment_method VARCHAR(30) NOT NULL, -- CASH, CARD, BANK_TRANSFER, ONLINE
  reference_number VARCHAR(100),
  received_by_id UUID REFERENCES users(id) ON DELETE RESTRICT,
  paid_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS insurance_claims (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  claim_number VARCHAR(30) UNIQUE NOT NULL,
  invoice_id UUID REFERENCES invoices(id) ON DELETE RESTRICT,
  patient_insurance_id UUID REFERENCES patient_insurance(id) ON DELETE RESTRICT,
  claim_amount NUMERIC(12, 2) NOT NULL,
  approved_amount NUMERIC(12, 2) DEFAULT 0.00,
  status VARCHAR(30) DEFAULT 'SUBMITTED', -- SUBMITTED, UNDER_REVIEW, APPROVED, REJECTED, SETTLED
  remarks TEXT,
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  settled_at TIMESTAMP WITH TIME ZONE
);

-- 19. Notifications, Audit Logs & Documents
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(150) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(50) DEFAULT 'INFO', -- APPOINTMENT, LAB_RESULT, INVENTORY_LOW, EMERGENCY, PAYMENT
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  user_email VARCHAR(255),
  action VARCHAR(100) NOT NULL,
  module VARCHAR(50) NOT NULL,
  record_id VARCHAR(100),
  description TEXT NOT NULL,
  ip_address VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
  title VARCHAR(150) NOT NULL,
  document_type VARCHAR(50) NOT NULL, -- LAB_REPORT, SCAN, DISCHARGE_SUMMARY, CONSENT_FORM
  file_path VARCHAR(255) NOT NULL,
  uploaded_by_id UUID REFERENCES users(id) ON DELETE SET NULL,
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- INDEXES for Performance Optimization
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_patients_number ON patients(patient_number);
CREATE INDEX IF NOT EXISTS idx_patients_name ON patients(full_name);
CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(appointment_date);
CREATE INDEX IF NOT EXISTS idx_appointments_doctor ON appointments(doctor_id);
CREATE INDEX IF NOT EXISTS idx_appointments_patient ON appointments(patient_id);
CREATE INDEX IF NOT EXISTS idx_opd_queue_date ON opd_queue(queue_date, doctor_id);
CREATE INDEX IF NOT EXISTS idx_admissions_patient ON admissions(patient_id);
CREATE INDEX IF NOT EXISTS idx_admissions_status ON admissions(status);
CREATE INDEX IF NOT EXISTS idx_emergency_status ON emergency_cases(status);
CREATE INDEX IF NOT EXISTS idx_lab_requests_patient ON lab_requests(patient_id);
CREATE INDEX IF NOT EXISTS idx_invoices_patient ON invoices(patient_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at DESC);
