(() => {
  const API = (window.GRIDWATCH_CONFIG?.API_BASE_URL || '').replace(/\/$/, '');
  const $ = (selector) => document.querySelector(selector);
  const state = { token: localStorage.getItem('gridwatch_token'), user: null, reports: [], authMode: 'register' };
  const statusLabels = { power_on: 'Power on', outage: 'Outage', low_voltage: 'Low voltage' };

  async function request(path, options = {}) {
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    if (state.token) headers.Authorization = `Bearer ${state.token}`;
    const response = await fetch(`${API}${path}`, { ...options, headers });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || 'Request failed. Please try again.');
    return data;
  }

  function toast(message) {
    const el = $('#toast'); el.textContent = message; el.classList.add('show');
    window.setTimeout(() => el.classList.remove('show'), 2800);
  }
  function timeAgo(value) {
    const seconds = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000));
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hr ago`;
    return `${Math.floor(seconds / 86400)} days ago`;
  }

  // Report text comes from public submissions. Escape it before inserting it
  // into the report-card template so a submitted name or note cannot add HTML.
  function escapeHtml(value = '') {
    return String(value).replace(/[&<>"']/g, (char) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);
  }

  function renderReports() {
    const area = $('#areaSearch').value.trim().toLowerCase();
    const status = $('#statusFilter').value;
    const hours = $('#recencyFilter').value;
    const cutoff = hours === 'all' ? 0 : Date.now() - Number(hours) * 3600000;
    const reports = state.reports.filter((r) =>
      (!area || `${r.city} ${r.neighborhood}`.toLowerCase().includes(area)) &&
      (!status || r.status === status) &&
      new Date(r.reported_at) >= cutoff
    );
    $('#reportList').innerHTML = reports.length ? reports.map((r) => `
      <article class="report-card">
        <div class="report-card-top"><span class="status-pill pill-${escapeHtml(r.status)}">${escapeHtml(statusLabels[r.status] || r.status)}</span><span class="report-city">${escapeHtml(timeAgo(r.reported_at))}</span></div>
        <h3 class="report-area">${escapeHtml(r.neighborhood)}</h3><p class="report-city">${escapeHtml(r.city)}</p>
        <p class="report-notes">${escapeHtml(r.notes || r.estimated_duration || 'No additional notes provided.')}</p>
        <div class="report-meta"><span>${Number(r.confirmation_count || 0)} confirmations</span><button class="confirm-button" data-confirm="${r.id}">＋ Confirm report</button></div>
      </article>`).join('') : '<div class="empty-state">No reports match these filters yet. Be the first to share an update.</div>';
    $('#activeAreas').textContent = new Set(state.reports.filter(r => r.status === 'outage').map(r => `${r.city}-${r.neighborhood}`)).size;
    $('#powerOnCount').textContent = state.reports.filter(r => r.status === 'power_on').length;
    $('#outageCount').textContent = state.reports.filter(r => r.status === 'outage').length;
    $('#lowVoltageCount').textContent = state.reports.filter(r => r.status === 'low_voltage').length;
  }

  async function loadReports() {
    try {
      const data = await request('/reports');
      state.reports = data.reports || [];
      renderReports();
      $('#snapshotTime').textContent = 'Updated just now';
    } catch (error) {
      $('#reportList').innerHTML = '<div class="empty-state">The API is not connected yet. Start the backend and database, then refresh.</div>';
      console.warn(error.message);
    }
  }

  function openAuth(mode) {
    state.authMode = mode;
    const registering = mode === 'register';
    $('#authTitle').textContent = registering ? 'Join the community' : 'Welcome back';
    $('#authEyebrow').textContent = registering ? 'WELCOME TO GRIDWATCH' : 'GOOD TO SEE YOU AGAIN';
    $('#nameField').hidden = !registering;
    $('#profileFields').hidden = !registering;
    $('#authSubmit').textContent = registering ? 'Create account' : 'Log in';
    $('#authSwitch').innerHTML = registering ? 'Already a member? <button type="button" id="switchAuth">Log in</button>' : 'New to GridWatch? <button type="button" id="switchAuth">Create an account</button>';
    $('#switchAuth').addEventListener('click', () => openAuth(registering ? 'login' : 'register'), { once: true });
    $('#authError').textContent = '';
    $('#authDialog').showModal();
  }

  async function submitAuth(event) {
    event.preventDefault();
    const registering = state.authMode === 'register';
    const payload = { email: $('#email').value.trim(), password: $('#password').value };
    if (registering) Object.assign(payload, {
      fullName: $('#fullName').value.trim(),
      city: $('#city').value.trim(),
      neighborhood: $('#neighborhood').value.trim(),
      backupSetup: $('#backupSetup').value
    });
    try {
      const data = await request(`/auth/${registering ? 'register' : 'login'}`, { method: 'POST', body: JSON.stringify(payload) });
      state.token = data.token; state.user = data.user;
      localStorage.setItem('gridwatch_token', data.token);
      $('#authDialog').close();
      updateAuthControls();
      toast(registering ? 'Account created. Welcome to GridWatch!' : 'You are now logged in.');
    } catch (error) { $('#authError').textContent = error.message; }
  }

  function updateAuthControls() {
    const loggedIn = Boolean(state.token);
    $('#profileButton').hidden = !loggedIn;
    $('#loginButton').hidden = loggedIn;
    $('#registerButton').hidden = loggedIn;
  }

  async function openProfile() {
    if (!state.token) {
      toast('Please log in to view your profile.');
      openAuth('login');
      return;
    }

    $('#profileError').textContent = '';
    $('#profileDialog').showModal();
    try {
      const data = await request('/profile');
      const profile = data.profile;
      $('#profileFullName').value = profile.full_name || '';
      $('#profileEmail').textContent = profile.email || '';
      $('#profileCity').value = profile.city || '';
      $('#profileNeighborhood').value = profile.neighborhood || '';
      $('#profileBackupSetup').value = profile.backup_setup || 'none';
      $('#profileBackupNotes').value = profile.backup_notes || '';
    } catch (error) {
      $('#profileError').textContent = error.message;
    }
  }

  async function saveProfile(event) {
    event.preventDefault();
    const saveButton = $('#profileSaveButton');
    saveButton.disabled = true;
    saveButton.textContent = 'Saving…';

    const payload = {
      fullName: $('#profileFullName').value.trim(),
      city: $('#profileCity').value.trim(),
      neighborhood: $('#profileNeighborhood').value.trim(),
      backupSetup: $('#profileBackupSetup').value,
      backupNotes: $('#profileBackupNotes').value.trim()
    };

    try {
      await request('/profile', { method: 'PUT', body: JSON.stringify(payload) });
      $('#profileDialog').close();
      toast('Your profile has been updated.');
    } catch (error) {
      $('#profileError').textContent = error.message;
    } finally {
      saveButton.disabled = false;
      saveButton.textContent = 'Save changes';
    }
  }

  function openReport() {
    if (!state.token) { toast('Please log in or create an account to post an update.'); openAuth('login'); return; }
    $('#reportError').textContent = '';
    $('#reportDialog').showModal();
  }
  async function submitReport(event) {
    event.preventDefault();
    const payload = {
      city: $('#reportCity').value.trim(),
      neighborhood: $('#reportNeighborhood').value.trim(),
      status: $('#reportStatus').value,
      estimatedDuration: $('#reportDuration').value.trim(),
      notes: $('#reportNotes').value.trim()
    };
    try {
      await request('/reports', { method: 'POST', body: JSON.stringify(payload) });
      $('#reportDialog').close(); $('#reportForm').reset(); toast('Your update has been shared. Thank you!');
      await loadReports();
    } catch (error) { $('#reportError').textContent = error.message; }
  }

  async function confirmReport(id) {
    if (!state.token) { toast('Log in to confirm a community report.'); openAuth('login'); return; }
    try { await request(`/reports/${id}/confirm`, { method: 'POST' }); toast('Thanks for confirming this report.'); await loadReports(); }
    catch (error) { toast(error.message); }
  }

  document.addEventListener('click', (event) => {
    const confirm = event.target.closest('[data-confirm]');
    if (confirm) confirmReport(confirm.dataset.confirm);
  });
  ['#areaSearch', '#statusFilter', '#recencyFilter'].forEach(selector => $(selector).addEventListener('input', renderReports));
  ['#loginButton', '#registerButton'].forEach(selector => $(selector).addEventListener('click', () => openAuth(selector === '#loginButton' ? 'login' : 'register')));
  ['#reportButton', '#feedReportButton', '#ctaReportButton'].forEach(selector => $(selector).addEventListener('click', openReport));
  $('#authForm').addEventListener('submit', submitAuth);
  $('#reportForm').addEventListener('submit', submitReport);
  $('#profileButton').addEventListener('click', openProfile);
  $('#profileForm').addEventListener('submit', saveProfile);
  $('#year').textContent = new Date().getFullYear();

  // Restore the profile entry point when a saved login token is present.
  updateAuthControls();

  // Refresh the feed periodically so visitors do not have to reload the page.
  loadReports();
  window.setInterval(loadReports, 60000);
})();