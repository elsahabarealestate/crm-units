/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * EL SAHABA REAL ESTATE — CRM FRONTEND (Vanilla JS)
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * Single-page application with all views.
 * Only API consumer — zero business logic.
 * 
 * Architecture:
 *   • State management via localStorage + memory
 *   • View router with hash-based navigation
 *   • API abstraction layer
 *   • Role-based UI rendering
 * 
 * Security:
 *   • No sheet IDs exposed
 *   • No direct API URLs in UI
 *   • Token-based session
 * 
 * Version: 1.0.0
 * ═══════════════════════════════════════════════════════════════════════════════
 */

const CONFIG = {
  // Replace with your deployed Apps Script Web App URL
  API_URL: 'https://script.google.com/macros/s/AKfycbyjN6e1PFXG8t3LzXloYN0_hMyTCbCH0Ulk7hRmgaBpUUbwEzXZwQxfqSBMO2SrBmty/exec',

  // Items per page for tables
  PAGE_SIZE: 20,

  // Cache keys
  CACHE_USER: 'elsahaba_user',
  CACHE_TOKEN: 'elsahaba_token',
  CACHE_THEME: 'elsahaba_theme'
};

// ═══════════════════════════════════════════════════════════════════════════════
// STATE MANAGEMENT
// ═══════════════════════════════════════════════════════════════════════════════

const state = {
  user: null,
  token: null,
  currentPage: 'dashboard',
  taxonomy: null,
  submissions: [],
  properties: [],
  users: [],
  isLoading: false,
  sidebarOpen: false
};

// ═══════════════════════════════════════════════════════════════════════════════
// API LAYER
// ═══════════════════════════════════════════════════════════════════════════════

