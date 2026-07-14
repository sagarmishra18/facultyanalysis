/**
 * FPMS - Initial Master Data & Demo Credentials
 */
const FPMS_DATA = {
  credentials: {
    faculty: [
      { email: 'faculty@demo.com', password: 'faculty123', facultyId: 'FAC001' },
      { email: 'priya.sharma@demo.com', password: 'faculty123', facultyId: 'FAC002' },
      { email: 'amit.verma@demo.com', password: 'faculty123', facultyId: 'FAC003' }
    ],
    hod: [
      { email: 'hod@demo.com', password: 'hod123', hodId: 'HOD001', departmentId: 'DEPT001' }
    ]
  },

  academicSessions: [
    { id: 'SES2024', name: '2024-25', startDate: '2024-07-01', endDate: '2025-06-30', active: true },
    { id: 'SES2023', name: '2023-24', startDate: '2023-07-01', endDate: '2024-06-30', active: false }
  ],

  departments: [
    { id: 'DEPT001', name: 'Computer Science & Engineering', code: 'CSE' },
    { id: 'DEPT002', name: 'Electronics & Communication', code: 'ECE' },
    { id: 'DEPT003', name: 'Mechanical Engineering', code: 'ME' }
  ],

  designations: [
    { id: 'DES001', name: 'Professor', level: 1 },
    { id: 'DES002', name: 'Associate Professor', level: 2 },
    { id: 'DES003', name: 'Assistant Professor', level: 3 },
    { id: 'DES004', name: 'Lecturer', level: 4 }
  ],

  grades: [
    { id: 'GRD001', name: 'Outstanding', minScore: 90, maxScore: 100, description: 'Exceptional performance' },
    { id: 'GRD002', name: 'Excellent', minScore: 75, maxScore: 89, description: 'Above expectations' },
    { id: 'GRD003', name: 'Good', minScore: 60, maxScore: 74, description: 'Meets expectations' },
    { id: 'GRD004', name: 'Satisfactory', minScore: 50, maxScore: 59, description: 'Acceptable performance' },
    { id: 'GRD005', name: 'Needs Improvement', minScore: 0, maxScore: 49, description: 'Below expectations' }
  ],

  performanceParameters: [
    { id: 'P001', category: 'A', part: 'Teaching & Learning', name: 'Course Delivery & Pedagogy', maxMarks: 20, weight: 1, facultyEditable: true },
    { id: 'P002', category: 'A', part: 'Teaching & Learning', name: 'Innovative Teaching Methods', maxMarks: 15, weight: 1, facultyEditable: true },
    { id: 'P003', category: 'A', part: 'Teaching & Learning', name: 'Pass Percentage (ERP)', maxMarks: 15, weight: 1, facultyEditable: false, erpField: 'passPercentage' },
    { id: 'P004', category: 'A', part: 'Teaching & Learning', name: 'Student Feedback (ERP)', maxMarks: 15, weight: 1, facultyEditable: false, erpField: 'studentFeedback' },
    { id: 'P005', category: 'B', part: 'Research & Development', name: 'Research Publications', maxMarks: 25, weight: 1.2, facultyEditable: true },
    { id: 'P006', category: 'B', part: 'Research & Development', name: 'Research Publication Count (ERP)', maxMarks: 15, weight: 1, facultyEditable: false, erpField: 'researchPublicationCount' },
    { id: 'P007', category: 'B', part: 'Research & Development', name: 'Funded Projects & Grants', maxMarks: 20, weight: 1, facultyEditable: true },
    { id: 'P008', category: 'C', part: 'Extension & Administration', name: 'Seminar Conducted (ERP)', maxMarks: 10, weight: 1, facultyEditable: false, erpField: 'seminarConducted' },
    { id: 'P009', category: 'C', part: 'Extension & Administration', name: 'University Evaluation Activity (ERP)', maxMarks: 10, weight: 1, facultyEditable: false, erpField: 'universityEvaluation' },
    { id: 'P010', category: 'C', part: 'Extension & Administration', name: 'Workshop Attendance (ERP)', maxMarks: 10, weight: 1, facultyEditable: false, erpField: 'workshopAttendance' },
    { id: 'P011', category: 'C', part: 'Extension & Administration', name: 'Departmental Responsibilities', maxMarks: 15, weight: 1, facultyEditable: true },
    { id: 'P012', category: 'D', part: 'Professional Development', name: 'ERP/LMS Usage (ERP)', maxMarks: 10, weight: 1, facultyEditable: false, erpField: 'erpLmsUsage' },
    { id: 'P013', category: 'D', part: 'Professional Development', name: 'Professional Development Activities', maxMarks: 15, weight: 1, facultyEditable: true },
    { id: 'P014', category: 'D', part: 'Professional Development', name: 'Self Assessment & Goals', maxMarks: 20, weight: 1, facultyEditable: true }
  ],

  faculty: [
    {
      id: 'FAC001',
      employeeId: 'EMP-2021-0142',
      name: 'Dr. Rajesh Kumar',
      email: 'faculty@demo.com',
      phone: '+91 98765 43210',
      departmentId: 'DEPT001',
      designationId: 'DES001',
      joiningDate: '2015-08-01',
      qualification: 'Ph.D. Computer Science',
      specialization: 'Machine Learning & AI',
      photo: null
    },
    {
      id: 'FAC002',
      employeeId: 'EMP-2022-0087',
      name: 'Dr. Priya Sharma',
      email: 'priya.sharma@demo.com',
      phone: '+91 98765 43211',
      departmentId: 'DEPT001',
      designationId: 'DES002',
      joiningDate: '2018-07-15',
      qualification: 'Ph.D. Data Science',
      specialization: 'Big Data Analytics',
      photo: null
    },
    {
      id: 'FAC003',
      employeeId: 'EMP-2023-0034',
      name: 'Mr. Amit Verma',
      email: 'amit.verma@demo.com',
      phone: '+91 98765 43212',
      departmentId: 'DEPT001',
      designationId: 'DES003',
      joiningDate: '2020-01-10',
      qualification: 'M.Tech. CSE',
      specialization: 'Software Engineering',
      photo: null
    }
  ],

  erpData: {
    FAC001: {
      passPercentage: 92.5,
      studentFeedback: 4.3,
      seminarConducted: 6,
      universityEvaluation: 4,
      erpLmsUsage: 88,
      workshopAttendance: 5,
      researchPublicationCount: 8
    },
    FAC002: {
      passPercentage: 88.0,
      studentFeedback: 4.1,
      seminarConducted: 4,
      universityEvaluation: 3,
      erpLmsUsage: 75,
      workshopAttendance: 3,
      researchPublicationCount: 5
    },
    FAC003: {
      passPercentage: 85.5,
      studentFeedback: 3.9,
      seminarConducted: 2,
      universityEvaluation: 2,
      erpLmsUsage: 70,
      workshopAttendance: 4,
      researchPublicationCount: 2
    }
  },

  workflowStatuses: {
    DRAFT: 'draft',
    SUBMITTED: 'submitted',
    PENDING_REVIEW: 'pending_review',
    APPROVED: 'approved',
    REJECTED: 'rejected',
    RETURNED: 'returned'
  },

  statusLabels: {
    draft: { label: 'Draft', class: 'secondary', icon: 'bi-pencil' },
    submitted: { label: 'Submitted', class: 'info', icon: 'bi-send' },
    pending_review: { label: 'Pending HoD Review', class: 'warning', icon: 'bi-hourglass-split' },
    approved: { label: 'Approved', class: 'success', icon: 'bi-check-circle' },
    rejected: { label: 'Rejected', class: 'danger', icon: 'bi-x-circle' },
    returned: { label: 'Returned for Correction', class: 'orange', icon: 'bi-arrow-return-left' }
  }
};

