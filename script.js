/**
 * FPMS - Core Application Logic
 */
const FPMS = {
  init() {
    Storage.init();
    const theme = Storage.getTheme();
    document.documentElement.setAttribute('data-theme', theme);
  },

  /* ---- Auth ---- */
  login(email, password, role) {
    const creds = FPMS_DATA.credentials[role];
    const user = creds.find(c => c.email === email && c.password === password);
    if (!user) return { success: false, message: 'Invalid credentials' };

    const session = {
      role,
      email,
      loginAt: new Date().toISOString(),
      ...(role === 'faculty' ? { facultyId: user.facultyId } : { hodId: user.hodId, departmentId: user.departmentId })
    };
    Storage.setSession(session);
    return { success: true, session };
  },

  logout() {
    Storage.clearSession();
    window.location.href = 'index.html';
  },

  requireAuth(allowedRoles) {
    const session = Storage.getSession();
    if (!session) { window.location.href = 'index.html'; return null; }
    if (allowedRoles && !allowedRoles.includes(session.role)) {
      window.location.href = session.role === 'hod' ? 'hod.html' : 'faculty.html';
      return null;
    }
    return session;
  },

  /* ---- Helpers ---- */
  getFaculty(id) {
    const masters = Storage.getMasters();
    if (!masters?.faculty) return null;
    return masters.faculty.find(f => f.id === id);
  },

  getDepartment(id) {
    const masters = Storage.getMasters();
    if (!masters?.departments) return null;
    return masters.departments.find(d => d.id === id);
  },

  getDesignation(id) {
    const masters = Storage.getMasters();
    if (!masters?.designations) return null;
    return masters.designations.find(d => d.id === id);
  },

  getSession(sessionId) {
    const masters = Storage.getMasters();
    if (!masters?.academicSessions) return null;
    return masters.academicSessions.find(s => s.id === sessionId);
  },

  getActiveSession() {
    const masters = Storage.getMasters();
    if (!masters?.academicSessions) return null;
    return masters.academicSessions.find(s => s.active) || masters.academicSessions[0];
  },

  getParameters() {
    const masters = Storage.getMasters();
    return masters?.performanceParameters || [];
  },

  getGradeForScore(score) {
    const masters = Storage.getMasters();
    const grades = masters?.grades || [];
    return grades.find(g => score >= g.minScore && score <= g.maxScore) || grades[grades.length - 1];
  },

  getStatusInfo(status) {
    return FPMS_DATA.statusLabels[status] || { label: status, class: 'secondary', icon: 'bi-question' };
  },

  escapeHtml(text) {
    if (text === null || text === undefined) return '';
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  formatDate(iso) {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  },

  formatDateTime(iso) {
    if (!iso) return '—';
    return new Date(iso).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  },

  /* ---- Score Calculation ---- */
  calculateERPScore(param, erpValue) {
    const max = param.maxMarks;
    switch (param.erpField) {
      case 'passPercentage': return Math.min(max, (erpValue / 100) * max);
      case 'studentFeedback': return Math.min(max, (erpValue / 5) * max);
      case 'seminarConducted': return Math.min(max, Math.min(erpValue, 10) / 10 * max);
      case 'universityEvaluation': return Math.min(max, Math.min(erpValue, 5) / 5 * max);
      case 'erpLmsUsage': return Math.min(max, (erpValue / 100) * max);
      case 'workshopAttendance': return Math.min(max, Math.min(erpValue, 10) / 10 * max);
      case 'researchPublicationCount': return Math.min(max, Math.min(erpValue, 15) / 15 * max);
      default: return 0;
    }
  },

  calculateTotalScore(appraisal) {
    const params = this.getParameters();
    const maxTotal = params.reduce((s, p) => s + p.maxMarks, 0);
    let earned = 0;
    let filledCount = 0;

    params.forEach(p => {
      const hodMark = appraisal.hodMarks?.[p.id];
      if (hodMark !== undefined && hodMark !== '' && hodMark !== null) {
        earned += Math.min(p.maxMarks, parseFloat(hodMark) || 0);
        filledCount++;
      }
    });

    const hasMarks = filledCount > 0;
    const allFilled = filledCount === params.length;
    const percentage = maxTotal > 0 && hasMarks ? (earned / maxTotal) * 100 : 0;
    const grade = allFilled || appraisal.status === 'approved'
      ? this.getGradeForScore(percentage)
      : (hasMarks ? this.getGradeForScore(percentage) : null);

    return {
      earned: Math.round(earned * 100) / 100,
      maxTotal,
      percentage: Math.round(percentage * 100) / 100,
      grade,
      hasMarks,
      allFilled,
      filledCount,
      totalParams: params.length
    };
  },

  formatScoreDisplay(appraisal) {
    const s = this.calculateTotalScore(appraisal);
    if (appraisal.status === 'approved' || s.allFilled) {
      return { score: s.percentage + '%', grade: s.grade?.name || '—', pending: false };
    }
    if (s.hasMarks) {
      return { score: s.percentage + '%', grade: s.grade?.name || 'In Progress', pending: true, hint: `${s.filledCount}/${s.totalParams} parameters scored` };
    }
    return { score: '—', grade: 'Pending', pending: true, hint: 'Awaiting HoD evaluation' };
  },

  /* ---- UI Components ---- */
  showToast(message, type = 'success') {
    const container = document.querySelector('.toast-container-fpms') || (() => {
      const el = document.createElement('div');
      el.className = 'toast-container-fpms';
      document.body.appendChild(el);
      return el;
    })();

    const toast = document.createElement('div');
    toast.className = `toast align-items-center text-bg-${type} border-0 show`;
    toast.setAttribute('role', 'alert');
    toast.innerHTML = `<div class="d-flex"><div class="toast-body">${message}</div><button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button></div>`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
  },

  renderStatusBadge(status) {
    const info = this.getStatusInfo(status);
    return `<span class="badge bg-${info.class} badge-status"><i class="bi ${info.icon} me-1"></i>${info.label}</span>`;
  },

  renderWorkflow(status) {
    const steps = ['draft', 'submitted', 'pending_review', 'approved'];
    const currentIdx = status === 'returned' ? 0 : status === 'rejected' ? 3 : steps.indexOf(status);
    const labels = { draft: 'Draft', submitted: 'Submitted', pending_review: 'HoD Review', approved: 'Approved' };

    return steps.map((s, i) => {
      let cls = 'workflow-step';
      if (i < currentIdx || (status === 'approved' && i <= 3)) cls += ' completed';
      if (i === currentIdx) cls += ' active';
      const arrow = i < steps.length - 1 ? '<span class="workflow-arrow"><i class="bi bi-chevron-right"></i></span>' : '';
      return `<span class="${cls}"><i class="bi ${FPMS_DATA.statusLabels[s]?.icon || 'bi-circle'}"></i> ${labels[s]}</span>${arrow}`;
    }).join('');
  },

  renderSidebar(role, activePage) {
    const facultyLinks = [
      { href: 'faculty.html', icon: 'bi-speedometer2', label: 'Dashboard' },
      { href: 'profile.html', icon: 'bi-person', label: 'Profile' },
      { href: 'appraisal.html', icon: 'bi-file-earmark-text', label: 'Performance Entry' },
      { href: 'report.html', icon: 'bi-file-pdf', label: 'Reports' }
    ];
    const hodLinks = [
      { href: 'hod.html', icon: 'bi-speedometer2', label: 'Dashboard' },
      { href: 'review.html', icon: 'bi-clipboard-check', label: 'Faculty Review' },
      { href: 'dashboard.html', icon: 'bi-bar-chart', label: 'Analytics' },
      { href: 'report.html', icon: 'bi-file-pdf', label: 'Reports' },
      { href: 'masters.html', icon: 'bi-gear', label: 'Master Setup' }
    ];
    const links = role === 'hod' ? hodLinks : facultyLinks;
    const brand = role === 'hod' ? 'HoD Portal' : 'Faculty Portal';

    return `
    <aside class="sidebar" id="sidebar">
      <div class="sidebar-brand">
        <div class="brand-icon"><i class="bi bi-mortarboard"></i></div>
        <div><h5>FPMS</h5><small>${brand}</small></div>
      </div>
      <nav class="sidebar-nav">
        ${links.map(l => `<a class="nav-link ${activePage === l.href ? 'active' : ''}" href="${l.href}"><i class="bi ${l.icon}"></i> ${l.label}</a>`).join('')}
        <a class="nav-link" href="#" onclick="FPMS.logout();return false;"><i class="bi bi-box-arrow-left"></i> Logout</a>
      </nav>
    </aside>
    <div class="sidebar-overlay" id="sidebarOverlay" onclick="FPMS.toggleSidebar()"></div>`;
  },

  renderTopbar(title, subtitle) {
    const session = Storage.getSession();
    const theme = Storage.getTheme();
    const name = session.role === 'faculty'
      ? this.getFaculty(session.facultyId)?.name
      : 'Head of Department';

    return `
    <header class="topbar">
      <div class="d-flex align-items-center gap-3">
        <button class="btn btn-link d-lg-none p-0 text-dark" onclick="FPMS.toggleSidebar()"><i class="bi bi-list fs-4"></i></button>
        <div><h6 class="mb-0 fw-semibold">${title}</h6>${subtitle ? `<small class="text-muted">${subtitle}</small>` : ''}</div>
      </div>
      <div class="d-flex align-items-center gap-3">
        <button class="btn btn-sm btn-outline-secondary" onclick="FPMS.toggleTheme()" title="Toggle theme">
          <i class="bi bi-${theme === 'dark' ? 'sun' : 'moon'}"></i>
        </button>
        <span class="text-muted small d-none d-md-inline"><i class="bi bi-person-circle me-1"></i>${name}</span>
      </div>
    </header>`;
  },

  toggleSidebar() {
    document.getElementById('sidebar')?.classList.toggle('show');
    document.getElementById('sidebarOverlay')?.classList.toggle('show');
  },

  toggleTheme() {
    const next = Storage.getTheme() === 'dark' ? 'light' : 'dark';
    Storage.setTheme(next);
    location.reload();
  },

  initLayout(role, activePage, title, subtitle) {
    const wrapper = document.getElementById('appWrapper');
    if (!wrapper) return;
    wrapper.innerHTML = this.renderSidebar(role, activePage) + `
      <div class="main-content">
        ${this.renderTopbar(title, subtitle)}
        <div class="page-content" id="pageContent"></div>
      </div>`;
  },

  /* ---- Appraisal Actions ---- */
  canFacultyEdit(appraisal) {
    return ['draft', 'returned'].includes(appraisal.status);
  },

  canHodEditMarks(appraisal) {
    return !['approved', 'rejected'].includes(appraisal.status);
  },

  saveDraft(appraisal) {
    appraisal.status = 'draft';
    Storage.saveAppraisal(appraisal);
    this.showToast('Draft saved successfully');
    return appraisal;
  },

  submitAppraisal(appraisal) {
    appraisal.status = 'pending_review';
    appraisal.submittedAt = new Date().toISOString();
    Storage.saveAppraisal(appraisal);
    this.showToast('Appraisal submitted for HoD review');
    return appraisal;
  },

  hodAction(appraisal, action, data = {}) {
    appraisal.reviewedAt = new Date().toISOString();
    if (data.marks) appraisal.hodMarks = data.marks;
    if (data.paramRemarks) appraisal.hodParamRemarks = data.paramRemarks;
    if (data.partRemarks) appraisal.hodPartRemarks = data.partRemarks;
    if (data.verified) appraisal.erpFields = { ...appraisal.erpFields, ...data.verified };
    switch (action) {
      case 'save':
        appraisal.hodRemarks = data.remarks ?? appraisal.hodRemarks;
        appraisal.finalWords = data.finalWords ?? appraisal.finalWords;
        appraisal.recommendation = data.recommendation ?? appraisal.recommendation;
        break;
      case 'approve':
        appraisal.status = 'approved';
        appraisal.hodRemarks = data.remarks || appraisal.hodRemarks;
        appraisal.finalWords = data.finalWords || appraisal.finalWords;
        appraisal.recommendation = data.recommendation || appraisal.recommendation;
        break;
      case 'reject':
        appraisal.status = 'rejected';
        appraisal.hodRemarks = data.remarks || '';
        appraisal.finalWords = data.finalWords || '';
        break;
      case 'return':
        appraisal.status = 'returned';
        appraisal.returnReason = data.reason || '';
        appraisal.hodRemarks = data.remarks || '';
        appraisal.finalWords = data.finalWords || '';
        break;
    }
    const scores = this.calculateTotalScore(appraisal);
    appraisal.totalScore = scores.percentage;
    appraisal.grade = scores.grade?.name;
    Storage.saveAppraisal(appraisal);
    return appraisal;
  },

  /* ---- Document handling ---- */
  addDocument(appraisal, file) {
    const reader = new FileReader();
    return new Promise((resolve) => {
      reader.onload = (e) => {
        const doc = {
          id: 'DOC-' + Date.now(),
          name: file.name,
          type: file.type,
          size: file.size,
          uploadedAt: new Date().toISOString(),
          data: e.target.result
        };
        appraisal.documents = appraisal.documents || [];
        appraisal.documents.push(doc);
        Storage.saveAppraisal(appraisal);
        resolve(doc);
      };
      reader.readAsDataURL(file);
    });
  },

  /* ---- PDF Generation ---- */
  generatePDF(appraisal, faculty) {
    const scores = this.calculateTotalScore(appraisal);
    const params = this.getParameters();
    const dept = this.getDepartment(faculty.departmentId);
    const desig = this.getDesignation(faculty.designationId);
    const session = this.getSession(appraisal.sessionId);

    let paramRows = '';
    params.forEach(p => {
      let marks = '—';
      const hodMark = appraisal.hodMarks?.[p.id];
      if (hodMark !== undefined && hodMark !== '') {
        marks = hodMark;
      }
      paramRows += `<tr><td>${p.part}</td><td>${p.name}</td><td class="text-center">${p.maxMarks}</td><td class="text-center">${marks}</td></tr>`;
    });

    const html = `<!DOCTYPE html><html><head><title>Performance Report - ${faculty.name}</title>
      <style>body{font-family:Arial,sans-serif;padding:40px;color:#333}h1{text-align:center;color:#1e3a5f}
      .header{text-align:center;border-bottom:2px solid #1e3a5f;padding-bottom:15px;margin-bottom:25px}
      table{width:100%;border-collapse:collapse;margin:15px 0}th,td{border:1px solid #ddd;padding:8px;font-size:13px}
      th{background:#1e3a5f;color:#fff}.summary{display:flex;justify-content:space-around;margin:20px 0}
      .summary div{text-align:center}.score{font-size:28px;font-weight:bold;color:#1e3a5f}</style></head><body>
      <div class="header"><h1>Faculty Performance Report</h1><p>${dept?.name} | Session: ${session?.name}</p></div>
      <p><strong>Name:</strong> ${faculty.name} | <strong>Employee ID:</strong> ${faculty.employeeId}</p>
      <p><strong>Designation:</strong> ${desig?.name} | <strong>Status:</strong> ${this.getStatusInfo(appraisal.status).label}</p>
      <div class="summary"><div><div class="score">${scores.percentage}%</div><div>Total Score</div></div>
      <div><div class="score">${scores.grade?.name || '—'}</div><div>Grade</div></div>
      <div><div class="score">${scores.earned}/${scores.maxTotal}</div><div>Marks Obtained</div></div></div>
      <h3>Parameter-wise Marks</h3><table><thead><tr><th>Category</th><th>Parameter</th><th>Max</th><th>Obtained</th></tr></thead><tbody>${paramRows}</tbody></table>
      ${appraisal.hodRemarks ? `<h3>HoD Remarks</h3><p>${appraisal.hodRemarks}</p>` : ''}
      ${appraisal.finalWords ? `<h3>Final Words</h3><p>${appraisal.finalWords}</p>` : ''}
      ${Object.entries(appraisal.hodPartRemarks || {}).filter(([,v]) => v).map(([k,v]) => {
        const labels = { partA: 'Part A', partB: 'Part B', partC: 'Part C', partD: 'Part D' };
        return `<h4>${labels[k] || k} Remarks</h4><p>${v}</p>`;
      }).join('')}
      ${appraisal.recommendation ? `<h3>Recommendation</h3><p>${appraisal.recommendation}</p>` : ''}
      <p style="margin-top:40px;text-align:center;font-size:12px;color:#888">Generated by FPMS on ${new Date().toLocaleString()}</p>
      </body></html>`;

    const win = window.open('', '_blank');
    win.document.write(html);
    win.document.close();
    win.print();
  }
};

// Initialize immediately so inline page scripts can use Storage/FPMS
FPMS.init();
