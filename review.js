/**
 * FPMS - HoD Faculty Review Page
 */
const ReviewPage = {
  appraisal: null,
  faculty: null,
  params: [],
  canReview: false,
  erp: {},

  init() {
    FPMS.init();
    const session = FPMS.requireAuth(['hod']);
    if (!session) return;

    FPMS.initLayout('hod', 'review.html', 'Faculty Review', 'Verify, mark, and approve appraisals');

    const selectedId = new URLSearchParams(window.location.search).get('id');
    const filterStatus = new URLSearchParams(window.location.search).get('status');

    try {
      if (selectedId) {
        this.renderDetail(selectedId);
      } else {
        this.renderList(session.departmentId, filterStatus);
      }
    } catch (err) {
      console.error(err);
      this.showError(err.message);
    }
  },

  showError(msg) {
    const pc = document.getElementById('pageContent');
    if (!pc) return;
    pc.innerHTML = `<div class="alert alert-danger">
      <strong>Error loading review.</strong><br>${FPMS.escapeHtml(msg)}
      <div class="mt-2"><a href="review.html" class="btn btn-sm btn-primary">Back to List</a></div>
    </div>`;
  },

  renderList(departmentId, filterStatus) {
    const appraisals = Storage.getFacultyAppraisals(departmentId);
    const filtered = filterStatus ? appraisals.filter(a => a.status === filterStatus) : appraisals;

    const rows = filtered.map(a => {
      const f = FPMS.getFaculty(a.facultyId);
      if (!f) return '';
      const d = FPMS.getDesignation(f.designationId);
      const score = a.status === 'approved' ? FPMS.calculateTotalScore(a).percentage + '%' : '—';
      return `<tr>
        <td><strong>${FPMS.escapeHtml(f.name)}</strong></td>
        <td>${FPMS.escapeHtml(d?.name || '—')}</td>
        <td>${FPMS.renderStatusBadge(a.status)}</td>
        <td>${FPMS.formatDate(a.submittedAt)}</td>
        <td>${score}</td>
        <td><a href="review.html?id=${encodeURIComponent(a.id)}" class="btn btn-sm btn-primary">Open Review</a></td>
      </tr>`;
    }).join('');

    document.getElementById('pageContent').innerHTML = `
      <div class="content-card">
        <div class="card-header d-flex justify-content-between align-items-center">
          <span>All Faculty Submissions (${filtered.length})</span>
          <div class="btn-group btn-group-sm">
            <a href="review.html" class="btn btn-outline-secondary ${!filterStatus ? 'active' : ''}">All</a>
            <a href="review.html?status=pending_review" class="btn btn-outline-warning ${filterStatus === 'pending_review' ? 'active' : ''}">Pending</a>
            <a href="review.html?status=approved" class="btn btn-outline-success ${filterStatus === 'approved' ? 'active' : ''}">Approved</a>
          </div>
        </div>
        <div class="card-body p-0">
          ${filtered.length === 0
            ? '<div class="p-4 text-center"><p class="text-muted mb-3">No submissions found.</p><a href="masters.html" class="btn btn-sm btn-outline-danger">Reset Demo Data</a></div>'
            : `<table class="table table-fpms table-hover mb-0">
              <thead><tr><th>Faculty</th><th>Designation</th><th>Status</th><th>Submitted</th><th>Score</th><th>Action</th></tr></thead>
              <tbody>${rows}</tbody></table>`}
        </div>
      </div>`;
  },

  renderDetail(selectedId) {
    let appraisal = Storage.getAppraisal(selectedId);
    if (!appraisal) {
      const all = Storage.getAppraisals();
      appraisal = all.find(a => a.id === selectedId || a.id === decodeURIComponent(selectedId));
    }
    if (!appraisal) {
      this.showError('Appraisal not found: ' + selectedId);
      return;
    }

    if (!appraisal.hodPartRemarks) appraisal.hodPartRemarks = { partA: '', partB: '', partC: '', partD: '' };
    if (!appraisal.hodParamRemarks) appraisal.hodParamRemarks = {};
    if (!appraisal.hodMarks) appraisal.hodMarks = {};
    if (!appraisal.partA) appraisal.partA = { coursesHandled: '', teachingHours: '', facultyFields: {} };
    if (!appraisal.partB) appraisal.partB = { publications: '', projects: '', patents: '', facultyFields: {} };
    if (!appraisal.partC) appraisal.partC = { extensionActivities: '', adminDuties: '', facultyFields: {} };
    if (!appraisal.partD) appraisal.partD = { professionalDev: '', selfAssessment: '', goals: '', facultyFields: {} };
    if (!appraisal.documents) appraisal.documents = [];

    const faculty = FPMS.getFaculty(appraisal.facultyId);
    if (!faculty) {
      this.showError('Faculty record not found.');
      return;
    }

    this.appraisal = appraisal;
    this.faculty = faculty;
    this.params = FPMS.getParameters();
    this.canReview = FPMS.canHodEditMarks(appraisal);
    this.erp = Storage.getMasters()?.erpData?.[faculty.id] || {};

    const desig = FPMS.getDesignation(faculty.designationId);
    const parts = this.buildPartSections();

    document.getElementById('pageContent').innerHTML = `
      <div class="mb-3"><a href="review.html" class="btn btn-sm btn-outline-secondary"><i class="bi bi-arrow-left me-1"></i>Back to List</a></div>
      <div class="row g-4">
        <div class="col-lg-8">
          <div class="content-card mb-4">
            <div class="card-header d-flex justify-content-between">
              <span><i class="bi bi-person me-2"></i>${FPMS.escapeHtml(faculty.name)} — ${FPMS.escapeHtml(desig?.name || '')}</span>
              ${FPMS.renderStatusBadge(appraisal.status)}
            </div>
            <div class="card-body">
              <div class="workflow-timeline mb-3">${FPMS.renderWorkflow(appraisal.status)}</div>
              <div class="row g-2 small">
                <div class="col-md-4"><strong>Submitted:</strong> ${FPMS.formatDateTime(appraisal.submittedAt)}</div>
                <div class="col-md-4"><strong>Documents:</strong> ${appraisal.documents.length}</div>
                <div class="col-md-4"><strong>Session:</strong> ${FPMS.escapeHtml(FPMS.getSession(appraisal.sessionId)?.name || '—')}</div>
              </div>
            </div>
          </div>
          <div class="alert alert-info"><i class="bi bi-info-circle me-2"></i>Enter marks in each <strong>green box</strong> below. Scores appear only after you fill them.</div>
          ${parts}
          <div class="content-card mt-4">
            <div class="card-header">Final Evaluation</div>
            <div class="card-body">
              <div class="mb-3"><label class="form-label">Overall HoD Remarks</label>
                <textarea class="form-control" id="hodRemarks" rows="2" ${!this.canReview ? 'readonly' : ''}>${FPMS.escapeHtml(appraisal.hodRemarks || '')}</textarea></div>
              <div class="mb-3"><label class="form-label">Final Words</label>
                <textarea class="form-control" id="finalWords" rows="2" ${!this.canReview ? 'readonly' : ''}>${FPMS.escapeHtml(appraisal.finalWords || '')}</textarea></div>
              <div class="mb-3"><label class="form-label">Recommendation</label>
                <select class="form-select" id="recommendation" ${!this.canReview ? 'disabled' : ''}>
                  <option value="">Select recommendation</option>
                  <option value="Strongly Recommend for Promotion">Strongly Recommend for Promotion</option>
                  <option value="Recommend for Increment">Recommend for Increment</option>
                  <option value="Satisfactory - Continue">Satisfactory - Continue</option>
                  <option value="Needs Improvement Plan">Needs Improvement Plan</option>
                </select></div>
              <div class="d-flex flex-wrap gap-2">
                ${this.canReview ? `
                  <button type="button" class="btn btn-secondary" id="btnSave">Save Review</button>
                  <button type="button" class="btn btn-success" id="btnApprove">Approve</button>
                  <button type="button" class="btn btn-warning" id="btnReturn">Return</button>
                  <button type="button" class="btn btn-danger" id="btnReject">Reject</button>` : ''}
                <button type="button" class="btn btn-outline-primary" id="btnReport">Generate Report</button>
              </div>
            </div>
          </div>
        </div>
        <div class="col-lg-4">
          <div class="score-summary">
            <h6>Review Summary</h6>
            <div class="text-center my-3">
              <div class="total-score text-muted" id="reviewScore" style="font-size:2rem">—</div>
              <span class="grade-badge bg-secondary text-white" id="reviewGrade">Enter marks</span>
              <p class="small text-muted mt-2" id="scoreHint">Fill marks to see score</p>
            </div>
            <div id="partBreakdown"></div>
          </div>
        </div>
      </div>`;

    const rec = document.getElementById('recommendation');
    if (rec && appraisal.recommendation) rec.value = appraisal.recommendation;

    document.querySelectorAll('.marks-input').forEach(el => {
      el.addEventListener('input', () => this.updateScore());
    });

    document.getElementById('btnSave')?.addEventListener('click', () => this.saveReview());
    document.getElementById('btnApprove')?.addEventListener('click', () => this.approve());
    document.getElementById('btnReturn')?.addEventListener('click', () => this.returnAppraisal());
    document.getElementById('btnReject')?.addEventListener('click', () => this.reject());
    document.getElementById('btnReport')?.addEventListener('click', () => this.generateReport());

    this.updateScore();
  },

  buildPartSections() {
    const configs = [
      { key: 'partA', cat: 'A', title: 'Teaching & Learning', fields: [
        { label: 'Courses Handled', key: 'coursesHandled' },
        { label: 'Teaching Hours / Week', key: 'teachingHours' }
      ]},
      { key: 'partB', cat: 'B', title: 'Research & Development', fields: [
        { label: 'Publications', key: 'publications' },
        { label: 'Funded Projects', key: 'projects' },
        { label: 'Patents', key: 'patents' }
      ]},
      { key: 'partC', cat: 'C', title: 'Extension & Administration', fields: [
        { label: 'Extension Activities', key: 'extensionActivities' },
        { label: 'Admin Duties', key: 'adminDuties' }
      ]},
      { key: 'partD', cat: 'D', title: 'Professional Development', fields: [
        { label: 'Professional Development', key: 'professionalDev' },
        { label: 'Self Assessment', key: 'selfAssessment' },
        { label: 'Future Goals', key: 'goals' }
      ]}
    ];

    return configs.map(cfg => {
      const part = this.appraisal[cfg.key] || {};
      const catParams = this.params.filter(p => p.category === cfg.cat);

      const fieldsHtml = cfg.fields.map(f => `
        <div class="col-md-${cfg.fields.length > 2 ? '4' : '6'}">
          <label class="form-label small text-muted">${f.label}</label>
          <div class="p-2 border rounded bg-light">${FPMS.escapeHtml(part[f.key]) || '—'}</div>
        </div>`).join('');

      const paramsHtml = catParams.map(p => this.renderParamRow(p, cfg.key)).join('');

      return `
        <div class="part-section">
          <div class="part-header d-flex justify-content-between">
            <span>Part ${cfg.cat} — ${cfg.title}</span>
            <span class="part-score-badge bg-secondary" id="partScore${cfg.cat}">Marks pending</span>
          </div>
          <div class="part-body">
            <h6 class="small text-muted text-uppercase">Faculty Submission (Read Only)</h6>
            <div class="row g-3 mb-3">${fieldsHtml}</div>
            <h6 class="small text-muted text-uppercase mt-3">HoD Marks — Each Topic</h6>
            ${paramsHtml}
            <div class="mt-3">
              <label class="form-label">HoD Remarks — Part ${cfg.cat}</label>
              <textarea class="form-control part-remark-input" data-part="${cfg.key}" rows="2" ${!this.canReview ? 'readonly' : ''}>${FPMS.escapeHtml(this.appraisal.hodPartRemarks[cfg.key] || '')}</textarea>
            </div>
          </div>
        </div>`;
    }).join('');
  },

  renderParamRow(p, partKey) {
    const partKeys = { A: 'partA', B: 'partB', C: 'partC', D: 'partD' };
    let submission = '—';

    if (p.erpField) {
      const val = this.appraisal.erpFields?.[p.id]?.value ?? this.erp[p.erpField] ?? 0;
      submission = `ERP: ${val}${['passPercentage', 'erpLmsUsage'].includes(p.erpField) ? '%' : ''}`;
    } else {
      submission = this.appraisal[partKeys[p.category]]?.facultyFields?.[p.id]?.value || '—';
    }

    const saved = this.appraisal.hodMarks[p.id];
    const val = (saved !== undefined && saved !== '') ? saved : '';

    const marksInput = this.canReview
      ? `<input type="number" class="form-control hod-marks-input marks-input" data-param="${p.id}" min="0" max="${p.maxMarks}" step="0.5" value="${val}" placeholder="—">
         <span class="input-group-text">/ ${p.maxMarks}</span>`
      : `<strong>${val || '—'}</strong> / ${p.maxMarks}`;

    return `
      <div class="hod-review-row">
        <div class="row align-items-center g-2">
          <div class="col-md-5">
            <strong>${FPMS.escapeHtml(p.name)}</strong>
            <div class="hod-faculty-entry mt-1 small">${FPMS.escapeHtml(submission)}</div>
          </div>
          <div class="col-md-3">
            <label class="form-label small">Marks</label>
            <div class="input-group input-group-sm">${marksInput}</div>
          </div>
          <div class="col-md-4">
            <label class="form-label small">Comment</label>
            <input type="text" class="form-control form-control-sm param-remark-input" data-param="${p.id}" value="${FPMS.escapeHtml(this.appraisal.hodParamRemarks[p.id] || '')}" ${!this.canReview ? 'readonly' : ''}>
          </div>
        </div>
      </div>`;
  },

  collectData() {
    const marks = {};
    document.querySelectorAll('.marks-input').forEach(el => {
      if (el.value !== '') {
        const p = this.params.find(x => x.id === el.dataset.param);
        if (p) marks[el.dataset.param] = Math.min(p.maxMarks, parseFloat(el.value) || 0);
      }
    });
    const paramRemarks = {};
    document.querySelectorAll('.param-remark-input').forEach(el => { paramRemarks[el.dataset.param] = el.value; });
    const partRemarks = {};
    document.querySelectorAll('.part-remark-input').forEach(el => { partRemarks[el.dataset.part] = el.value; });
    return {
      marks,
      paramRemarks,
      partRemarks,
      remarks: document.getElementById('hodRemarks')?.value || '',
      finalWords: document.getElementById('finalWords')?.value || '',
      recommendation: document.getElementById('recommendation')?.value || ''
    };
  },

  applyData() {
    const data = this.collectData();
    this.appraisal.hodMarks = data.marks;
    this.appraisal.hodParamRemarks = data.paramRemarks;
    this.appraisal.hodPartRemarks = data.partRemarks;
    return data;
  },

  calcPartScore(cat) {
    const catParams = this.params.filter(p => p.category === cat);
    let earned = 0, max = 0, filled = 0;
    catParams.forEach(p => {
      max += p.maxMarks;
      const m = this.appraisal.hodMarks[p.id];
      if (m !== undefined && m !== '') { earned += parseFloat(m) || 0; filled++; }
    });
    return { earned, max, filled, total: catParams.length };
  },

  updateScore() {
    this.applyData();
    const s = FPMS.calculateTotalScore(this.appraisal);
    const scoreEl = document.getElementById('reviewScore');
    const gradeEl = document.getElementById('reviewGrade');
    const hintEl = document.getElementById('scoreHint');
    if (!scoreEl) return;

    if (!s.hasMarks) {
      scoreEl.textContent = '—';
      scoreEl.classList.add('text-muted');
      gradeEl.textContent = 'Enter marks';
      gradeEl.className = 'grade-badge bg-secondary text-white';
      if (hintEl) hintEl.textContent = 'Fill marks to see score';
      const pb = document.getElementById('partBreakdown');
      if (pb) pb.innerHTML = '';
    } else {
      scoreEl.textContent = s.percentage + '%';
      scoreEl.classList.remove('text-muted');
      gradeEl.textContent = s.allFilled ? (s.grade?.name || '—') : 'In Progress';
      gradeEl.className = 'grade-badge bg-primary text-white';
      if (hintEl) hintEl.textContent = `${s.filledCount}/${s.totalParams} topics scored`;
    }

    ['A', 'B', 'C', 'D'].forEach(cat => {
      const ps = this.calcPartScore(cat);
      const el = document.getElementById('partScore' + cat);
      if (!el) return;
      if (ps.filled === 0) { el.textContent = 'Marks pending'; el.className = 'part-score-badge bg-secondary'; }
      else if (ps.filled < ps.total) { el.textContent = `${ps.earned.toFixed(1)}/${ps.max}`; el.className = 'part-score-badge bg-warning text-dark'; }
      else { el.textContent = `${ps.earned.toFixed(1)}/${ps.max}`; el.className = 'part-score-badge'; }
    });
  },

  saveReview() {
    const data = this.applyData();
    FPMS.hodAction(this.appraisal, 'save', data);
    FPMS.showToast('Review saved');
  },

  approve() {
    const data = this.applyData();
    if (!data.recommendation) { FPMS.showToast('Select a recommendation first', 'warning'); return; }
    FPMS.hodAction(this.appraisal, 'approve', data);
    FPMS.showToast('Approved!');
    setTimeout(() => location.reload(), 800);
  },

  returnAppraisal() {
    const reason = prompt('Reason for return:');
    if (!reason) return;
    FPMS.hodAction(this.appraisal, 'return', { ...this.applyData(), reason });
    FPMS.showToast('Returned to faculty');
    setTimeout(() => location.href = 'review.html', 800);
  },

  reject() {
    if (!confirm('Reject this appraisal?')) return;
    FPMS.hodAction(this.appraisal, 'reject', this.applyData());
    FPMS.showToast('Rejected', 'danger');
    setTimeout(() => location.href = 'review.html', 800);
  },

  generateReport() {
    this.applyData();
    FPMS.generatePDF(this.appraisal, this.faculty);
  }
};

document.addEventListener('DOMContentLoaded', () => ReviewPage.init());