/**
 * Create empty appraisal template for a faculty member
 */
function createEmptyAppraisal(facultyId, sessionId) {
  const faculty = FPMS_DATA.faculty.find(f => f.id === facultyId);
  const erp = FPMS_DATA.erpData[facultyId] || {};
  const facultyFields = {};
  const erpFields = {};

  FPMS_DATA.performanceParameters.forEach(p => {
    if (p.erpField) {
      erpFields[p.id] = { value: erp[p.erpField] ?? 0, verified: false };
    } else {
      facultyFields[p.id] = { value: '', remarks: '' };
    }
  });

  return {
    id: `APR-${facultyId}-${sessionId}`,
    facultyId,
    sessionId,
    status: 'draft',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    submittedAt: null,
    reviewedAt: null,
    partA: {
      coursesHandled: '',
      teachingHours: '',
      innovativeMethods: '',
      facultyFields: Object.fromEntries(
        Object.entries(facultyFields).filter(([k]) => ['P001', 'P002'].includes(k))
      )
    },
    partB: {
      publications: '',
      projects: '',
      patents: '',
      facultyFields: Object.fromEntries(
        Object.entries(facultyFields).filter(([k]) => ['P005', 'P007'].includes(k))
      )
    },
    partC: {
      extensionActivities: '',
      adminDuties: '',
      facultyFields: Object.fromEntries(
        Object.entries(facultyFields).filter(([k]) => ['P011'].includes(k))
      )
    },
    partD: {
      professionalDev: '',
      selfAssessment: '',
      goals: '',
      facultyFields: Object.fromEntries(
        Object.entries(facultyFields).filter(([k]) => ['P013', 'P014'].includes(k))
      )
    },
    erpFields,
    documents: [],
    hodMarks: {},
    hodParamRemarks: {},
    hodPartRemarks: { partA: '', partB: '', partC: '', partD: '' },
    hodRemarks: '',
    finalWords: '',
    recommendation: '',
    totalScore: 0,
    grade: null,
    returnReason: ''
  };
}