async function apiCall(action, payload = {}) {
  const body = {
    action: action,
    token: state.token,
    ...payload
  };

  try {
    const response = await fetch(CONFIG.API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify(body),
      redirect: 'follow'
    });

    if (!response.ok) {
      throw new Error('Network error: ' + response.status);
    }

    const data = await response.json();

    if (data.status === 401 || data.status === 403) {
      // Session expired or unauthorized
      showToast('الجلسة انتهت، سجل دخول تاني', 'error');
      logout();
      return null;
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    showToast('مشكلة في الاتصال بالسيرفر', 'error');
    return null;
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// AUTH
// ═══════════════════════════════════════════════════════════════════════════════

async function login(username, password) {
  showLoading(true);

  const data = await apiCall('login', { 
    username: username, 
    password: password,
    ip_hint: navigator.userAgent
  });

  showLoading(false);

  if (data && data.status === 200) {
    state.token = data.token;
    state.user = data.user;

    localStorage.setItem(CONFIG.CACHE_TOKEN, data.token);
    localStorage.setItem(CONFIG.CACHE_USER, JSON.stringify(data.user));

    showToast('تم تسجيل الدخول بنجاح', 'success');
    initApp();
    return true;
  } else {
    showToast(data?.error || 'اسم المستخدم أو كلمة المرور غلط', 'error');
    return false;
  }
}

async function logout() {
  if (state.token) {
    await apiCall('logout', { token: state.token });
  }

  state.token = null;
  state.user = null;
  state.submissions = [];
  state.properties = [];
  state.users = [];

  localStorage.removeItem(CONFIG.CACHE_TOKEN);
  localStorage.removeItem(CONFIG.CACHE_USER);

  document.getElementById('login-page').classList.remove('hidden');
  document.getElementById('app-container').classList.add('hidden');
  document.getElementById('login-form').reset();

  showToast('تم تسجيل الخروج', 'info');
}

function checkSession() {
  const token = localStorage.getItem(CONFIG.CACHE_TOKEN);
  const userStr = localStorage.getItem(CONFIG.CACHE_USER);

  if (token && userStr) {
    try {
      state.token = token;
      state.user = JSON.parse(userStr);
      return true;
    } catch (e) {
      return false;
    }
  }
  return false;
}

// ═══════════════════════════════════════════════════════════════════════════════
// UI HELPERS
// ═══════════════════════════════════════════════════════════════════════════════

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = 'toast ' + type;

  const icons = {
    success: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
    error: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
    warning: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    info: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
  };

  toast.innerHTML = icons[type] + '<span>' + message + '</span>';
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('toast-exit');
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

function showLoading(show) {
  const loader = document.getElementById('critical-loading');
  if (show) {
    loader.classList.remove('hidden');
  } else {
    loader.classList.add('hidden');
  }
}

function formatPrice(price) {
  if (!price) return '—';
  return new Intl.NumberFormat('ar-EG').format(price) + ' جنيه';
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' });
}

function getStatusBadge(status) {
  if (!status) return '<span class="badge badge-pending">جديد</span>';
  if (status === 'جديد') return '<span class="badge badge-new">جديد</span>';
  if (status === 'تم العرض') return '<span class="badge badge-approved">تم العرض</span>';
  if (status.startsWith('مرفوض')) return '<span class="badge badge-rejected">مرفوض</span>';
  return '<span class="badge badge-pending">' + status + '</span>';
}

function getRoleLabel(role) {
  const labels = {
    superadmin: 'سوبر أدمن',
    admin: 'أدمن',
    editor: 'محرر',
    agent: 'مسوق',
    viewer: 'مشاهد'
  };
  return labels[role] || role;
}

// ═══════════════════════════════════════════════════════════════════════════════
// MODAL
// ═══════════════════════════════════════════════════════════════════════════════

function openModal(title, bodyHtml, footerHtml = '') {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = bodyHtml;
  document.getElementById('modal-footer').innerHTML = footerHtml;
  document.getElementById('modal-overlay').classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('active');
  document.body.style.overflow = '';
}

// Close modal on overlay click
window.addEventListener('click', (e) => {
  if (e.target.id === 'modal-overlay') closeModal();
});

// ═══════════════════════════════════════════════════════════════════════════════
// THEME
// ═══════════════════════════════════════════════════════════════════════════════

function initTheme() {
  const saved = localStorage.getItem(CONFIG.CACHE_THEME) || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  updateThemeIcon(saved);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem(CONFIG.CACHE_THEME, next);
  updateThemeIcon(next);
}

function updateThemeIcon(theme) {
  const sun = document.getElementById('theme-icon-sun');
  const moon = document.getElementById('theme-icon-moon');
  if (theme === 'dark') {
    sun.classList.add('hidden');
    moon.classList.remove('hidden');
  } else {
    sun.classList.remove('hidden');
    moon.classList.add('hidden');
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// NAVIGATION & ROUTING
// ═══════════════════════════════════════════════════════════════════════════════

function navigate(page) {
  state.currentPage = page;

  // Update sidebar active state
  document.querySelectorAll('.nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.page === page);
  });

  // Update page title
  const titles = {
    dashboard: 'الرئيسية',
    submissions: 'الوحدات المقدمة',
    'add-submission': 'إضافة وحدة جديدة',
    properties: 'العقارات المنشورة',
    users: 'المستخدمين',
    taxonomy: 'التصنيفات'
  };
  document.getElementById('page-title').textContent = titles[page] || page;

  // Close sidebar on mobile
  if (window.innerWidth <= 1024) {
    toggleSidebar(false);
  }

  // Render view
  renderView(page);
}

function toggleSidebar(force) {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');

  if (typeof force === 'boolean') {
    state.sidebarOpen = force;
  } else {
    state.sidebarOpen = !state.sidebarOpen;
  }

  sidebar.classList.toggle('open', state.sidebarOpen);
  overlay.classList.toggle('active', state.sidebarOpen);
}

// ═══════════════════════════════════════════════════════════════════════════════
// VIEW RENDERERS
// ═══════════════════════════════════════════════════════════════════════════════

function renderView(page) {
  const container = document.getElementById('content-area');
  container.innerHTML = '';

  switch (page) {
    case 'dashboard':
      renderDashboard(container);
      break;
    case 'submissions':
      renderSubmissions(container);
      break;
    case 'add-submission':
      renderAddSubmission(container);
      break;
    case 'properties':
      renderProperties(container);
      break;
    case 'users':
      renderUsers(container);
      break;
    case 'taxonomy':
      renderTaxonomy(container);
      break;
    default:
      renderDashboard(container);
  }
}

// ─── DASHBOARD ───
async function renderDashboard(container) {
  container.innerHTML = '<div class="loading-overlay" style="position:relative;inset:auto;height:300px;"><div class="spinner"></div></div>';

  const data = await apiCall('getDashboardStats');
  const stats = data?.stats || {};

  const isAdmin = state.user?.role === 'superadmin' || state.user?.role === 'admin';
  const isAgent = state.user?.role === 'agent';

  let html = '<div class="stats-grid">';

  if (!isAgent) {
    html += `
      <div class="stat-card">
        <div class="stat-icon blue"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></div>
        <div class="stat-info"><div class="stat-value">${stats.total_submissions || 0}</div><div class="stat-label">إجمالي الوحدات المقدمة</div></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon green"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg></div>
        <div class="stat-info"><div class="stat-value">${stats.new_submissions || 0}</div><div class="stat-label">وحدات جديدة</div></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon purple"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg></div>
        <div class="stat-info"><div class="stat-value">${stats.total_properties || 0}</div><div class="stat-label">العقارات المنشورة</div></div>
      </div>
    `;
  }

  if (isAgent) {
    html += `
      <div class="stat-card">
        <div class="stat-icon blue"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></div>
        <div class="stat-info"><div class="stat-value">${stats.my_submissions || 0}</div><div class="stat-label">وحداتي المقدمة</div></div>
      </div>
    `;
  }

  html += `
    <div class="stat-card">
      <div class="stat-icon orange"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg></div>
      <div class="stat-info"><div class="stat-value">${stats.approved_submissions || 0}</div><div class="stat-label">تم الموافقة</div></div>
    </div>
  `;

  if (isAdmin) {
    html += `
      <div class="stat-card">
        <div class="stat-icon red"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg></div>
        <div class="stat-info"><div class="stat-value">${stats.total_users || 0}</div><div class="stat-label">المستخدمين</div></div>
      </div>
    `;
  }

  html += '</div>';

  // Recent submissions preview
  html += `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">آخر الوحدات المقدمة</h3>
        <button class="btn btn-sm btn-secondary" onclick="app.navigate('submissions')">عرض الكل</button>
      </div>
      <div class="card-body" id="recent-submissions">
        <div class="loading-overlay" style="position:relative;inset:auto;height:150px;"><div class="spinner"></div></div>
      </div>
    </div>
  `;

  container.innerHTML = html;

  // Load recent submissions
  const subData = await apiCall('getSubmissions', { status: 'all' });
  if (subData && subData.submissions) {
    const recent = subData.submissions.slice(0, 5);
    const tbody = recent.map(s => `
      <tr>
        <td><strong>#${s['unit id']}</strong></td>
        <td>${s['الاسم'] || '—'}</td>
        <td>${s['نوع الوحدة'] || '—'}</td>
        <td>${s['المدينة'] || '—'} — ${s['المنطقة'] || '—'}</td>
        <td>${formatPrice(s['السعر'])}</td>
        <td>${getStatusBadge(s['Status'])}</td>
        <td>${formatDate(s['Created At'])}</td>
      </tr>
    `).join('');

    document.getElementById('recent-submissions').innerHTML = `
      <div class="table-container">
        <table class="data-table">
          <thead><tr><th>رقم الوحدة</th><th>المالك</th><th>النوع</th><th>الموقع</th><th>السعر</th><th>الحالة</th><th>التاريخ</th></tr></thead>
          <tbody>${tbody}</tbody>
        </table>
      </div>
    `;
  }
}

// ─── SUBMISSIONS ───
async function renderSubmissions(container) {
  container.innerHTML = `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">الوحدات المقدمة</h3>
        <div class="flex gap-2">
          <select class="form-input" id="sub-status-filter" onchange="app.loadSubmissions()" style="width:140px;">
            <option value="all">كل الحالات</option>
            <option value="جديد">جديد</option>
            <option value="تم العرض">تم العرض</option>
            <option value="مرفوض">مرفوض</option>
          </select>
          <button class="btn btn-primary btn-sm" onclick="app.navigate('add-submission')">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            إضافة وحدة
          </button>
        </div>
      </div>
      <div class="card-body" id="submissions-list">
        <div class="loading-overlay" style="position:relative;inset:auto;height:300px;"><div class="spinner"></div></div>
      </div>
    </div>
  `;

  await loadSubmissions();
}

async function loadSubmissions() {
  const status = document.getElementById('sub-status-filter')?.value || 'all';
  const data = await apiCall('getSubmissions', { status: status });

  const listEl = document.getElementById('submissions-list');
  if (!listEl) return;

  if (!data || !data.submissions || data.submissions.length === 0) {
    listEl.innerHTML = `
      <div class="empty-state">
        <svg class="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
        <h3>مفيش وحدات</h3>
        <p>لسه مفيش وحدات مقدمة في النظام</p>
      </div>
    `;
    return;
  }

  const canEdit = state.user?.role !== 'viewer';
  const canApprove = state.user?.role === 'superadmin' || state.user?.role === 'admin';
  const canDelete = state.user?.role === 'superadmin';

  const tbody = data.submissions.map(s => {
    const unitId = s['unit id'];
    return `
      <tr>
        <td><strong>#${unitId}</strong></td>
        <td>${s['الاسم'] || '—'}</td>
        <td>${s['نوع الوحدة'] || '—'}</td>
        <td>${s['المدينة'] || '—'} — ${s['المنطقة'] || '—'}</td>
        <td>${formatPrice(s['السعر'])}</td>
        <td>${getStatusBadge(s['Status'])}</td>
        <td>${formatDate(s['Created At'])}</td>
        <td>
          <div class="action-btns">
            <button class="action-btn view" onclick="app.viewSubmission(${unitId})" title="عرض التفاصيل">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
            </button>
            ${canEdit ? `
            <button class="action-btn edit" onclick="app.editSubmission(${unitId})" title="تعديل">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
            ` : ''}
            ${canApprove && s['Status'] === 'جديد' ? `
            <button class="action-btn approve" onclick="app.approveSubmission(${unitId})" title="موافقة">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            </button>
            <button class="action-btn reject" onclick="app.rejectSubmission(${unitId})" title="رفض">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
            ` : ''}
          </div>
        </td>
      </tr>
    `;
  }).join('');

  listEl.innerHTML = `
    <div class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th>رقم الوحدة</th>
            <th>المالك</th>
            <th>النوع</th>
            <th>الموقع</th>
            <th>السعر</th>
            <th>الحالة</th>
            <th>التاريخ</th>
            <th>إجراءات</th>
          </tr>
        </thead>
        <tbody>${tbody}</tbody>
      </table>
    </div>
  `;
}

// ─── ADD SUBMISSION ───
async function renderAddSubmission(container) {
  // Load taxonomy for dropdowns
  if (!state.taxonomy) {
    const taxData = await apiCall('getTaxonomy');
    if (taxData && taxData.taxonomy) {
      state.taxonomy = taxData.taxonomy;
    }
  }

  const tax = state.taxonomy || {};

  const unitTypes = (tax.unit_types || [])
    .filter(u => u.active === true || u.active === 'TRUE')
    .map(u => `<option value="${u.label_ar}">${u.label_ar}</option>`).join('');

  const cities = (tax.cities || [])
    .filter(c => c.active === true || c.active === 'TRUE')
    .map(c => `<option value="${c.label_ar}">${c.label_ar}</option>`).join('');

  const finishing = (tax.finishing || [])
    .filter(f => f.active === true || f.active === 'TRUE')
    .map(f => `<option value="${f.label_ar}">${f.label_ar}</option>`).join('');

  const listingTypes = (tax.listing_types || [])
    .filter(l => l.active === true || l.active === 'TRUE')
    .map(l => `<option value="${l.label_ar}">${l.label_ar}</option>`).join('');

  container.innerHTML = `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">إضافة وحدة جديدة</h3>
      </div>
      <div class="card-body">
        <form id="submission-form" onsubmit="app.submitForm(event)">
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">اسم المالك *</label>
              <input type="text" name="owner_name" class="form-input" required value="${state.user?.username || ''}">
            </div>
            <div class="form-group">
              <label class="form-label">رقم الهاتف</label>
              <input type="tel" name="phone" class="form-input" placeholder="01xxxxxxxxx">
            </div>
            <div class="form-group">
              <label class="form-label">رقم الواتساب</label>
              <input type="tel" name="whatsapp" class="form-input" placeholder="01xxxxxxxxx">
            </div>
            <div class="form-group">
              <label class="form-label">نوع الوحدة *</label>
              <select name="unit_type" class="form-input" required>
                <option value="">اختار النوع</option>
                ${unitTypes}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">النوع (بيع/إيجار) *</label>
              <select name="listing_type" class="form-input" required>
                <option value="">اختار</option>
                ${listingTypes}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">السعر (جنيه) *</label>
              <input type="number" name="price" class="form-input" required min="0">
            </div>
            <div class="form-group">
              <label class="form-label">المدينة *</label>
              <select name="city" class="form-input" required>
                <option value="">اختار المدينة</option>
                ${cities}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">المنطقة *</label>
              <input type="text" name="district" class="form-input" required placeholder="مثال: الهرم">
            </div>
            <div class="form-group">
              <label class="form-label">حالة التشطيب *</label>
              <select name="finishing" class="form-input" required>
                <option value="">اختار</option>
                ${finishing}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">عدد الغرف *</label>
              <input type="number" name="rooms" class="form-input" required min="0">
            </div>
            <div class="form-group">
              <label class="form-label">عدد الحمامات *</label>
              <input type="number" name="bathrooms" class="form-input" required min="0">
            </div>
            <div class="form-group full-width">
              <label class="form-label">روابط الصور (Cloudinary URLs)</label>
              <div class="form-grid" style="grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));">
                ${[1,2,3,4,5,6,7,8,9,10].map(i => `
                  <input type="url" name="image_${i}" class="form-input" placeholder="رابط الصورة ${i}">
                `).join('')}
              </div>
            </div>
            <div class="form-group full-width">
              <label class="form-label">وصف الوحدة</label>
              <textarea name="description" class="form-input" rows="4" placeholder="اكتب وصف تفصيلي للوحدة..."></textarea>
            </div>
            <div class="form-group full-width">
              <label class="form-label">رابط الموقع (Google Maps)</label>
              <input type="url" name="location_url" class="form-input" placeholder="https://maps.app.goo.gl/...">
            </div>
          </div>
          <div class="mt-4 flex gap-2">
            <button type="submit" class="btn btn-primary">حفظ الوحدة</button>
            <button type="button" class="btn btn-secondary" onclick="app.navigate('submissions')">إلغاء</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

async function submitForm(e) {
  e.preventDefault();
  const form = e.target;
  const formData = new FormData(form);

  const payload = {
    owner_name: formData.get('owner_name'),
    phone: formData.get('phone'),
    whatsapp: formData.get('whatsapp'),
    unit_type: formData.get('unit_type'),
    listing_type: formData.get('listing_type'),
    price: parseInt(formData.get('price')) || 0,
    city: formData.get('city'),
    district: formData.get('district'),
    finishing: formData.get('finishing'),
    rooms: parseInt(formData.get('rooms')) || 0,
    bathrooms: parseInt(formData.get('bathrooms')) || 0,
    description: formData.get('description'),
    location_url: formData.get('location_url')
  };

  // Add images
  for (let i = 1; i <= 10; i++) {
    const img = formData.get('image_' + i);
    if (img) payload['image_' + i] = img;
  }

  showLoading(true);
  const data = await apiCall('createSubmission', payload);
  showLoading(false);

  if (data && data.status === 200) {
    showToast('تم إضافة الوحدة بنجاح', 'success');
    navigate('submissions');
  } else {
    showToast(data?.error || 'حصل مشكلة، جرب تاني', 'error');
  }
}

// ─── VIEW SUBMISSION DETAIL ───
async function viewSubmission(unitId) {
  const data = await apiCall('getSubmission', { unit_id: unitId });
  if (!data || !data.submission) {
    showToast('مش لاقي الوحدة', 'error');
    return;
  }

  const s = data.submission;
  const images = [];
  for (let i = 1; i <= 10; i++) {
    const img = s['الصورة ' + (i === 1 ? 'الأولى' : i === 2 ? 'الثانية' : i === 3 ? 'الثالثة' : i === 4 ? 'الرابعة' : i === 5 ? 'الخامسة' : i === 6 ? 'السادسة' : i === 7 ? 'السابعة' : i === 8 ? 'الثامنة' : i === 9 ? 'التاسعة' : 'العاشرة')];
    if (img) images.push(img);
  }

  const imageHtml = images.length > 0 
    ? `<div class="image-grid mb-3">${images.map(img => `<div class="image-preview"><img src="${img}" alt="صورة" loading="lazy"></div>`).join('')}</div>`
    : '<p class="text-muted mb-3">مفيش صور</p>';

  const body = `
    <div class="form-grid">
      <div class="form-group">
        <label class="form-label">رقم الوحدة</label>
        <div class="form-input" style="background:var(--bg-tertiary);">#${s['unit id']}</div>
      </div>
      <div class="form-group">
        <label class="form-label">الحالة</label>
        <div>${getStatusBadge(s['Status'])}</div>
      </div>
      <div class="form-group">
        <label class="form-label">المالك</label>
        <div class="form-input" style="background:var(--bg-tertiary);">${s['الاسم'] || '—'}</div>
      </div>
      <div class="form-group">
        <label class="form-label">رقم الهاتف</label>
        <div class="form-input" style="background:var(--bg-tertiary);direction:ltr;text-align:right;">${s['رقم الهاتف'] || '—'}</div>
      </div>
      <div class="form-group">
        <label class="form-label">النوع</label>
        <div class="form-input" style="background:var(--bg-tertiary);">${s['نوع الوحدة'] || '—'} — ${s['ايجار / بيع'] || '—'}</div>
      </div>
      <div class="form-group">
        <label class="form-label">السعر</label>
        <div class="form-input" style="background:var(--bg-tertiary);color:var(--accent-primary);font-weight:700;">${formatPrice(s['السعر'])}</div>
      </div>
      <div class="form-group">
        <label class="form-label">الموقع</label>
        <div class="form-input" style="background:var(--bg-tertiary);">${s['المدينة'] || '—'} — ${s['المنطقة'] || '—'}</div>
      </div>
      <div class="form-group">
        <label class="form-label">التشطيب</label>
        <div class="form-input" style="background:var(--bg-tertiary);">${s['حالة التشطيب'] || '—'}</div>
      </div>
      <div class="form-group">
        <label class="form-label">الغرف / الحمامات</label>
        <div class="form-input" style="background:var(--bg-tertiary);">${s['عدد الغرف'] || '—'} غرف / ${s['عدد الحمامات'] || '—'} حمام</div>
      </div>
      <div class="form-group full-width">
        <label class="form-label">الوصف</label>
        <div class="form-input" style="background:var(--bg-tertiary);min-height:80px;">${s['وصف الشقة'] || '—'}</div>
      </div>
      <div class="form-group full-width">
        <label class="form-label">الصور</label>
        ${imageHtml}
      </div>
      ${s['موقع الوحدة'] ? `
      <div class="form-group full-width">
        <label class="form-label">رابط الموقع</label>
        <a href="${s['موقع الوحدة']}" target="_blank" class="btn btn-secondary btn-sm" style="width:auto;display:inline-flex;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
          فتح الموقع على الخريطة
        </a>
      </div>
      ` : ''}
    </div>
  `;

  const canApprove = state.user?.role === 'superadmin' || state.user?.role === 'admin';
  const isNew = s['Status'] === 'جديد';

  let footer = '<button class="btn btn-secondary" onclick="app.closeModal()">إغلاق</button>';
  if (canApprove && isNew) {
    footer = `
      <button class="btn btn-success" onclick="app.approveSubmission(${unitId}); app.closeModal();">موافقة ونشر</button>
      <button class="btn btn-danger" onclick="app.rejectSubmission(${unitId}); app.closeModal();">رفض</button>
      <button class="btn btn-secondary" onclick="app.closeModal()">إغلاق</button>
    `;
  }

  openModal('تفاصيل الوحدة #' + unitId, body, footer);
}

// ─── EDIT SUBMISSION ───
async function editSubmission(unitId) {
  const data = await apiCall('getSubmission', { unit_id: unitId });
  if (!data || !data.submission) {
    showToast('مش لاقي الوحدة', 'error');
    return;
  }

  const s = data.submission;

  const body = `
    <form id="edit-sub-form" onsubmit="app.saveEdit(event, ${unitId})">
      <div class="form-grid">
        <div class="form-group">
          <label class="form-label">السعر</label>
          <input type="number" name="السعر" class="form-input" value="${s['السعر'] || ''}">
        </div>
        <div class="form-group">
          <label class="form-label">حالة التشطيب</label>
          <input type="text" name="حالة التشطيب" class="form-input" value="${s['حالة التشطيب'] || ''}">
        </div>
        <div class="form-group">
          <label class="form-label">عدد الغرف</label>
          <input type="number" name="عدد الغرف" class="form-input" value="${s['عدد الغرف'] || ''}">
        </div>
        <div class="form-group">
          <label class="form-label">عدد الحمامات</label>
          <input type="number" name="عدد الحمامات" class="form-input" value="${s['عدد الحمامات'] || ''}">
        </div>
        <div class="form-group full-width">
          <label class="form-label">وصف الشقة</label>
          <textarea name="وصف الشقة" class="form-input" rows="3">${s['وصف الشقة'] || ''}</textarea>
        </div>
      </div>
    </form>
  `;

  const footer = `
    <button type="button" class="btn btn-primary" onclick="document.getElementById('edit-sub-form').dispatchEvent(new Event('submit'))">حفظ التعديلات</button>
    <button class="btn btn-secondary" onclick="app.closeModal()">إلغاء</button>
  `;

  openModal('تعديل الوحدة #' + unitId, body, footer);
}

async function saveEdit(e, unitId) {
  e.preventDefault();
  const form = e.target;
  const formData = new FormData(form);
  const updates = {};

  formData.forEach((value, key) => {
    if (value) updates[key] = value;
  });

  showLoading(true);
  const data = await apiCall('updateSubmission', { unit_id: unitId, updates: updates });
  showLoading(false);

  if (data && data.status === 200) {
    showToast('تم التعديل بنجاح', 'success');
    closeModal();
    loadSubmissions();
  } else {
    showToast(data?.error || 'حصل مشكلة', 'error');
  }
}

// ─── APPROVE / REJECT ───
async function approveSubmission(unitId) {
  if (!confirm('متأكد إنك عايز توافق على الوحدة دي و تنشرها؟')) return;

  showLoading(true);
  const data = await apiCall('approveSubmission', { unit_id: unitId });
  showLoading(false);

  if (data && data.status === 200) {
    showToast('تم الموافقة ونشر الوحدة بنجاح', 'success');
    loadSubmissions();
  } else {
    showToast(data?.error || 'حصل مشكلة', 'error');
  }
}

async function rejectSubmission(unitId) {
  const reason = prompt('اكتب سبب الرفض (اختياري):') || 'مرفوض من الأدمن';

  showLoading(true);
  const data = await apiCall('rejectSubmission', { unit_id: unitId, reason: reason });
  showLoading(false);

  if (data && data.status === 200) {
    showToast('تم رفض الوحدة', 'warning');
    loadSubmissions();
  } else {
    showToast(data?.error || 'حصل مشكلة', 'error');
  }
}

// ─── PROPERTIES ───
async function renderProperties(container) {
  container.innerHTML = `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">العقارات المنشورة</h3>
      </div>
      <div class="card-body" id="properties-list">
        <div class="loading-overlay" style="position:relative;inset:auto;height:300px;"><div class="spinner"></div></div>
      </div>
    </div>
  `;

  const data = await apiCall('getProperties');
  const listEl = document.getElementById('properties-list');

  if (!data || !data.properties || data.properties.length === 0) {
    listEl.innerHTML = `
      <div class="empty-state">
        <svg class="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
        <h3>مفيش عقارات منشورة</h3>
        <p>العقارات هتظهر هنا بعد ما الأدمن يوافق عليها</p>
      </div>
    `;
    return;
  }

  const canDelete = state.user?.role === 'superadmin';

  const cards = data.properties.map(p => {
    const images = [];
    for (let i = 1; i <= 10; i++) {
      if (p['image_' + i]) images.push(p['image_' + i]);
    }
    const firstImage = images[0] || '';

    return `
      <div class="property-card">
        <div class="property-image">
          ${firstImage ? `<img src="${firstImage}" alt="${p.title_ar}" loading="lazy">` : '<div style="display:flex;align-items:center;justify-content:center;height:100%;color:var(--text-muted);">مفيش صورة</div>'}
          <span class="badge badge-approved">${p.listing_type === 'sale' ? 'للبيع' : 'للإيجار'}</span>
        </div>
        <div class="property-info">
          <div class="property-title">${p.title_ar || '—'}</div>
          <div class="property-location">${p.city_en || '—'} — ${p.district_ar || '—'}</div>
          <div class="property-meta">
            <span class="property-meta-item">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
              ${p.main_category || '—'}
            </span>
            <span class="property-meta-item">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 22h20"/><path d="M2 6h20"/><path d="M2 10h20"/><path d="M2 14h20"/><path d="M2 18h20"/></svg>
              ${p.rooms || '—'} غرف
            </span>
            <span class="property-meta-item">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/></svg>
              ${p.bathrooms || '—'} حمام
            </span>
          </div>
          <div class="property-price">${formatPrice(p.price)}</div>
          ${canDelete ? `
          <div class="mt-2">
            <button class="btn btn-danger btn-sm" onclick="app.deleteProperty('${p.property_id}')">حذف العقار</button>
          </div>
          ` : ''}
        </div>
      </div>
    `;
  }).join('');

  listEl.innerHTML = `<div class="properties-grid">${cards}</div>`;
}

async function deleteProperty(propId) {
  if (!confirm('متأكد إنك عايز تمسح العقار ده؟')) return;

  showLoading(true);
  const data = await apiCall('deleteProperty', { property_id: propId });
  showLoading(false);

  if (data && data.status === 200) {
    showToast('تم حذف العقار', 'success');
    renderProperties(document.getElementById('content-area'));
  } else {
    showToast(data?.error || 'حصل مشكلة', 'error');
  }
}

// ─── USERS ───
async function renderUsers(container) {
  container.innerHTML = `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">المستخدمين</h3>
        <button class="btn btn-primary btn-sm" onclick="app.showAddUserModal()">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          مستخدم جديد
        </button>
      </div>
      <div class="card-body" id="users-list">
        <div class="loading-overlay" style="position:relative;inset:auto;height:300px;"><div class="spinner"></div></div>
      </div>
    </div>
  `;

  const data = await apiCall('getUsers');
  const listEl = document.getElementById('users-list');

  if (!data || !data.users || data.users.length === 0) {
    listEl.innerHTML = '<p class="text-center text-muted">مفيش مستخدمين</p>';
    return;
  }

  const tbody = data.users.map(u => `
    <tr>
      <td><strong>${u.user_id}</strong></td>
      <td>${u.full_name || '—'}</td>
      <td>${u.email || '—'}</td>
      <td><span class="badge badge-${u.role === 'superadmin' ? 'approved' : u.role === 'admin' ? 'new' : 'pending'}">${getRoleLabel(u.role)}</span></td>
      <td>${u.is_active ? '<span style="color:var(--accent-success);">✓ نشط</span>' : '<span style="color:var(--accent-danger);">✗ متعطل</span>'}</td>
      <td>${formatDate(u.created_at)}</td>
      <td>
        <div class="action-btns">
          <button class="action-btn edit" onclick="app.editUser('${u.user_id}')" title="تعديل">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button class="action-btn delete" onclick="app.deleteUser('${u.user_id}')" title="حذف">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>
      </td>
    </tr>
  `).join('');

  listEl.innerHTML = `
    <div class="table-container">
      <table class="data-table">
        <thead><tr><th>المعرف</th><th>الاسم</th><th>الإيميل</th><th>الدور</th><th>الحالة</th><th>تاريخ الإنشاء</th><th>إجراءات</th></tr></thead>
        <tbody>${tbody}</tbody>
      </table>
    </div>
  `;
}

function showAddUserModal() {
  const body = `
    <form id="add-user-form" onsubmit="app.createUser(event)">
      <div class="form-grid">
        <div class="form-group">
          <label class="form-label">اسم المستخدم *</label>
          <input type="text" name="username" class="form-input" required>
        </div>
        <div class="form-group">
          <label class="form-label">الإيميل</label>
          <input type="email" name="email" class="form-input">
        </div>
        <div class="form-group">
          <label class="form-label">كلمة المرور *</label>
          <input type="password" name="password" class="form-input" required>
        </div>
        <div class="form-group">
          <label class="form-label">الدور *</label>
          <select name="role" class="form-input" required>
            <option value="viewer">مشاهد</option>
            <option value="agent">مسوق</option>
            <option value="editor">محرر</option>
            <option value="admin">أدمن</option>
          </select>
        </div>
      </div>
    </form>
  `;

  const footer = `
    <button type="button" class="btn btn-primary" onclick="document.getElementById('add-user-form').dispatchEvent(new Event('submit'))">إضافة</button>
    <button class="btn btn-secondary" onclick="app.closeModal()">إلغاء</button>
  `;

  openModal('مستخدم جديد', body, footer);
}

async function createUser(e) {
  e.preventDefault();
  const form = e.target;
  const formData = new FormData(form);

  showLoading(true);
  const data = await apiCall('createUser', {
    username: formData.get('username'),
    email: formData.get('email'),
    password: formData.get('password'),
    role: formData.get('role')
  });
  showLoading(false);

  if (data && data.status === 200) {
    showToast('تم إضافة المستخدم', 'success');
    closeModal();
    renderUsers(document.getElementById('content-area'));
  } else {
    showToast(data?.error || 'حصل مشكلة', 'error');
  }
}

async function editUser(userId) {
  // Simplified edit - just toggle active status
  const data = await apiCall('updateUser', {
    user_id: userId,
    updates: { is_active: true }
  });

  if (data && data.status === 200) {
    showToast('تم التحديث', 'success');
    renderUsers(document.getElementById('content-area'));
  }
}

async function deleteUser(userId) {
  if (!confirm('متأكد إنك عايز تمسح المستخدم ده؟')) return;

  showLoading(true);
  const data = await apiCall('deleteUser', { user_id: userId });
  showLoading(false);

  if (data && data.status === 200) {
    showToast('تم حذف المستخدم', 'success');
    renderUsers(document.getElementById('content-area'));
  } else {
    showToast(data?.error || 'حصل مشكلة', 'error');
  }
}

// ─── TAXONOMY ───
async function renderTaxonomy(container) {
  if (!state.taxonomy) {
    const taxData = await apiCall('getTaxonomy');
    if (taxData && taxData.taxonomy) {
      state.taxonomy = taxData.taxonomy;
    }
  }

  const tax = state.taxonomy || {};

  let html = '<div class="tabs">';
  const sections = ['categories', 'unit_types', 'cities', 'districts', 'finishing'];
  const labels = { categories: 'الفئات', unit_types: 'أنواع الوحدات', cities: 'المدن', districts: 'المناطق', finishing: 'التشطيب' };

  sections.forEach((sec, i) => {
    html += `<button class="tab ${i === 0 ? 'active' : ''}" onclick="app.showTaxSection('${sec}', this)">${labels[sec]}</button>`;
  });
  html += '</div>';

  html += '<div id="taxonomy-content">';

  // Default show categories
  const items = tax.categories || [];
  html += renderTaxTable('categories', items, ['key_en', 'label_ar', 'active']);
  html += '</div>';

  container.innerHTML = html;
}

function showTaxSection(section, btn) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');

  const tax = state.taxonomy || {};
  const items = tax[section] || [];

  const headersMap = {
    categories: ['key_en', 'label_ar', 'active'],
    unit_types: ['key_en', 'label_ar', 'category_key', 'active'],
    cities: ['key_en', 'label_ar', 'active'],
    districts: ['key_en', 'label_ar', 'city_key', 'active'],
    finishing: ['key_en', 'label_ar', 'active']
  };

  document.getElementById('taxonomy-content').innerHTML = renderTaxTable(section, items, headersMap[section]);
}

function renderTaxTable(section, items, headers) {
  if (!items.length) return '<p class="text-muted">مفيش بيانات</p>';

  const headerLabels = {
    key_en: 'المفتاح (EN)',
    label_ar: 'الاسم (AR)',
    category_key: 'فئة الأب',
    city_key: 'المدينة',
    active: 'نشط؟'
  };

  const thead = headers.map(h => `<th>${headerLabels[h] || h}</th>`).join('');

  const tbody = items.map(item => {
    return '<tr>' + headers.map(h => {
      const val = item[h];
      if (h === 'active') {
        return `<td>${val === true || val === 'TRUE' ? '<span style="color:var(--accent-success);">✓</span>' : '<span style="color:var(--accent-danger);">✗</span>'}</td>`;
      }
      return `<td>${val || '—'}</td>`;
    }).join('') + '</tr>';
  }).join('');

  return `
    <div class="table-container">
      <table class="data-table">
        <thead><tr>${thead}</tr></thead>
        <tbody>${tbody}</tbody>
      </table>
    </div>
  `;
}

// ═══════════════════════════════════════════════════════════════════════════════
// INITIALIZATION
// ═══════════════════════════════════════════════════════════════════════════════

function initApp() {
  // Hide login, show app
  document.getElementById('login-page').classList.add('hidden');
  document.getElementById('app-container').classList.remove('hidden');
  document.getElementById('critical-loading').classList.add('hidden');

  // Update user info in sidebar
  const user = state.user;
  document.getElementById('user-name').textContent = user?.username || 'User';
  document.getElementById('user-role').textContent = getRoleLabel(user?.role);
  document.getElementById('user-avatar').textContent = (user?.username || 'U').charAt(0).toUpperCase();

  // Show/hide admin-only nav items
  const isAdmin = user?.role === 'superadmin' || user?.role === 'admin';
  document.querySelectorAll('.admin-only').forEach(el => {
    el.classList.toggle('hidden', !isAdmin);
  });

  // Load initial view
  navigate('dashboard');
}

// Login form handler
document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const username = document.getElementById('login-username').value;
  const password = document.getElementById('login-password').value;
  await login(username, password);
});

// Sidebar overlay click
document.getElementById('sidebar-overlay').addEventListener('click', () => {
  toggleSidebar(false);
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeModal();
    toggleSidebar(false);
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// BOOT
// ═══════════════════════════════════════════════════════════════════════════════

function boot() {
  initTheme();

  if (checkSession()) {
    initApp();
  } else {
    document.getElementById('critical-loading').classList.add('hidden');
    document.getElementById('login-page').classList.remove('hidden');
  }
}

// Global app object for inline event handlers
window.app = {
  navigate,
  toggleSidebar,
  toggleTheme,
  logout,
  closeModal,
  openModal,
  loadSubmissions,
  viewSubmission,
  editSubmission,
  saveEdit,
  submitForm,
  approveSubmission,
  rejectSubmission,
  deleteProperty,
  showAddUserModal,
  createUser,
  editUser,
  deleteUser,
  showTaxSection
};

// Start
document.addEventListener('DOMContentLoaded', boot);
