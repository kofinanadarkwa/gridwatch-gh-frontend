(() => {
  const API = (window.GRIDWATCH_CONFIG?.API_BASE_URL || '').replace(/\/$/, '');
  const $ = (selector) => document.querySelector(selector);
  const state = { token: localStorage.getItem('gridwatch_token'), user: null, reports: [], areaSummaries: [], advisories: [], profileArea: '', tips: [], bookmarkedTipIds: new Set(), tipCategory: '', authMode: 'register', adminReports: [], adminMetrics: null, adminAdvisories: [], editingAdvisoryId: null };
  // Keep the values loaded from the server so opening the dialog is not mistaken for a save.
  let profileSnapshot = null;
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


  function renderAreaSummaries() {
    const query = $('#summarySearch').value.trim().toLowerCase();
    const ownArea = state.profileArea.toLowerCase();
    const areas = state.areaSummaries
      .filter((area) => `${area.city} ${area.neighborhood}`.toLowerCase().includes(query))
      .sort((a, b) => {
        const aOwn = `${a.city} ${a.neighborhood}`.toLowerCase() === ownArea;
        const bOwn = `${b.city} ${b.neighborhood}`.toLowerCase() === ownArea;
        return Number(bOwn) - Number(aOwn);
      });

    $('#areaSummaryList').innerHTML = areas.length ? areas.map((area) => {
      const isOwnArea = ownArea && `${area.city} ${area.neighborhood}`.toLowerCase() === ownArea;
      return `<article class="area-summary-card ${isOwnArea ? 'is-your-area' : ''}">
        <div class="area-summary-top"><span>${isOwnArea ? 'YOUR NEIGHBOURHOOD' : 'COMMUNITY AREA'}</span><small>${Number(area.report_count)} reports · 7 days</small></div>
        <h3>${escapeHtml(area.neighborhood)}</h3><p>${escapeHtml(area.city)}</p>
        <div class="area-counts"><span><b>${Number(area.outage_count)}</b> Outages</span><span><b>${Number(area.power_on_count)}</b> Power on</span><span><b>${Number(area.low_voltage_count)}</b> Low voltage</span></div>
        <small class="area-updated">Latest update: ${escapeHtml(timeAgo(area.latest_reported_at))}</small>
      </article>`;
    }).join('') : '<div class="empty-state">No neighbourhood summaries match that search yet.</div>';
  }

  async function loadAreaSummaries() {
    try {
      const data = await request('/reports/areas/summary');
      state.areaSummaries = data.areas || [];
      renderAreaSummaries();
    } catch (error) {
      $('#areaSummaryList').innerHTML = '<div class="empty-state">Neighbourhood summaries could not be loaded. Please refresh.</div>';
      console.warn(error.message);
    }
  }

  async function loadProfileArea() {
    if (!state.token) return;
    try {
      const data = await request('/profile');
      const profile = data.profile || {};
      state.profileArea = profile.city && profile.neighborhood
        ? `${profile.city} ${profile.neighborhood}`
        : '';
      renderAreaSummaries();
    } catch (error) {
      // Public summaries remain available if a saved login has expired.
      console.warn('Could not load the saved neighbourhood:', error.message);
    }
  }

  async function loadAdvisories() {
    try {
      const data = await request('/advisories');
      state.advisories = data.advisories || [];
      $('#advisoryList').innerHTML = state.advisories.length ? state.advisories.map((item) => `
        <article class="advisory-card">
          <div class="advisory-card-top"><span>${escapeHtml(String(item.category || 'community').replace(/[-_]/g, ' ').toUpperCase())}</span><small>${escapeHtml(timeAgo(item.created_at))}</small></div>
          <h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.content)}</p>
        </article>`).join('') : '<div class="empty-state">There are no published advisories at the moment. Check back for community notices.</div>';
    } catch (error) {
      $('#advisoryList').innerHTML = '<div class="empty-state">Community advisories could not be loaded. Please refresh.</div>';
      console.warn(error.message);
    }
  }

  function renderTips() {
    const container = $('#tipsList');
    if (!container) return;
    const visibleTips = state.tips.filter((tip) =>
      !state.tipCategory || tip.category === state.tipCategory
    );
    container.innerHTML = visibleTips.length ? visibleTips.map((tip) => {
      const saved = state.bookmarkedTipIds.has(Number(tip.id));
      const category = String(tip.category || 'COMMUNITY GUIDE').replace(/[-_]/g, ' ').toUpperCase();
      return '<article class="tip-card">' +
        '<span class="tip-icon" aria-hidden="true">✦</span>' +
        '<p class="tip-category">' + escapeHtml(category) + '</p>' +
        '<h3>' + escapeHtml(tip.title) + '</h3>' +
        '<p>' + escapeHtml(tip.content) + '</p>' +
        '<button class="tip-save-button" type="button" data-bookmark="' + Number(tip.id) + '" aria-pressed="' + saved + '">' +
        (saved ? '★ Saved' : '☆ Save tip') + '</button></article>';
    }).join('') : '<div class="empty-state">No guides are available in this category yet.</div>';
  }

  async function loadTips() {
    try {
      const data = await request('/tips');
      state.tips = data.tips || [];
      state.bookmarkedTipIds = new Set();
      if (state.token) {
        try {
          const savedData = await request('/tips/bookmarks');
          state.bookmarkedTipIds = new Set((savedData.bookmarks || []).map((tip) => Number(tip.id)));
        } catch (error) {
          // Keep public guides visible even if the optional saved-list request fails.
          console.warn('Could not load saved tips:', error.message);
        }
      }
      renderTips();
    } catch (error) {
      $('#tipsList').innerHTML = '<div class="empty-state">Energy tips could not be loaded. Please refresh the page.</div>';
      console.warn(error.message);
    }
  }

  async function toggleTipBookmark(id) {
    if (!state.token) {
      toast('Log in to save tips to your account.');
      openAuth('login');
      return;
    }
    const alreadySaved = state.bookmarkedTipIds.has(Number(id));
    try {
      await request('/tips/' + id + '/bookmark', { method: alreadySaved ? 'DELETE' : 'POST' });
      if (alreadySaved) state.bookmarkedTipIds.delete(Number(id));
      else state.bookmarkedTipIds.add(Number(id));
      renderTips();
      toast(alreadySaved ? 'Tip removed from your saved list.' : 'Tip saved to your profile.');
    } catch (error) { toast(error.message); }
  }

  function openAuth(mode) {
    state.authMode = mode;
    const registering = mode !== 'login';
    const adminRegistering = mode === 'admin-register';
    $('#authTitle').textContent = adminRegistering ? 'Create an administrator account' : (registering ? 'Join the community' : 'Welcome back');
    $('#authEyebrow').textContent = adminRegistering ? 'ADMINISTRATOR ACCESS' : (registering ? 'WELCOME TO GRIDWATCH' : 'GOOD TO SEE YOU AGAIN');
    $('#nameField').hidden = !registering;
    $('#profileFields').hidden = !registering;
    $('#authSubmit').textContent = adminRegistering ? 'Register as admin' : (registering ? 'Create account' : 'Log in');
    $('#authSwitch').innerHTML = registering ? 'Already a member? <button type="button" id="switchAuth">Log in</button>' : 'New to GridWatch? <button type="button" id="switchAuth">Create an account</button>';
    $('#switchAuth').addEventListener('click', () => openAuth(registering ? 'login' : 'register'), { once: true });
    $('#adminRegisterPrompt').hidden = adminRegistering;
    $('#adminRegisterLink').onclick = () => openAuth('admin-register');
    $('#authError').textContent = '';
    // Do not carry a previous session's password into a newly opened auth dialog.
    $('#password').value = '';
    $('#password').setAttribute('autocomplete', registering ? 'new-password' : 'current-password');
    $('#authDialog').showModal();
  }

  async function submitAuth(event) {
    event.preventDefault();
    const registering = state.authMode !== 'login';
    const adminRegistering = state.authMode === 'admin-register';
    const payload = { email: $('#email').value.trim(), password: $('#password').value };
    if (registering) Object.assign(payload, {
      fullName: $('#fullName').value.trim(),
      city: $('#city').value.trim(),
      neighborhood: $('#neighborhood').value.trim(),
      backupSetup: $('#backupSetup').value
    });
    const endpoint = adminRegistering ? 'register-admin' : (registering ? 'register' : 'login');
    try {
      const data = await request('/auth/' + endpoint, { method: 'POST', body: JSON.stringify(payload) });
      state.token = data.token; state.user = data.user;
      localStorage.setItem('gridwatch_token', data.token);
      // Clear the password input after authentication; the dialog stays in the DOM.
      $('#password').value = '';
      $('#authDialog').close();
      updateAuthControls();
      loadTips();
      loadProfileArea();
      toast(adminRegistering ? 'First administrator account created. Welcome to GridWatch!' : (registering ? 'Account created. Welcome to GridWatch!' : 'You are now logged in.'));
    } catch (error) {
      // The API distinguishes a missing account from a wrong password.
      // Show its message so users know whether to register or retry.
      $('#authError').textContent = error.message;
    }
  }

  function updateAuthControls() {
    const loggedIn = Boolean(state.token);
    const isAdmin = loggedIn && state.user?.role === 'admin';
    $('#adminNavLink').hidden = !isAdmin;
    $('#admin').hidden = !isAdmin;
    if (isAdmin) loadAdminDashboard();
    $('#profileButton').hidden = !loggedIn;
    $('#loginButton').hidden = loggedIn;
    $('#registerButton').hidden = loggedIn;
    $('#logoutButton').hidden = !loggedIn;
  }

  function logoutUser() {
    // Clear both the in-memory session and its persisted token so a refresh stays logged out.
    state.token = null;
    state.user = null;
    state.bookmarkedTipIds.clear();
    state.profileArea = '';
    state.adminReports = [];
    state.adminMetrics = null;
    // Clear credentials retained by the hidden login form before the next sign-in.
    $('#password').value = '';
    localStorage.removeItem('gridwatch_token');
    if ($('#profileDialog').open) $('#profileDialog').close();
    updateAuthControls();
    loadTips();
    renderAreaSummaries();
    toast('You have been logged out.');
  }

  async function restoreSession() {
    if (!state.token) { updateAuthControls(); return; }
    try {
      const data = await request('/auth/me');
      state.user = data.user;
    } catch (error) {
      // An expired token must not leave administrator controls visible.
      state.token = null;
      state.user = null;
      localStorage.removeItem('gridwatch_token');
      console.warn('Saved session could not be restored:', error.message);
    }
    updateAuthControls();
  }

  async function loadAdminDashboard() {
    if (state.user?.role !== 'admin') return;
    try {
      const [metricsData, reportsData, advisoriesData] = await Promise.all([
        request('/admin/metrics'),
        request('/admin/reports'),
        request('/admin/advisories')
      ]);
      state.adminMetrics = metricsData.metrics || {};
      state.adminReports = reportsData.reports || [];
      state.adminAdvisories = advisoriesData.advisories || [];
      renderAdminDashboard();
    } catch (error) {
      $('#adminMetrics').innerHTML = '<div class="empty-state">Admin data could not be loaded. Check your administrator access and refresh.</div>';
      $('#adminReportList').innerHTML = '';
      console.warn('Admin dashboard:', error.message);
    }
  }

  function renderAdminDashboard() {
    const metrics = state.adminMetrics || {};
    $('#adminMetrics').innerHTML = [
      ['Visible reports', metrics.total_reports],
      ['Outage areas · 24h', metrics.active_outage_areas],
      ['Registered users', metrics.registered_users]
    ].map(([label, value]) => `<article class="admin-metric"><span>${escapeHtml(label)}</span><strong>${Number(value || 0)}</strong></article>`).join('');

    $('#adminReportList').innerHTML = state.adminReports.length ? state.adminReports.map((report) => {
      const status = statusLabels[report.status] || report.status;
      const moderationState = report.is_removed ? 'Removed from public feed' : (report.is_verified ? 'Verified' : 'Awaiting verification');
      return `<article class="admin-report-card ${report.is_removed ? 'is-removed' : ''}">
        <div class="admin-report-main">
          <div><span class="status-pill pill-${escapeHtml(report.status)}">${escapeHtml(status)}</span><span class="admin-state">${moderationState}</span></div>
          <h4>${escapeHtml(report.neighborhood)}, ${escapeHtml(report.city)}</h4>
          <p>${escapeHtml(report.notes || report.estimated_duration || 'No additional notes provided.')}</p>
          <small>Submitted by ${escapeHtml(report.reporter || 'Community member')} · ${escapeHtml(timeAgo(report.reported_at))} · ${Number(report.confirmation_count || 0)} confirmations</small>
        </div>
        <div class="admin-report-actions">
          <button class="button button-outline" type="button" data-admin-verify="${Number(report.id)}" data-next="${!report.is_verified}" ${report.is_removed ? 'disabled' : ''}>${report.is_verified ? 'Unverify' : 'Verify'}</button>
          ${report.is_removed
            ? `<button class="button button-outline" type="button" data-admin-remove="${Number(report.id)}" data-next="false">Restore</button>`
            : `<button class="button button-danger" type="button" data-admin-remove="${Number(report.id)}" data-next="true">Remove</button>`}
        </div>
      </article>`;
    }).join('') : '<div class="empty-state">No community reports have been submitted yet.</div>';

    $('#adminAdvisoryList').innerHTML = state.adminAdvisories.length
      ? state.adminAdvisories.map((item) => `
        <article class="admin-advisory-card">
          <div class="admin-advisory-main">
            <div><span class="advisory-admin-category">${escapeHtml(String(item.category || 'community').replace(/[-_]/g, ' ').toUpperCase())}</span><span class="admin-state">${item.is_published ? 'Published' : 'Draft'}</span></div>
            <h4>${escapeHtml(item.title)}</h4>
            <p>${escapeHtml(item.content)}</p>
          </div>
          <div class="admin-advisory-actions">
            <button class="button button-outline" type="button" data-edit-advisory="${Number(item.id)}">Edit</button>
          </div>
        </article>`).join('')
      : '<div class="empty-state">No advisories have been created yet.</div>';
  }

  async function moderateReport(id, field, value) {
    try {
      await request('/admin/reports/' + id, { method: 'PATCH', body: JSON.stringify({ [field]: value }) });
      toast(field === 'isVerified' ? (value ? 'Report verified.' : 'Verification removed.') : (value ? 'Report removed from the public feed.' : 'Report restored.'));
      await Promise.all([loadAdminDashboard(), loadReports(), loadAreaSummaries()]);
    } catch (error) { toast(error.message); }
  }

  async function publishAdvisory(event) {
    event.preventDefault();
    const button = $('#advisorySubmit');
    const isEditing = state.editingAdvisoryId !== null;
    button.disabled = true;
    button.textContent = isEditing ? 'Saving…' : 'Publishing…';
    $('#advisoryError').textContent = '';
    const payload = {
      title: $('#advisoryTitle').value.trim(),
      category: $('#advisoryCategory').value,
      content: $('#advisoryContent').value.trim(),
      isPublished: $('#advisoryPublish').checked
    };
    try {
      await request(isEditing ? `/admin/advisories/${state.editingAdvisoryId}` : '/admin/advisories', {
        method: isEditing ? 'PUT' : 'POST',
        body: JSON.stringify(payload)
      });
      resetAdvisoryForm();
      await Promise.all([loadAdvisories(), loadAdminDashboard()]);
      toast(isEditing ? 'Advisory updated successfully.' : 'Advisory published successfully.');
    } catch (error) {
      $('#advisoryError').textContent = error.message;
    } finally {
      button.disabled = false;
      button.textContent = state.editingAdvisoryId === null ? 'Publish advisory' : 'Save changes';
    }
  }

  function resetAdvisoryForm() {
    state.editingAdvisoryId = null;
    $('#advisoryForm').reset();
    $('#advisoryPublish').checked = true;
    $('#advisorySubmit').textContent = 'Publish advisory';
    $('#advisoryCancelEdit').hidden = true;
    $('#advisoryError').textContent = '';
  }

  function editAdvisory(id) {
    const advisory = state.adminAdvisories.find((item) => Number(item.id) === Number(id));
    if (!advisory) return;
    state.editingAdvisoryId = Number(advisory.id);
    $('#advisoryTitle').value = advisory.title || '';
    $('#advisoryCategory').value = advisory.category || 'community';
    $('#advisoryContent').value = advisory.content || '';
    $('#advisoryPublish').checked = Boolean(advisory.is_published);
    $('#advisorySubmit').textContent = 'Save changes';
    $('#advisoryCancelEdit').hidden = false;
    $('#advisoryError').textContent = '';
    $('#advisoryTitle').focus();
    $('#advisoryForm').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  async function openProfile() {
    if (!state.token) {
      toast('Please log in to view your profile.');
      openAuth('login');
      return;
    }

    $('#profileError').textContent = '';
    // Clear any earlier notification so it cannot look like opening the profile caused a save.
    $('#toast').classList.remove('show');
    $('#toast').textContent = '';
    profileSnapshot = null;
    $('#profileSaveButton').disabled = true;
    // Admin accounts are protected from self-deletion to avoid losing the
    // only moderation account and locking the project owner out.
    const isAdmin = state.user?.role === 'admin';
    $('#deleteAccountButton').hidden = isAdmin;
    $('#accountDeleteNotice').hidden = !isAdmin;
    $('#accountDeleteNotice').textContent = isAdmin
      ? 'Administrator accounts cannot be deleted from this page. This safeguard protects the project’s moderation access.'
      : '';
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
      profileSnapshot = readProfileForm();
    } catch (error) {
      $('#profileError').textContent = error.message;
    } finally {
      $('#profileSaveButton').disabled = false;
    }
  }

  async function deleteAccount() {
    const confirmed = window.confirm(
      'Permanently delete your GridWatch account? Your profile, submitted reports, confirmations and saved tips will also be deleted. This cannot be undone.'
    );
    if (!confirmed) return;

    const button = $('#deleteAccountButton');
    button.disabled = true;
    button.textContent = 'Deleting account…';
    $('#profileError').textContent = '';

    try {
      await request('/profile/account', { method: 'DELETE' });
      // The deleted account's token is no longer useful, so clear all local
      // account state and return the visitor to the public community view.
      state.token = null;
      state.user = null;
      state.bookmarkedTipIds.clear();
      state.profileArea = '';
      state.adminReports = [];
      state.adminMetrics = null;
      localStorage.removeItem('gridwatch_token');
      $('#profileDialog').close();
      updateAuthControls();
      await Promise.all([loadTips(), loadReports(), loadAreaSummaries()]);
      toast('Your account has been permanently deleted.');
    } catch (error) {
      $('#profileError').textContent = error.message;
      button.disabled = false;
      button.textContent = 'Delete my account';
    }
  }

  function readProfileForm() {
    return {
      fullName: $('#profileFullName').value.trim(),
      city: $('#profileCity').value.trim(),
      neighborhood: $('#profileNeighborhood').value.trim(),
      backupSetup: $('#profileBackupSetup').value,
      backupNotes: $('#profileBackupNotes').value.trim()
    };
  }

  async function saveProfile(event) {
    event.preventDefault();
    const saveButton = $('#profileSaveButton');
    const payload = readProfileForm();

    // Close quietly when nothing changed; no update request or success toast is needed.
    if (profileSnapshot && JSON.stringify(payload) === JSON.stringify(profileSnapshot)) {
      $('#profileDialog').close();
      return;
    }

    saveButton.disabled = true;
    saveButton.textContent = 'Saving…';

    try {
      await request('/profile', { method: 'PUT', body: JSON.stringify(payload) });
      profileSnapshot = payload;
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
      await loadAreaSummaries();
    } catch (error) { $('#reportError').textContent = error.message; }
  }

  async function confirmReport(id) {
    if (!state.token) { toast('Log in to confirm a community report.'); openAuth('login'); return; }
    try {
      const data = await request(`/reports/${id}/confirm`, { method: 'POST' });
      // Only show the thank-you message after the API confirms a new insert.
      toast(data.message || 'Thanks for confirming this report.');
      await loadReports();
    } catch (error) {
      // A duplicate confirmation is returned as HTTP 409 with a clear message.
      toast(error.message);
    }
  }

  document.addEventListener('click', (event) => {
    const closeButton = event.target.closest('.modal-close');
    if (closeButton) {
      closeButton.closest('dialog')?.close();
      return;
    }
    const confirm = event.target.closest('[data-confirm]');
    if (confirm) confirmReport(confirm.dataset.confirm);
    const bookmark = event.target.closest('[data-bookmark]');
    if (bookmark) toggleTipBookmark(bookmark.dataset.bookmark);
    const verify = event.target.closest('[data-admin-verify]');
    if (verify) moderateReport(verify.dataset.adminVerify, 'isVerified', verify.dataset.next === 'true');
    const remove = event.target.closest('[data-admin-remove]');
    if (remove) moderateReport(remove.dataset.adminRemove, 'isRemoved', remove.dataset.next === 'true');
    const editAdvisoryButton = event.target.closest('[data-edit-advisory]');
    if (editAdvisoryButton) editAdvisory(editAdvisoryButton.dataset.editAdvisory);
  });
  ['#areaSearch', '#statusFilter', '#recencyFilter'].forEach(selector => $(selector).addEventListener('input', renderReports));
  $('#summarySearch').addEventListener('input', renderAreaSummaries);
  $('#tipCategoryFilter').addEventListener('change', (event) => {
    state.tipCategory = event.target.value;
    renderTips();
  });
  ['#loginButton', '#registerButton'].forEach(selector => $(selector).addEventListener('click', () => openAuth(selector === '#loginButton' ? 'login' : 'register')));
  ['#reportButton', '#feedReportButton', '#ctaReportButton'].forEach(selector => $(selector).addEventListener('click', openReport));
  $('#authForm').addEventListener('submit', submitAuth);
  $('#reportForm').addEventListener('submit', submitReport);
  $('#profileButton').addEventListener('click', openProfile);
  $('#logoutButton').addEventListener('click', logoutUser);
  $('#profileForm').addEventListener('submit', saveProfile);
  $('#deleteAccountButton').addEventListener('click', deleteAccount);
  $('#advisoryForm').addEventListener('submit', publishAdvisory);
  $('#advisoryCancelEdit').addEventListener('click', resetAdvisoryForm);
  $('#adminRefreshButton').addEventListener('click', loadAdminDashboard);
  $('#year').textContent = new Date().getFullYear();

  // Restore the profile entry point when a saved login token is present.
  updateAuthControls();
  restoreSession();

  // Refresh the feed periodically so visitors do not have to reload the page.
  loadReports();
  loadAreaSummaries();
  loadAdvisories();
  loadProfileArea();
  loadTips();
  window.setInterval(() => { loadReports(); loadAreaSummaries(); }, 60000);
})();