/**
 * Initialize all appraisals for demo
 */
function initializeAppraisals() {
  const sessionId = 'SES2024';
  const appraisals = FPMS_DATA.faculty.map(f => createEmptyAppraisal(f.id, sessionId));
  const demo = appraisals.find(a => a.facultyId === 'FAC001');
  if (demo) seedDemoSubmission(demo);
  return appraisals;
}

/**
 * Pre-fill a demo submission so HoD can review immediately
 */
function seedDemoSubmission(appraisal) {
  appraisal.status = 'pending_review';
  appraisal.submittedAt = new Date().toISOString();
  appraisal.partA = {
    coursesHandled: 'Data Structures, Machine Learning, DBMS',
    teachingHours: '18',
    innovativeMethods: 'Flipped classroom, MOOC integration',
    facultyFields: {
      P001: { value: 'Delivered 3 core courses with lab sessions. Used case-study based pedagogy.', remarks: '' },
      P002: { value: 'Introduced GitHub classroom and interactive polling tools in lectures.', remarks: '' }
    }
  };
  appraisal.partB = {
    publications: '3 SCI journals, 2 Scopus indexed conference papers',
    projects: 'DST funded project on AI in Healthcare (PI)',
    patents: '1 patent filed on predictive analytics',
    facultyFields: {
      P005: { value: 'Published in IEEE Transactions and Springer journals.', remarks: '' },
      P007: { value: 'Leading DST-SERB project worth 28 Lakhs.', remarks: '' }
    }
  };
  appraisal.partC = {
    extensionActivities: 'NSS program officer, industry guest lectures',
    adminDuties: 'Examination cell coordinator, timetable committee',
    facultyFields: {
      P011: { value: 'Served as department NBA coordinator and placement mentor.', remarks: '' }
    }
  };
  appraisal.partD = {
    professionalDev: 'FDP on Deep Learning, NPTEL certification',
    selfAssessment: 'Strong in research guidance and student mentoring',
    goals: 'Target 5 more publications and new funded project',
    facultyFields: {
      P013: { value: 'Completed 2 FDPs and 1 online certification in Cloud Computing.', remarks: '' },
      P014: { value: 'Aiming to improve industry collaborations and patent filings.', remarks: '' }
    }
  };
  appraisal.hodPartRemarks = { partA: '', partB: '', partC: '', partD: '' };
  appraisal.hodParamRemarks = {};
  appraisal.hodMarks = {};
  return appraisal;
}
