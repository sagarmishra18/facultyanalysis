/**
 * FPMS - Local Storage Management
 */
const Storage = {
  KEYS: {
    INITIALIZED: 'fpms_initialized',
    SESSION: 'fpms_session',
    THEME: 'fpms_theme',
    MASTERS: 'fpms_masters',
    APPRAISALS: 'fpms_appraisals',
    REPORTS: 'fpms_reports'
  },

  get(key) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },

  remove(key) {
    localStorage.removeItem(key);
  },

  init() {
    if (!this.get(this.KEYS.INITIALIZED)) {
      this.set(this.KEYS.MASTERS, {
        academicSessions: FPMS_DATA.academicSessions,
        departments: FPMS_DATA.departments,
        designations: FPMS_DATA.designations,
        faculty: FPMS_DATA.faculty,
        performanceParameters: FPMS_DATA.performanceParameters,
        grades: FPMS_DATA.grades,
        erpData: FPMS_DATA.erpData
      });
      this.set(this.KEYS.APPRAISALS, initializeAppraisals());
      this.set(this.KEYS.REPORTS, []);
      this.set(this.KEYS.THEME, 'light');
      this.set(this.KEYS.INITIALIZED, true);
      this.set('fpms_data_version', 5);
    }
    this.migrate();
    this.ensureAppraisals();
  },

  migrate() {
    const version = this.get('fpms_data_version') || 1;
    let appraisals = this.getAppraisals();
    let changed = false;

    appraisals.forEach(a => {
      if (!a.hodPartRemarks) { a.hodPartRemarks = { partA: '', partB: '', partC: '', partD: '' }; changed = true; }
      if (!a.hodParamRemarks) { a.hodParamRemarks = {}; changed = true; }
      if (!a.hodMarks) { a.hodMarks = {}; changed = true; }
    });

    if (version < 5) {
      const demo = appraisals.find(a => a.facultyId === 'FAC001');
      if (demo && !demo.partA?.coursesHandled) {
        seedDemoSubmission(demo);
        changed = true;
      }
      this.set('fpms_data_version', 5);
    }

    if (changed) this.set(this.KEYS.APPRAISALS, appraisals);
  },

  reset() {
    Object.values(this.KEYS).forEach(k => this.remove(k));
    this.init();
  },

  getSession() {
    return this.get(this.KEYS.SESSION);
  },

  setSession(session) {
    this.set(this.KEYS.SESSION, session);
  },

  clearSession() {
    this.remove(this.KEYS.SESSION);
  },

  getTheme() {
    return this.get(this.KEYS.THEME) || 'light';
  },

  setTheme(theme) {
    this.set(this.KEYS.THEME, theme);
    document.documentElement.setAttribute('data-theme', theme);
  },

  getMasters() {
    return this.get(this.KEYS.MASTERS);
  },

  updateMasters(masters) {
    this.set(this.KEYS.MASTERS, masters);
  },

  getAppraisals() {
    return this.get(this.KEYS.APPRAISALS) || [];
  },

  getAppraisal(id) {
    return this.getAppraisals().find(a => a.id === id);
  },

  getAppraisalByFaculty(facultyId, sessionId) {
    return this.getAppraisals().find(a => a.facultyId === facultyId && a.sessionId === sessionId);
  },

  saveAppraisal(appraisal) {
    const appraisals = this.getAppraisals();
    const idx = appraisals.findIndex(a => a.id === appraisal.id);
    appraisal.updatedAt = new Date().toISOString();
    if (idx >= 0) {
      appraisals[idx] = appraisal;
    } else {
      appraisals.push(appraisal);
    }
    this.set(this.KEYS.APPRAISALS, appraisals);
    return appraisal;
  },

  getFacultyAppraisals(departmentId) {
    const masters = this.getMasters();
    if (!masters?.faculty) return [];
    const facultyIds = masters.faculty
      .filter(f => f.departmentId === departmentId)
      .map(f => f.id);
    return this.getAppraisals().filter(a => facultyIds.includes(a.facultyId));
  },

  ensureAppraisals() {
    const masters = this.getMasters();
    if (!masters?.faculty) return;
    const sessionId = masters.academicSessions?.find(s => s.active)?.id || 'SES2024';
    let appraisals = this.getAppraisals();
    let changed = false;

    masters.faculty.forEach(f => {
      if (!appraisals.find(a => a.facultyId === f.id && a.sessionId === sessionId)) {
        appraisals.push(createEmptyAppraisal(f.id, sessionId));
        changed = true;
      }
    });

    appraisals.forEach(a => {
      if (!a.id) { a.id = `APR-${a.facultyId}-${a.sessionId || sessionId}`; changed = true; }
      if (!a.hodMarks) { a.hodMarks = {}; changed = true; }
    });

    if (changed) this.set(this.KEYS.APPRAISALS, appraisals);
  },

  getReports() {
    return this.get(this.KEYS.REPORTS) || [];
  },

  saveReport(report) {
    const reports = this.getReports();
    reports.push(report);
    this.set(this.KEYS.REPORTS, reports);
  }
};
