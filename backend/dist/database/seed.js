"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.seedDatabase = seedDatabase;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const db_1 = require("../config/db");
async function seedDatabase() {
    console.log('🌱 Starting database seeding...');
    const client = await db_1.pool.connect();
    try {
        await client.query('BEGIN');
        // 1. Roles
        console.log(' - Seeding roles...');
        const rolesMap = {};
        const rolesList = [
            { name: 'SUPER_ADMIN', desc: 'Complete system access' },
            { name: 'HOSPITAL_ADMIN', desc: 'Hospital operations & management' },
            { name: 'DOCTOR', desc: 'Medical consultations, diagnoses, prescriptions' },
            { name: 'NURSE', desc: 'Ward management, vitals, patient observation' },
            { name: 'RECEPTIONIST', desc: 'Patient registration, appointments, OPD queue' },
            { name: 'PHARMACIST', desc: 'Prescription dispensing, stock management' },
            { name: 'LAB_TECHNICIAN', desc: 'Lab request processing, test result entry' },
            { name: 'ACCOUNTANT', desc: 'Invoices, payments, financial reports' },
            { name: 'PATIENT', desc: 'Patient portal view' },
        ];
        for (const r of rolesList) {
            const res = await client.query(`INSERT INTO roles (name, description) VALUES ($1, $2)
         ON CONFLICT (name) DO UPDATE SET description = EXCLUDED.description
         RETURNING id, name`, [r.name, r.desc]);
            rolesMap[r.name] = res.rows[0].id;
        }
        // Hash default password: Password123!
        const passwordHash = await bcryptjs_1.default.hash('Password123!', 10);
        // 2. Users
        console.log(' - Seeding users...');
        const usersMap = {};
        const usersList = [
            { email: 'admin@hms.com', name: 'Dr. Arthur Pendelton', role: 'SUPER_ADMIN', phone: '+94 77 111 2233' },
            { email: 'hospadmin@hms.com', name: 'Sarah Jenkins', role: 'HOSPITAL_ADMIN', phone: '+94 77 222 3344' },
            { email: 'doctor.cardio@hms.com', name: 'Dr. Sanjeewa Wickramasinghe', role: 'DOCTOR', phone: '+94 77 333 4455' },
            { email: 'doctor.neuro@hms.com', name: 'Dr. Ananya Fernando', role: 'DOCTOR', phone: '+94 77 444 5566' },
            { email: 'doctor.pedia@hms.com', name: 'Dr. Michael Chang', role: 'DOCTOR', phone: '+94 77 555 6677' },
            { email: 'nurse.joy@hms.com', name: 'Nurse Joy Adams', role: 'NURSE', phone: '+94 77 666 7788' },
            { email: 'reception.sam@hms.com', name: 'Sam Perera', role: 'RECEPTIONIST', phone: '+94 77 777 8899' },
            { email: 'pharmacy.linda@hms.com', name: 'Linda Silva', role: 'PHARMACIST', phone: '+94 77 888 9900' },
            { email: 'lab.tech@hms.com', name: 'Kevin De Silva', role: 'LAB_TECHNICIAN', phone: '+94 77 999 0011' },
            { email: 'accountant@hms.com', name: 'Robert Vance', role: 'ACCOUNTANT', phone: '+94 77 101 0101' },
            { email: 'patient.john@hms.com', name: 'John Doe', role: 'PATIENT', phone: '+94 71 234 5678' },
            { email: 'patient.mary@hms.com', name: 'Mary Watson', role: 'PATIENT', phone: '+94 71 987 6543' },
        ];
        for (const u of usersList) {
            const res = await client.query(`INSERT INTO users (email, password_hash, full_name, phone, role_id)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (email) DO UPDATE SET full_name = EXCLUDED.full_name
         RETURNING id, email`, [u.email, passwordHash, u.name, u.phone, rolesMap[u.role]]);
            usersMap[u.email] = res.rows[0].id;
        }
        // 3. Departments
        console.log(' - Seeding departments...');
        const deptsMap = {};
        const deptsList = [
            { code: 'CARD', name: 'Cardiology', desc: 'Heart and vascular care center' },
            { code: 'NEUR', name: 'Neurology', desc: 'Brain, spine, and nervous system specialists' },
            { code: 'PEDI', name: 'Pediatrics', desc: 'Child health and infant care' },
            { code: 'ORTH', name: 'Orthopedics', desc: 'Bone, joint, and trauma center' },
            { code: 'EMER', name: 'Emergency', desc: '24/7 Critical emergency and triage unit' },
            { code: 'GENM', name: 'General Medicine', desc: 'Outpatient consultations and general health' },
        ];
        for (const d of deptsList) {
            const res = await client.query(`INSERT INTO departments (code, name, description)
         VALUES ($1, $2, $3)
         ON CONFLICT (code) DO UPDATE SET name = EXCLUDED.name
         RETURNING id, code`, [d.code, d.name, d.desc]);
            deptsMap[d.code] = res.rows[0].id;
        }
        // 4. Doctors
        console.log(' - Seeding doctors...');
        const doctorsMap = {};
        const doctorsList = [
            {
                user_email: 'doctor.cardio@hms.com',
                code: 'DOC-CARD-001',
                dept: 'CARD',
                spec: 'Interventional Cardiology',
                qual: 'MBBS, MD (Cardiology), FRCP (UK)',
                fee: 4500.00,
                room: 'Room 201, 2nd Floor',
            },
            {
                user_email: 'doctor.neuro@hms.com',
                code: 'DOC-NEUR-002',
                dept: 'NEUR',
                spec: 'Neurology & Stroke Care',
                qual: 'MBBS, MD (Neurology)',
                fee: 5000.00,
                room: 'Room 305, 3rd Floor',
            },
            {
                user_email: 'doctor.pedia@hms.com',
                code: 'DOC-PEDI-003',
                dept: 'PEDI',
                spec: 'Pediatric Care & Neonatology',
                qual: 'MBBS, DCH, MD (Pediatrics)',
                fee: 3500.00,
                room: 'Room 104, 1st Floor',
            },
        ];
        for (const doc of doctorsList) {
            const userId = usersMap[doc.user_email];
            const deptId = deptsMap[doc.dept];
            const res = await client.query(`INSERT INTO doctors (user_id, department_id, doctor_code, specialization, qualification, consultation_fee, room_number)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (doctor_code) DO UPDATE SET specialization = EXCLUDED.specialization
         RETURNING id, doctor_code`, [userId, deptId, doc.code, doc.spec, doc.qual, doc.fee, doc.room]);
            doctorsMap[doc.code] = res.rows[0].id;
            // Assign head doctor
            await client.query(`UPDATE departments SET head_doctor_id = $1 WHERE id = $2`, [res.rows[0].id, deptId]);
        }
        // Doctor schedules (Monday to Friday 09:00 - 16:00)
        for (const docId of Object.values(doctorsMap)) {
            for (let day = 1; day <= 5; day++) {
                await client.query(`INSERT INTO doctor_schedules (doctor_id, day_of_week, start_time, end_time, max_patients)
           VALUES ($1, $2, '09:00:00', '16:00:00', 25)`, [docId, day]);
            }
        }
        // 5. Patients
        console.log(' - Seeding patients...');
        const patientsMap = {};
        const patientsList = [
            {
                num: 'P-2026-00001',
                email: 'patient.john@hms.com',
                name: 'John Doe',
                dob: '1985-06-15',
                gender: 'MALE',
                nic: '198516601234',
                phone: '+94 71 234 5678',
                blood: 'O+',
                allergies: 'Penicillin, Dust',
            },
            {
                num: 'P-2026-00002',
                email: 'patient.mary@hms.com',
                name: 'Mary Watson',
                dob: '1992-11-20',
                gender: 'FEMALE',
                nic: '199262509876',
                phone: '+94 71 987 6543',
                blood: 'A+',
                allergies: 'Latex',
            },
            {
                num: 'P-2026-00003',
                email: null,
                name: 'Kamal Gunaratne',
                dob: '1970-03-08',
                gender: 'MALE',
                nic: '700681234V',
                phone: '+94 77 444 8888',
                blood: 'B+',
                allergies: 'None',
            },
            {
                num: 'P-2026-00004',
                email: null,
                name: 'Sunethra Rajakaruna',
                dob: '1965-09-12',
                gender: 'FEMALE',
                nic: '655259876V',
                phone: '+94 78 555 1212',
                blood: 'AB+',
                allergies: 'Sulfa Drugs',
            },
        ];
        for (const p of patientsList) {
            const userId = p.email ? usersMap[p.email] : null;
            const res = await client.query(`INSERT INTO patients (patient_number, user_id, full_name, dob, gender, nic_passport, phone, email, address, blood_group, allergies)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'No 45, Main Street, Colombo 03', $9, $10)
         ON CONFLICT (patient_number) DO UPDATE SET full_name = EXCLUDED.full_name
         RETURNING id, patient_number`, [p.num, userId, p.name, p.dob, p.gender, p.nic, p.phone, p.email, p.blood, p.allergies]);
            patientsMap[p.num] = res.rows[0].id;
            // Add medical history
            await client.query(`INSERT INTO medical_histories (patient_id, condition_name, diagnosed_date, notes, status)
         VALUES ($1, 'Hypertension', '2021-04-10', 'Managed with Antihypertensives', 'ACTIVE')`, [res.rows[0].id]);
            // Add patient insurance
            await client.query(`INSERT INTO patient_insurance (patient_id, provider_name, policy_number, coverage_amount, valid_until, status)
         VALUES ($1, 'Ceylinco Healthcare Ltd', 'INS-9920412', 1500000.00, '2027-12-31', 'ACTIVE')`, [res.rows[0].id]);
        }
        // 6. Wards, Rooms & Beds
        console.log(' - Seeding wards, rooms & beds...');
        const wardsList = [
            { code: 'WARD-GEN-A', name: 'General Male Ward A', bld: 'Main Building', flr: 'Floor 1', type: 'GENERAL', cap: 10 },
            { code: 'WARD-ICU-B', name: 'Intensive Care Unit (ICU)', bld: 'Tower B', flr: 'Floor 3', type: 'ICU', cap: 6 },
            { code: 'WARD-PRIV-C', name: 'Private Suites Ward C', bld: 'Main Building', flr: 'Floor 4', type: 'PRIVATE', cap: 8 },
        ];
        const bedsMap = {};
        const roomsMap = {};
        for (const w of wardsList) {
            const wardRes = await client.query(`INSERT INTO wards (code, name, building, floor, ward_type, capacity)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (code) DO UPDATE SET name = EXCLUDED.name
         RETURNING id, code`, [w.code, w.name, w.bld, w.flr, w.type, w.cap]);
            const wardId = wardRes.rows[0].id;
            for (let r = 1; r <= 3; r++) {
                const roomNum = `R-${w.code.split('-')[1]}-${100 + r}`;
                const roomRes = await client.query(`INSERT INTO rooms (ward_id, room_number, room_type, charge_per_day)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (ward_id, room_number) DO UPDATE SET charge_per_day = EXCLUDED.charge_per_day
           RETURNING id, room_number`, [wardId, roomNum, w.type === 'ICU' ? 'ICU_ISOLATION' : 'DELUXE', w.type === 'ICU' ? 25000 : 8500]);
                const roomId = roomRes.rows[0].id;
                roomsMap[roomNum] = roomId;
                for (let b = 1; b <= 2; b++) {
                    const bedNum = `BED-${roomNum}-${b}`;
                    const bedStatus = (r === 1 && b === 1) ? 'OCCUPIED' : (r === 2 && b === 1) ? 'CLEANING' : 'AVAILABLE';
                    const bedRes = await client.query(`INSERT INTO beds (room_id, bed_number, status)
             VALUES ($1, $2, $3)
             ON CONFLICT (room_id, bed_number) DO UPDATE SET status = EXCLUDED.status
             RETURNING id, bed_number`, [roomId, bedNum, bedStatus]);
                    bedsMap[bedNum] = bedRes.rows[0].id;
                }
            }
        }
        // 7. Appointments & OPD Queue
        console.log(' - Seeding appointments & OPD queue...');
        const apptRes = await client.query(`INSERT INTO appointments (appointment_number, patient_id, doctor_id, department_id, appointment_date, priority, status, reason)
       VALUES ('APP-2026-001', $1, $2, $3, CURRENT_TIMESTAMP + INTERVAL '2 hours', 'NORMAL', 'CHECKED_IN', 'Routine cardiac follow-up and ECG evaluation')
       RETURNING id`, [patientsMap['P-2026-00001'], doctorsMap['DOC-CARD-001'], deptsMap['CARD']]);
        const apptId = apptRes.rows[0].id;
        await client.query(`INSERT INTO opd_queue (token_number, patient_id, doctor_id, appointment_id, queue_date, priority, status)
       VALUES (101, $1, $2, $3, CURRENT_DATE, 'NORMAL', 'WAITING')`, [patientsMap['P-2026-00001'], doctorsMap['DOC-CARD-001'], apptId]);
        // 8. Consultations, Diagnoses & Prescriptions
        console.log(' - Seeding consultations & prescriptions...');
        const consultRes = await client.query(`INSERT INTO consultations (appointment_id, patient_id, doctor_id, chief_complaint, symptoms, vitals_json, physical_exam, diagnosis, treatment_plan, doctor_notes, follow_up_date)
       VALUES (
         $1, $2, $3,
         'Chest discomfort and dyspnea on exertion',
         'Shortness of breath, mild dizziness, occasional palpitations',
         '{"blood_pressure": "135/85", "pulse_rate": "78", "temperature": "36.8", "weight": "74", "oxygen_sat": "98"}',
         'Heart sounds S1 S2 normal. Mild systolic murmur over apex.',
         'Mild Coronary Artery Disease & Primary Hypertension',
         'Start ACE inhibitors, statin therapy, dietary salt restriction, exercise 30 mins daily',
         'Patient counselled on lifestyle modifications and strict drug compliance.',
         CURRENT_DATE + INTERVAL '30 days'
       ) RETURNING id`, [apptId, patientsMap['P-2026-00001'], doctorsMap['DOC-CARD-001']]);
        const consultId = consultRes.rows[0].id;
        // 9. Lab Categories & Test Types
        console.log(' - Seeding laboratory catalog...');
        const labCatRes = await client.query(`INSERT INTO lab_test_categories (name, description)
       VALUES ('Hematology & Biochemistry', 'Blood counts, lipids, renal and liver function panels')
       ON CONFLICT (name) DO UPDATE SET description = EXCLUDED.description
       RETURNING id`);
        const labCatId = labCatRes.rows[0].id;
        const labTests = [
            { code: 'LAB-CBC', name: 'Full Blood Count (FBC/CBC)', price: 1800.00, sample: 'BLOOD', ref: '4.5 - 11.0 10^3/uL', unit: '10^3/uL' },
            { code: 'LAB-LIPID', name: 'Lipid Profile Panel', price: 3200.00, sample: 'BLOOD', ref: '< 200 mg/dL', unit: 'mg/dL' },
            { code: 'LAB-ECG', name: '12-Lead Electrocardiogram (ECG)', price: 2500.00, sample: 'SWAB', ref: 'Normal Sinus Rhythm', unit: 'mV' },
            { code: 'LAB-XR-CHEST', name: 'Chest X-Ray PA View', price: 4000.00, sample: 'TISSUE', ref: 'Clear Lung Fields', unit: 'PA' },
        ];
        const labTestMap = {};
        for (const lt of labTests) {
            const res = await client.query(`INSERT INTO lab_test_types (category_id, code, name, price, sample_type, reference_range, unit)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (code) DO UPDATE SET price = EXCLUDED.price
         RETURNING id, code`, [labCatId, lt.code, lt.name, lt.price, lt.sample, lt.ref, lt.unit]);
            labTestMap[lt.code] = res.rows[0].id;
        }
        // Seed Lab Request & Results
        const labReqRes = await client.query(`INSERT INTO lab_requests (request_number, patient_id, doctor_id, consultation_id, priority, status)
       VALUES ('LR-2026-00089', $1, $2, $3, 'URGENT', 'COMPLETED')
       RETURNING id`, [patientsMap['P-2026-00001'], doctorsMap['DOC-CARD-001'], consultId]);
        const labReqId = labReqRes.rows[0].id;
        await client.query(`INSERT INTO lab_results (lab_request_id, test_type_id, result_value, reference_range, unit, is_abnormal, remarks, verified_by_id, verified_at)
       VALUES ($1, $2, '235.0', '< 200 mg/dL', 'mg/dL', true, 'Elevated total cholesterol levels detected.', $3, CURRENT_TIMESTAMP)`, [labReqId, labTestMap['LAB-LIPID'], usersMap['lab.tech@hms.com']]);
        // 10. Pharmacy & Suppliers
        console.log(' - Seeding pharmacy & medicines...');
        const supRes = await client.query(`INSERT INTO suppliers (name, contact_person, phone, email, address)
       VALUES ('State Pharmaceuticals Corporation (SPC)', 'Dhammika Silva', '+94 11 234 5678', 'sales@spc.lk', 'Colombo 01')
       RETURNING id`);
        const supId = supRes.rows[0].id;
        const medicinesList = [
            { code: 'MED-ATOR-20', name: 'Atorvastatin 20mg', gen: 'Atorvastatin', cat: 'CARDIOVASCULAR', price: 45.00 },
            { code: 'MED-AMOX-500', name: 'Amoxicillin 500mg', gen: 'Amoxicillin', cat: 'ANTIBIOTICS', price: 25.00 },
            { code: 'MED-PARA-500', name: 'Paracetamol 500mg', gen: 'Paracetamol', cat: 'ANALGESICS', price: 5.00 },
            { code: 'MED-OMEP-20', name: 'Omeprazole 20mg', gen: 'Omeprazole', cat: 'GASTROENTEROLOGY', price: 30.00 },
        ];
        const medMap = {};
        for (const m of medicinesList) {
            const res = await client.query(`INSERT INTO medicines (code, name, generic_name, category, manufacturer, unit_price, min_stock_level)
         VALUES ($1, $2, $3, $4, 'SPC Lanka', $5, 50)
         ON CONFLICT (code) DO UPDATE SET unit_price = EXCLUDED.unit_price
         RETURNING id, code`, [m.code, m.name, m.gen, m.cat, m.price]);
            medMap[m.code] = res.rows[0].id;
            // Seed batch
            await client.query(`INSERT INTO medicine_batches (medicine_id, batch_number, quantity, expiry_date, purchase_price)
         VALUES ($1, 'BATCH-2026-A', 500, CURRENT_DATE + INTERVAL '365 days', $2)`, [res.rows[0].id, m.price * 0.7]);
        }
        // Prescription
        const rxRes = await client.query(`INSERT INTO prescriptions (prescription_number, consultation_id, patient_id, doctor_id, status, instructions)
       VALUES ('RX-2026-00412', $1, $2, $3, 'DISPENSED', 'Take Atorvastatin after dinner daily for 30 days')
       RETURNING id`, [consultId, patientsMap['P-2026-00001'], doctorsMap['DOC-CARD-001']]);
        const rxId = rxRes.rows[0].id;
        await client.query(`INSERT INTO prescription_items (prescription_id, medicine_id, dosage, frequency, duration_days, quantity, status)
       VALUES ($1, $2, '20mg', 'Once Daily (Night)', 30, 30, 'DISPENSED')`, [rxId, medMap['MED-ATOR-20']]);
        // 11. Admissions & Emergency Cases
        console.log(' - Seeding inpatient admissions & emergency cases...');
        const firstBedId = Object.values(bedsMap)[0];
        const firstRoomId = Object.values(roomsMap)[0];
        const wardRes = await client.query(`SELECT id FROM wards LIMIT 1`);
        const wardId = wardRes.rows[0].id;
        await client.query(`INSERT INTO admissions (admission_number, patient_id, doctor_id, ward_id, room_id, bed_id, admission_date, admission_reason, initial_diagnosis, status)
       VALUES ('ADM-2026-00045', $1, $2, $3, $4, $5, CURRENT_TIMESTAMP - INTERVAL '2 days', 'Acute Exacerbation of Asthma', 'Bronchial Asthma Severe', 'ADMITTED')`, [patientsMap['P-2026-00002'], doctorsMap['DOC-PEDI-003'], wardId, firstRoomId, firstBedId]);
        await client.query(`INSERT INTO emergency_cases (emergency_number, patient_id, triage_level, chief_complaint, vitals_json, assigned_doctor_id, status)
       VALUES ('EMR-2026-00012', $1, 'CRITICAL', 'Acute retrosternal chest pain radiating to left arm', '{"bp":"90/60","hr":"110","spo2":"92"}', $2, 'UNDER_TREATMENT')`, [patientsMap['P-2026-00003'], doctorsMap['DOC-CARD-001']]);
        // 12. Billing & Invoices
        console.log(' - Seeding services, invoices & payments...');
        const servRes = await client.query(`INSERT INTO services (code, name, category, price)
       VALUES ('SRV-CONS-CARD', 'Specialist Doctor Consultation', 'CONSULTATION', 4500.00)
       ON CONFLICT (code) DO UPDATE SET price = EXCLUDED.price
       RETURNING id`);
        const invRes = await client.query(`INSERT INTO invoices (invoice_number, patient_id, total_amount, discount_amount, tax_amount, net_amount, paid_amount, due_amount, status)
       VALUES ('INV-2026-00891', $1, 10200.00, 200.00, 0.00, 10000.00, 10000.00, 0.00, 'PAID')
       RETURNING id`, [patientsMap['P-2026-00001']]);
        const invId = invRes.rows[0].id;
        await client.query(`INSERT INTO invoice_items (invoice_id, service_id, description, quantity, unit_price, total_price)
       VALUES
         ($1, $2, 'Cardiology Consultation Fee', 1, 4500.00, 4500.00),
         ($1, null, 'Lipid Profile Test', 1, 3200.00, 3200.00),
         ($1, null, 'Atorvastatin 20mg (30 Tablets)', 1, 2500.00, 2500.00)`, [invId, servRes.rows[0].id]);
        await client.query(`INSERT INTO payments (payment_number, invoice_id, amount, payment_method, reference_number, received_by_id)
       VALUES ('PAY-2026-00512', $1, 10000.00, 'CARD', 'VISA-7781-9921', $2)`, [invId, usersMap['accountant@hms.com']]);
        // 13. Notifications & Audit Logs
        console.log(' - Seeding notifications & audit logs...');
        await client.query(`INSERT INTO notifications (user_id, title, message, type)
       VALUES
         ($1, 'New Consultation Assigned', 'Patient John Doe (P-2026-00001) checked in for consultation', 'APPOINTMENT'),
         ($2, 'Low Stock Alert', 'Medicine Atorvastatin 20mg stock is near minimum threshold', 'INVENTORY_LOW'),
         (null, 'Emergency Case Alert', 'CRITICAL Triage patient admitted to ER Bay 1', 'EMERGENCY')`, [usersMap['doctor.cardio@hms.com'], usersMap['pharmacy.linda@hms.com']]);
        await client.query(`INSERT INTO audit_logs (user_id, user_email, action, module, record_id, description, ip_address)
       VALUES
         ($1, 'admin@hms.com', 'SYSTEM_INITIALIZATION', 'SYSTEM', 'SYS-001', 'HMS enterprise database seeded successfully', '127.0.0.1'),
         ($2, 'doctor.cardio@hms.com', 'CREATE_CONSULTATION', 'CONSULTATION', consultId, 'Consultation recorded for patient P-2026-00001', '127.0.0.1')`, [usersMap['admin@hms.com'], usersMap['doctor.cardio@hms.com']]);
        await client.query('COMMIT');
        console.log('✅ Database seeded successfully!');
    }
    catch (error) {
        await client.query('ROLLBACK');
        console.error('❌ Seeding error:', error);
        throw error;
    }
    finally {
        client.release();
    }
}
if (require.main === module) {
    seedDatabase()
        .then(() => {
        console.log('🚀 Seed script finished.');
        process.exit(0);
    })
        .catch((err) => {
        console.error('💥 Seed script failed:', err);
        process.exit(1);
    });
}
