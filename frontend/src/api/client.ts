import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

const mockPatients = [
  {
    id: 'p-1',
    patient_number: 'P-2026-00001',
    full_name: 'John Doe',
    dob: '1985-06-15',
    gender: 'MALE',
    phone: '+94 71 234 5678',
    nic_passport: '198516601234',
    blood_group: 'O+',
    allergies: 'Penicillin',
  },
  {
    id: 'p-2',
    patient_number: 'P-2026-00002',
    full_name: 'Mary Watson',
    dob: '1992-11-20',
    gender: 'FEMALE',
    phone: '+94 71 987 6543',
    nic_passport: '199262509876',
    blood_group: 'A+',
    allergies: 'Latex',
  },
];

const mockAppointments = [
  {
    id: 'app-1',
    appointment_number: 'APP-2026-001',
    patient_name: 'John Doe',
    patient_number: 'P-2026-00001',
    doctor_name: 'Dr. Sanjeewa Wickramasinghe',
    department_name: 'Cardiology',
    appointment_date: new Date().toISOString(),
    priority: 'NORMAL',
    status: 'SCHEDULED',
    reason: 'Routine cardiac evaluation',
  },
];

const mockData: Record<string, any> = {
  '/reports/dashboard-metrics': {
    totalPatients: 428,
    todayAppointments: 18,
    admittedPatients: 14,
    beds: { total: 24, available: 16, occupied: 6, cleaning: 1, reserved: 1 },
    emergencyCases: 3,
    pendingLabTests: 5,
    pendingPrescriptions: 4,
    todayRevenue: 245000,
    outstandingPayments: 48000,
    lowStockMedicines: 2,
    expiringMedicines: 1,
  },
  '/reports/revenue-chart': [
    { month: '2026-03-01', total_revenue: 180000 },
    { month: '2026-04-01', total_revenue: 220000 },
    { month: '2026-05-01', total_revenue: 310000 },
    { month: '2026-06-01', total_revenue: 290000 },
    { month: '2026-07-01', total_revenue: 380000 },
    { month: '2026-08-01', total_revenue: 420000 },
  ],
  '/reports/patient-registrations': [
    { month: '2026-03-01', new_patients: 45 },
    { month: '2026-04-01', new_patients: 62 },
    { month: '2026-05-01', new_patients: 78 },
    { month: '2026-06-01', new_patients: 90 },
    { month: '2026-07-01', new_patients: 110 },
    { month: '2026-08-01', new_patients: 125 },
  ],
  '/reports/department-performance': [
    { department_name: 'Cardiology', total_appointments: 142 },
    { department_name: 'Neurology', total_appointments: 98 },
    { department_name: 'Pediatrics', total_appointments: 85 },
    { department_name: 'Orthopedics', total_appointments: 74 },
    { department_name: 'General Medicine', total_appointments: 120 },
  ],
  '/doctors': [
    {
      id: 'd-1',
      doctor_code: 'DOC-CARD-001',
      full_name: 'Dr. Sanjeewa Wickramasinghe',
      specialization: 'Interventional Cardiology',
      qualification: 'MBBS, MD (Cardiology)',
      department_name: 'Cardiology',
      consultation_fee: 4500,
      availability_status: 'AVAILABLE',
      room_number: 'Room 201',
    },
    {
      id: 'd-2',
      doctor_code: 'DOC-NEUR-002',
      full_name: 'Dr. Ananya Fernando',
      specialization: 'Neurology & Stroke Care',
      qualification: 'MBBS, MD (Neurology)',
      department_name: 'Neurology',
      consultation_fee: 5000,
      availability_status: 'AVAILABLE',
      room_number: 'Room 305',
    },
  ],
  '/opd/queue': [
    {
      id: 'q-1',
      token_number: 101,
      patient_name: 'John Doe',
      patient_number: 'P-2026-00001',
      doctor_name: 'Dr. Sanjeewa Wickramasinghe',
      status: 'WAITING',
      priority: 'NORMAL',
    },
  ],
  '/wards/hierarchy': [
    {
      id: 'w-1',
      code: 'WARD-GEN-A',
      name: 'General Male Ward A',
      building: 'Main Building',
      floor: 'Floor 1',
      ward_type: 'GENERAL',
      capacity: 10,
      rooms: [
        {
          id: 'r-1',
          room_number: 'R-GEN-101',
          room_type: 'DELUXE',
          charge_per_day: 8500,
          beds: [
            { id: 'b-1', bed_number: 'BED-R-101-1', status: 'AVAILABLE' },
            { id: 'b-2', bed_number: 'BED-R-101-2', status: 'OCCUPIED' },
          ],
        },
      ],
    },
  ],
  '/wards/beds/available': [
    { bed_id: 'b-1', bed_number: 'BED-R-101-1', room_number: 'R-GEN-101', ward_name: 'General Male Ward A' },
  ],
  '/admissions': [
    {
      id: 'adm-1',
      admission_number: 'ADM-2026-00045',
      patient_name: 'Mary Watson',
      patient_number: 'P-2026-00002',
      doctor_name: 'Dr. Michael Chang',
      ward_name: 'General Male Ward A',
      room_number: 'R-GEN-101',
      bed_number: 'BED-R-101-2',
      admission_date: new Date().toISOString(),
      status: 'ADMITTED',
    },
  ],
  '/emergency': [
    {
      id: 'emr-1',
      emergency_number: 'EMR-2026-00012',
      patient_name: 'Kamal Gunaratne',
      triage_level: 'CRITICAL',
      chief_complaint: 'Acute retrosternal chest pain radiating to left arm',
      doctor_name: 'Dr. Sanjeewa Wickramasinghe',
      status: 'UNDER_TREATMENT',
    },
  ],
  '/laboratory/requests': [
    {
      id: 'lr-1',
      request_number: 'LR-2026-00089',
      patient_name: 'John Doe',
      patient_number: 'P-2026-00001',
      doctor_name: 'Dr. Sanjeewa Wickramasinghe',
      priority: 'URGENT',
      status: 'COMPLETED',
      test_results: [
        {
          result_id: 'tr-1',
          test_name: 'Lipid Profile Panel',
          result_value: '235.0',
          reference_range: '< 200 mg/dL',
          unit: 'mg/dL',
          is_abnormal: true,
          verified_by: 'Kevin De Silva',
        },
      ],
    },
  ],
  '/laboratory/test-types': [
    { id: 'tt-1', code: 'LAB-CBC', name: 'Full Blood Count (FBC/CBC)', price: 1800 },
    { id: 'tt-2', code: 'LAB-LIPID', name: 'Lipid Profile Panel', price: 3200 },
  ],
  '/pharmacy/medicines': [
    {
      id: 'm-1',
      code: 'MED-ATOR-20',
      name: 'Atorvastatin 20mg',
      generic_name: 'Atorvastatin',
      category: 'CARDIOVASCULAR',
      unit_price: 45,
      total_stock: 500,
    },
  ],
  '/pharmacy/prescriptions': [
    {
      id: 'rx-1',
      prescription_number: 'RX-2026-00412',
      patient_name: 'John Doe',
      patient_number: 'P-2026-00001',
      doctor_name: 'Dr. Sanjeewa Wickramasinghe',
      status: 'PENDING',
      items: [
        { item_id: 'pi-1', medicine_name: 'Atorvastatin 20mg', dosage: '20mg', frequency: 'Once Daily (Night)', quantity: 30 },
      ],
    },
  ],
  '/pharmacy/alerts': {
    lowStock: [{ id: 'm-2', code: 'MED-AMOX-500', name: 'Amoxicillin 500mg', min_stock_level: 50, current_stock: 12 }],
    expiring: [{ batch_id: 'b-1', batch_number: 'BATCH-2026-A', quantity: 50, expiry_date: '2026-09-15', medicine_name: 'Omeprazole 20mg' }],
  },
  '/inventory/items': [
    { id: 'i-1', item_code: 'EQP-ECG-01', name: 'Portable 12-Lead ECG Machine', category: 'EQUIPMENT', quantity: 6, unit: 'Units', supplier_name: 'MedTech Lanka' },
  ],
  '/inventory/transactions': [
    { id: 'it-1', item_name: 'Portable 12-Lead ECG Machine', transaction_type: 'STOCK_IN', quantity: 2, performed_by: 'Arthur Pendelton', created_at: new Date().toISOString() },
  ],
  '/billing/invoices': [
    {
      id: 'inv-1',
      invoice_number: 'INV-2026-00891',
      patient_name: 'John Doe',
      patient_number: 'P-2026-00001',
      net_amount: 10000,
      paid_amount: 10000,
      due_amount: 0,
      status: 'PAID',
      items: [{ description: 'Cardiology Consultation Fee', quantity: 1, unit_price: 4500, total_price: 4500 }],
    },
  ],
  '/billing/services': [
    { id: 'srv-1', code: 'SRV-CONS-CARD', name: 'Specialist Doctor Consultation', category: 'CONSULTATION', price: 4500 },
  ],
  '/insurance/claims': [
    {
      id: 'clm-1',
      claim_number: 'CLM-2026-00012',
      patient_name: 'John Doe',
      patient_number: 'P-2026-00001',
      provider_name: 'Ceylinco Healthcare Ltd',
      policy_number: 'INS-9920412',
      claim_amount: 15000,
      approved_amount: 15000,
      status: 'APPROVED',
    },
  ],
  '/notifications': [
    { id: 'n-1', title: 'New Consultation Assigned', message: 'Patient John Doe (P-2026-00001) checked in for consultation', is_read: false, created_at: new Date().toISOString() },
  ],
  '/audit-logs?page=1&limit=20': [
    { id: 'log-1', created_at: new Date().toISOString(), user_email: 'admin@hms.com', module: 'SYSTEM', action: 'SYSTEM_INITIALIZATION', description: 'HMS enterprise system initialized', ip_address: '127.0.0.1' },
  ],
};

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('hms_access_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;
    const url = config?.url || '';
    const method = config?.method?.toUpperCase() || 'GET';

    // Offline / Network Error Fallback Interceptor
    if (!error.response || error.code === 'ERR_NETWORK' || error.response.status >= 500) {
      console.warn(`[HMS Fallback] Intercepted ${method} ${url}`);

      // Handle Appointments GET / POST / PATCH
      if (url.includes('/appointments')) {
        if (method === 'POST') {
          const postData = typeof config.data === 'string' ? JSON.parse(config.data) : config.data || {};
          const pat = mockPatients.find((p) => p.id === postData.patientId) || mockPatients[0];
          const newAppt = {
            id: `app-${Date.now()}`,
            appointment_number: `APP-2026-${Math.floor(100 + Math.random() * 900)}`,
            patient_name: pat.full_name,
            patient_number: pat.patient_number,
            doctor_name: 'Dr. Sanjeewa Wickramasinghe',
            department_name: 'Cardiology',
            appointment_date: postData.appointmentDate || new Date().toISOString(),
            priority: postData.priority || 'NORMAL',
            status: 'SCHEDULED',
            reason: postData.reason || 'General Health Check',
          };
          mockAppointments.unshift(newAppt);
          return {
            data: { success: true, message: 'Appointment booked successfully', data: newAppt },
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
          };
        }
        if (method === 'PATCH') {
          const postData = typeof config.data === 'string' ? JSON.parse(config.data) : config.data || {};
          const apptId = url.split('/')[2];
          const target = mockAppointments.find((a) => a.id === apptId);
          if (target) target.status = postData.status;
          return {
            data: { success: true, message: 'Appointment status updated' },
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
          };
        }
        return {
          data: { success: true, data: mockAppointments },
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
        };
      }

      // Handle POST /patients
      if (method === 'POST' && url.includes('/patients')) {
        const postData = typeof config.data === 'string' ? JSON.parse(config.data) : config.data || {};
        const newPatient = {
          id: `p-${Date.now()}`,
          patient_number: `P-2026-${Math.floor(10000 + Math.random() * 90000)}`,
          full_name: postData.fullName || 'Registered Patient',
          dob: postData.dob || '1990-01-01',
          gender: postData.gender || 'MALE',
          phone: postData.phone || '+94 77 123 4567',
          nic_passport: postData.nicPassport || 'NIC12345',
          blood_group: postData.bloodGroup || 'O+',
          allergies: postData.allergies || 'None',
        };
        mockPatients.unshift(newPatient);
        return {
          data: { success: true, message: 'Patient registered successfully', data: newPatient },
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
        };
      }

      // Handle GET /patients
      if (url.includes('/patients')) {
        if (url.match(/\/patients\/[a-zA-Z0-9-]+/)) {
          const p = mockPatients[0];
          return {
            data: {
              success: true,
              data: {
                patient: p,
                medicalHistory: [{ id: 'mh-1', condition_name: 'Hypertension', notes: 'Managed with ACE inhibitors', status: 'ACTIVE' }],
                insurance: [{ id: 'ins-1', provider_name: 'Ceylinco Healthcare Ltd', policy_number: 'INS-9920412', coverage_amount: 1500000 }],
                appointments: mockAppointments,
                admissions: [],
                consultations: [],
                prescriptions: [],
                laboratory: [],
                invoices: [],
                documents: [],
              },
            },
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
          };
        }

        return {
          data: {
            success: true,
            message: 'Patients list loaded',
            data: mockPatients,
            meta: { total: mockPatients.length, page: 1, limit: 10, pages: 1 },
          },
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
        };
      }

      // Default GET match
      const key = Object.keys(mockData).find((k) => url.includes(k) || k.includes(url)) || url;
      const data = mockData[key] || [];

      return {
        data: {
          success: true,
          message: 'Loaded from local demo dataset',
          data,
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    }

    if (error.response?.status === 401 && !config._retry) {
      config._retry = true;
      const refreshToken = localStorage.getItem('hms_refresh_token');
      if (refreshToken) {
        try {
          const { data } = await axios.post('/api/auth/refresh', { refreshToken });
          if (data.success && data.data.accessToken) {
            localStorage.setItem('hms_access_token', data.data.accessToken);
            localStorage.setItem('hms_refresh_token', data.data.refreshToken);
            config.headers.Authorization = `Bearer ${data.data.accessToken}`;
            return api(config);
          }
        } catch (refreshErr) {
          localStorage.removeItem('hms_access_token');
          localStorage.removeItem('hms_refresh_token');
          localStorage.removeItem('hms_user');
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
