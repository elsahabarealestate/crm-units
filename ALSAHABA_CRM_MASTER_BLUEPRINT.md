# MASTER PROJECT BLUEPRINT
## AL SAHABA Real Estate Investment & Marketing
## Internal Real Estate Operations Platform (CRM)

**Blueprint Version:** 1.0.0  
**Date:** 2026-05-14  
**Stack:** HTML + CSS + JS (Frontend) · Google Apps Script (Backend) · Google Sheets (Database)  
**Language:** Egyptian Arabic UI · English keys in code

---

## TABLE OF CONTENTS

1. Project Overview & Architecture Summary
2. Complete Folder & File Structure
3. Naming Conventions & Coding Standards
4. Database Schema (Google Sheets)
5. Apps Script Backend Architecture
6. Frontend Architecture & UI System
7. Authentication & Session Architecture
8. Permissions Architecture
9. Smart Arabic ↔ English Mapping System
10. Approval Workflow Architecture
11. API Structure & Security
12. Shared Constants, Services & Utilities
13. Audit Log Strategy
14. Notification System Architecture
15. Responsive Design Rules
16. Error Handling & Logging Strategy
17. Future Scalability Plan
18. Deployment Strategy
19. Phase-by-Phase Development Plan

---

## 1. PROJECT OVERVIEW & ARCHITECTURE SUMMARY

```
┌─────────────────────────────────────────────────────────────────┐
│                   AL SAHABA CRM — System Map                    │
├──────────────────────┬──────────────────────────────────────────┤
│   FRONTEND (GAS Web) │  HTML + CSS + JS served via Apps Script  │
│                      │  doGet() → returns HtmlService output    │
├──────────────────────┼──────────────────────────────────────────┤
│   BACKEND            │  Google Apps Script (.gs files)          │
│                      │  REST-like API via google.script.run      │
├──────────────────────┼──────────────────────────────────────────┤
│   DATABASE           │  Google Sheets (3 live + 3 new sheets)  │
│                      │  Production sheets NEVER broken          │
├──────────────────────┼──────────────────────────────────────────┤
│   AUTH               │  Session tokens in PropertiesService     │
│                      │  Password hashed with SHA-256            │
└──────────────────────┴──────────────────────────────────────────┘
```

**Google Apps Script Deployment Model:**
- The entire frontend is served as a Web App from a single Google Apps Script project.
- `doGet(e)` routes to the correct HTML page based on URL parameters.
- `google.script.run` is used exclusively for all backend calls (no external API).
- The Web App URL is the single entry point for all users.

---

## 2. COMPLETE FOLDER & FILE STRUCTURE

```
/alsahaba-crm/
│
├── README.md                         ← Developer guide
│
├── backend/                          ← All .gs files (Apps Script)
│   ├── Code.gs                       ← doGet() router, Web App entry
│   ├── Auth.gs                       ← Login, sessions, password hashing
│   ├── Users.gs                      ← User CRUD, role management
│   ├── Properties.gs                 ← Properties CRUD, publish logic
│   ├── Submissions.gs                ← Submission pipeline management
│   ├── Taxonomy.gs                   ← Taxonomy reads + management
│   ├── Workflow.gs                   ← Approval / rejection pipeline
│   ├── Notifications.gs              ← Email notifications
│   ├── AuditLog.gs                   ← Audit trail writes
│   ├── Permissions.gs                ← Permission checks (central)
│   ├── Utils.gs                      ← Shared utilities (IDs, dates...)
│   └── Config.gs                     ← Sheet IDs, constants, config
│
├── frontend/
│   ├── pages/
│   │   ├── login.html                ← Login page
│   │   ├── dashboard.html            ← Main dashboard / KPI overview
│   │   ├── submissions.html          ← Submission pipeline list
│   │   ├── submission-detail.html    ← Single submission review
│   │   ├── properties.html           ← Published properties list
│   │   ├── property-form.html        ← Add / Edit property form
│   │   ├── taxonomy.html             ← Taxonomy management
│   │   ├── users.html                ← User management
│   │   ├── audit-log.html            ← Audit trail viewer
│   │   └── settings.html             ← System settings / notifications
│   │
│   ├── components/
│   │   ├── sidebar.html              ← Navigation sidebar
│   │   ├── topbar.html               ← Top bar (user, logout, dark/light)
│   │   ├── modal.html                ← Reusable modal shell
│   │   ├── toast.html                ← Toast notification component
│   │   ├── table.html                ← Reusable data table component
│   │   ├── image-gallery.html        ← Image review / sort component
│   │   └── confirm-dialog.html       ← Confirm action dialog
│   │
│   ├── css/
│   │   ├── design-tokens.css         ← CSS variables (colors, fonts, spacing)
│   │   ├── base.css                  ← Reset, global typography
│   │   ├── layout.css                ← Sidebar, topbar, page layout
│   │   ├── components.css            ← Buttons, inputs, cards, badges
│   │   ├── table.css                 ← Table styles
│   │   ├── forms.css                 ← Form styles
│   │   ├── modal.css                 ← Modal styles
│   │   ├── dark-mode.css             ← Dark mode overrides
│   │   └── animations.css            ← Transitions, keyframes
│   │
│   └── js/
│       ├── services/
│       │   ├── api.service.js        ← Wraps google.script.run calls
│       │   ├── auth.service.js       ← Login, logout, session check
│       │   ├── property.service.js   ← Property-related API calls
│       │   ├── submission.service.js ← Submission API calls
│       │   ├── taxonomy.service.js   ← Taxonomy API calls
│       │   └── user.service.js       ← User management API calls
│       │
│       ├── utils/
│       │   ├── format.utils.js       ← Price formatting, date formatting
│       │   ├── validate.utils.js     ← Client-side form validation
│       │   ├── dom.utils.js          ← DOM helpers
│       │   └── storage.utils.js      ← sessionStorage helpers
│       │
│       ├── components/
│       │   ├── sidebar.js            ← Sidebar init, active state
│       │   ├── modal.js              ← Modal open/close/confirm
│       │   ├── toast.js              ← Toast show/hide
│       │   ├── table.js              ← Table render, sort, paginate
│       │   ├── theme.js              ← Dark/light mode toggle
│       │   └── image-gallery.js      ← Image gallery with drag sort
│       │
│       └── pages/
│           ├── login.js
│           ├── dashboard.js
│           ├── submissions.js
│           ├── submission-detail.js
│           ├── properties.js
│           ├── property-form.js
│           ├── taxonomy.js
│           ├── users.js
│           ├── audit-log.js
│           └── settings.js
│
└── scripts/
    ├── create_users_sheet.py         ← Python: generates Users sheet Excel
    ├── create_audit_sheet.py         ← Python: generates AuditLog sheet Excel
    └── create_settings_sheet.py      ← Python: generates Settings sheet Excel
```

---

## 3. NAMING CONVENTIONS & CODING STANDARDS

### Google Sheets — Column Keys
- All programmatic keys: `snake_case` in English
- Example: `property_id`, `title_ar`, `city_en`, `created_at`
- Boolean columns: `is_active`, `is_published`, `is_deleted`
- IDs: `PROP_001`, `SUB_001`, `USR_001`, `LOG_001`
- Timestamps: ISO 8601 → `2026-05-14T19:44:14.884Z`

### Apps Script (.gs)
- File names: `PascalCase.gs` (e.g., `Auth.gs`, `Properties.gs`)
- Function names: `camelCase` (e.g., `getProperties`, `approveSubmission`)
- Constants: `UPPER_SNAKE_CASE` (e.g., `SHEET_ID_PROPERTIES`)
- Private helpers: prefix with underscore `_hashPassword()`

### JavaScript (Frontend)
- Files: `kebab-case.js`
- Variables/functions: `camelCase`
- Classes: `PascalCase`
- Constants: `UPPER_SNAKE_CASE`
- Event handlers: `handle` prefix → `handleSubmitClick`

### CSS
- Classes: BEM-inspired → `block__element--modifier`
- CSS vars: `--color-primary`, `--font-size-lg`, `--spacing-4`

### HTML Pages
- Page files: `kebab-case.html`
- IDs: `camelCase` (e.g., `id="submissionTable"`)
- Data attributes: `data-kebab-case` (e.g., `data-submission-id`)

---

## 4. DATABASE SCHEMA (GOOGLE SHEETS)

### EXISTING SHEETS (must not be broken)

#### Sheet 1: `elsahaba_properties_database` → tab: `Properties`
| Column | Type | Notes |
|--------|------|-------|
| property_id | String | PROP_001 format — PRIMARY KEY |
| title_ar | String | Arabic title |
| main_category | String | matches taxonomy categories.key_en |
| listing_type | String | "sale" or "rent" |
| price | Number | EGP |
| city_en | String | matches taxonomy cities.key_en |
| district_ar | String | matches taxonomy districts.label_ar |
| finishing_status_ar | String | matches taxonomy finishing.label_ar |
| property_detail_ar | String | matches taxonomy unit_types.label_ar |
| rooms | Number | integer |
| bathrooms | Number | integer |
| image_1..image_10 | String | Cloudinary URLs |
| description_ar | String | full Arabic description |

**⚠ NEW COLUMNS TO ADD** (migration-safe, appended to right):
| Column | Type | Notes |
|--------|------|-------|
| status | String | published / draft / archived |
| agent_id | String | USR_xxx — owner agent |
| source_submission_id | String | SUB_xxx — if came from submission |
| created_at | Timestamp | ISO 8601 |
| updated_at | Timestamp | ISO 8601 |
| approved_by | String | USR_xxx |
| approved_at | Timestamp | |

#### Sheet 2: `El_Sahaba___Property_Submissions` → tab: `Submissions`
Existing Arabic columns preserved exactly. New columns appended:
| Column | Type | Notes |
|--------|------|-------|
| Status | String | EXISTING — keep as-is |
| Created At | Timestamp | EXISTING — keep as-is |
| unit id | Number | EXISTING — keep as-is |
| assigned_agent_id | String | NEW — USR_xxx |
| rejection_reason | String | NEW |
| reviewed_by | String | NEW — USR_xxx |
| reviewed_at | Timestamp | NEW |
| mapped_property_id | String | NEW — PROP_xxx after approval |

#### Sheet 3: `elsahaba_taxonomy` → tabs: `categories`, `listing_types`, `unit_types`, `cities`, `districts`, `finishing`, `rooms`, `bathrooms`, `category_chips`, `_meta`
All existing — read-only from CRM (edits only via Taxonomy Management page with admin permission).

---

### NEW SHEETS TO CREATE

#### Sheet 4: `alsahaba_users` (NEW Google Sheet)
Tab: `Users`
| Column | Type | Notes |
|--------|------|-------|
| user_id | String | USR_001 format |
| full_name | String | |
| email | String | UNIQUE — used for login |
| password_hash | String | SHA-256 hashed |
| role | String | super_admin / admin / agent / viewer |
| is_active | Boolean | TRUE/FALSE |
| can_view_phones | Boolean | |
| can_approve | Boolean | |
| can_publish | Boolean | |
| can_manage_taxonomy | Boolean | |
| can_manage_users | Boolean | |
| can_delete | Boolean | |
| created_at | Timestamp | |
| last_login | Timestamp | |
| created_by | String | USR_xxx |

Tab: `Sessions`
| Column | Type | Notes |
|--------|------|-------|
| session_token | String | UUID |
| user_id | String | |
| created_at | Timestamp | |
| expires_at | Timestamp | 8 hours |
| ip_hint | String | |

#### Sheet 5: `alsahaba_audit_log` (NEW Google Sheet)
Tab: `AuditLog`
| Column | Type | Notes |
|--------|------|-------|
| log_id | String | LOG_001 format |
| timestamp | Timestamp | |
| user_id | String | who did it |
| user_name | String | snapshot |
| action | String | CREATE/UPDATE/DELETE/APPROVE/REJECT/LOGIN/PUBLISH |
| entity_type | String | property/submission/user/taxonomy/setting |
| entity_id | String | |
| field_changed | String | column name (for UPDATEs) |
| old_value | String | |
| new_value | String | |
| notes | String | |

#### Sheet 6: `alsahaba_settings` (NEW Google Sheet)
Tab: `Settings`
| Column | Type | Notes |
|--------|------|-------|
| key | String | e.g. notification_emails |
| value | String | JSON or plain value |
| label_ar | String | human label |
| updated_at | Timestamp | |
| updated_by | String | |

---

## 5. APPS SCRIPT BACKEND ARCHITECTURE

### `Config.gs` — Single source of truth for all sheet IDs
```javascript
const CONFIG = {
  SHEET_IDS: {
    PROPERTIES_DB:   'SHEET_ID_HERE',  // elsahaba_properties_database
    SUBMISSIONS:     'SHEET_ID_HERE',  // El_Sahaba___Property_Submissions
    TAXONOMY:        'SHEET_ID_HERE',  // elsahaba_taxonomy
    USERS:           'SHEET_ID_HERE',  // alsahaba_users (new)
    AUDIT_LOG:       'SHEET_ID_HERE',  // alsahaba_audit_log (new)
    SETTINGS:        'SHEET_ID_HERE',  // alsahaba_settings (new)
  },
  SHEET_TABS: {
    PROPERTIES:   'Properties',
    SUBMISSIONS:  'Submissions',
    USERS:        'Users',
    SESSIONS:     'Sessions',
    AUDIT:        'AuditLog',
    SETTINGS:     'Settings',
  },
  SESSION_TTL_HOURS: 8,
  PROPERTY_ID_PREFIX: 'PROP_',
  SUBMISSION_ID_PREFIX: 'SUB_',
  USER_ID_PREFIX: 'USR_',
  LOG_ID_PREFIX: 'LOG_',
};
```

### `Code.gs` — Web App Router
```javascript
function doGet(e) {
  // Route based on ?page= param
  // Returns HtmlService.createTemplateFromFile()
  // ALL pages require auth check (redirect to login if no session)
}

function doPost(e) {
  // Return: { error: 'AL SAHABA CRM API — Unauthorized' }
  // Direct POST calls blocked
}
```

### Apps Script Function Naming Pattern
Every public function exposed to frontend:
```
[verb][Entity](params)
Examples:
  getSubmissions(filters)
  getSubmissionById(id)
  approveSubmission(id, notes)
  rejectSubmission(id, reason)
  getProperties(filters)
  createProperty(data)
  updateProperty(id, data)
  archiveProperty(id)
  publishProperty(id)
  getTaxonomy(type)
  updateTaxonomyItem(type, key, data)
  getUsers()
  createUser(data)
  updateUser(id, data)
  deactivateUser(id)
  loginUser(email, password)
  logoutUser(token)
  validateSession(token)
  getAuditLog(filters)
  getSettings()
  updateSetting(key, value)
```

### Every Backend Function Pattern
```javascript
function someFunction(params) {
  // 1. Validate session → get current user
  const session = _requireAuth();        // throws if invalid
  // 2. Check permission
  _requirePermission(session, 'can_approve');
  // 3. Validate input
  _validateInput(params, schema);
  // 4. Execute logic
  // 5. Write audit log
  _writeAuditLog({...});
  // 6. Return { success: true, data: ... }
  //    or { success: false, error: 'message' }
}
```

---

## 6. FRONTEND ARCHITECTURE & UI SYSTEM

### Design System Tokens (`design-tokens.css`)
```css
:root {
  /* Brand Colors */
  --color-gold:        #C9A84C;
  --color-gold-light:  #E8C97A;
  --color-gold-dark:   #9A7A2E;
  
  /* Light Mode */
  --color-bg:          #F8F7F4;
  --color-surface:     #FFFFFF;
  --color-surface-2:   #F2F0EB;
  --color-border:      #E4E1D9;
  --color-text:        #1A1814;
  --color-text-muted:  #7A7468;
  
  /* Spacing Scale (4px base) */
  --space-1: 4px;  --space-2: 8px;  --space-3: 12px;
  --space-4: 16px; --space-5: 20px; --space-6: 24px;
  --space-8: 32px; --space-10: 40px; --space-12: 48px;
  
  /* Typography */
  --font-display: 'Playfair Display', serif;
  --font-body:    'Cairo', sans-serif;  /* Arabic-friendly */
  --font-mono:    'JetBrains Mono', monospace;
  
  /* Radius */
  --radius-sm: 6px;  --radius-md: 10px;
  --radius-lg: 16px; --radius-xl: 24px;
  
  /* Shadows */
  --shadow-sm: 0 1px 3px rgba(0,0,0,0.06);
  --shadow-md: 0 4px 16px rgba(0,0,0,0.08);
  --shadow-lg: 0 8px 32px rgba(0,0,0,0.12);
  
  /* Status Colors */
  --color-success:  #2D7A4A;
  --color-warning:  #B07C1A;
  --color-danger:   #B03A2E;
  --color-info:     #1A5BA0;
}

[data-theme="dark"] {
  --color-bg:         #0F0E0D;
  --color-surface:    #1A1917;
  --color-surface-2:  #242220;
  --color-border:     #2E2C28;
  --color-text:       #F0EDE6;
  --color-text-muted: #8A857C;
}
```

### Page Layout Pattern (every page)
```html
<body dir="rtl" data-theme="light">
  <div class="app-shell">
    <aside class="sidebar" id="sidebar"><!-- sidebar component --></aside>
    <div class="main-wrapper">
      <header class="topbar" id="topbar"><!-- topbar component --></header>
      <main class="page-content" id="pageContent">
        <!-- page-specific content -->
      </main>
    </div>
  </div>
</body>
```

### Sidebar Navigation Items
```
🏠 لوحة التحكم        → dashboard.html
📋 الطلبات الواردة    → submissions.html
🏘 العقارات          → properties.html
➕ إضافة عقار        → property-form.html
🏷 إدارة التصنيفات   → taxonomy.html
👥 المستخدمين        → users.html
📊 سجل الأحداث       → audit-log.html
⚙️ الإعدادات         → settings.html
```

### Component Standards
All reusable components expose a JS class:
```javascript
class Modal { open(config) {} close() {} confirm(config) {} }
class Toast { show(msg, type) {} }   // type: success|error|warning|info
class DataTable { init(config) {} render(data) {} }
class ImageGallery { init(images) {} getOrder() {} }
```

---

## 7. AUTHENTICATION & SESSION ARCHITECTURE

### Flow
```
User enters email + password
  ↓
Frontend → google.script.run.loginUser(email, password)
  ↓
Backend: hash password → compare → if match:
  generate UUID session token
  write to Sessions sheet (expires in 8h)
  return { success: true, token, user: {id, name, role, permissions} }
  ↓
Frontend: store token + user in sessionStorage
  ↓
Every subsequent API call includes token in params
  ↓
Backend _requireAuth() validates token + checks expiry
  ↓
On logout: delete session row from Sessions sheet
  ↓
doGet() checks for valid session on EVERY page load
```

### Session Storage (client-side)
```javascript
// storage.utils.js
const SESSION_KEY = 'alsahaba_session';
// stores: { token, userId, fullName, role, permissions: {...}, expiresAt }
```

### Password Hashing (Apps Script)
```javascript
// Utils.gs
function _hashPassword(password) {
  const raw = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    password + 'ALSAHABA_SALT_2026'
  );
  return raw.map(b => ('0' + (b & 0xFF).toString(16)).slice(-2)).join('');
}
```

---

## 8. PERMISSIONS ARCHITECTURE

### Roles (predefined, stored in user record)
| Role | Description |
|------|-------------|
| `super_admin` | All permissions, cannot be deactivated by others |
| `admin` | Most permissions, can manage agents |
| `agent` | Own submissions, add properties, no approve |
| `viewer` | Read-only, no phone numbers |

### Permission Flags (per user, overridable)
```
can_view_phones      → see رقم الهاتف / رقم الواتساب
can_approve          → approve/reject submissions
can_publish          → publish properties to live site
can_manage_taxonomy  → edit cities/districts/etc.
can_manage_users     → create/edit users
can_delete           → delete/archive records
```

### Backend Permission Check
```javascript
// Permissions.gs
function _requirePermission(session, permissionKey) {
  if (session.role === 'super_admin') return true;
  if (!session.permissions[permissionKey]) {
    throw new Error('ACCESS_DENIED: ' + permissionKey);
  }
}
```

### Frontend Permission Guards
```javascript
// Every sensitive UI element:
if (!currentUser.permissions.can_approve) {
  document.getElementById('approveBtn').style.display = 'none';
}
```

---

## 9. SMART ARABIC ↔ ENGLISH MAPPING SYSTEM

### Source of Truth: `elsahaba_taxonomy` sheet
All taxonomy data is loaded once per session and cached in sessionStorage.

### Taxonomy Cache Structure
```javascript
const TAXONOMY = {
  categories:    [ { key_en, label_ar, active, sort_order } ],
  listing_types: [ { key_en, label_ar, active, sort_order } ],
  unit_types:    [ { key_en, label_ar, category_key, active, sort_order } ],
  cities:        [ { key_en, label_ar, active, sort_order } ],
  districts:     [ { key_en, label_ar, city_key, active, sort_order } ],
  finishing:     [ { key_en, label_ar, active, sort_order } ],
  rooms:         [ { key_en, label_ar, value_numeric, active, sort_order } ],
  bathrooms:     [ { key_en, label_ar, value_numeric, active, sort_order } ],
};
```

### Mapping Functions (taxonomy.service.js)
```javascript
function mapArToEn(type, labelAr) { /* returns key_en */ }
function mapEnToAr(type, keyEn)   { /* returns label_ar */ }
function getDropdownOptions(type, filterFn) { /* returns [{value, label}] */ }
function getDistrictsByCity(cityKeyEn) { /* filtered districts */ }
```

### Submission → Property Mapping (Workflow.gs)
When approving a submission, the system automatically:
1. Reads Arabic values from submission (e.g. `المدينة = "الجيزة"`)
2. Looks up taxonomy to find `city_en = "Giza"`
3. Populates new property row with correct English keys
4. Generates next `PROP_XXX` ID

---

## 10. APPROVAL WORKFLOW ARCHITECTURE

```
┌──────────────────────────────────────────────────────────────┐
│                  SUBMISSION PIPELINE                         │
│                                                              │
│  [NEW]                                                       │
│    ↓  (system receives from website form)                    │
│  [قيد المراجعة] = "under_review"                             │
│    ↓  (agent/admin reviews details + images)                 │
│  [تم المراجعة] = "reviewed"                                  │
│    ↓  (admin maps Arabic → English via taxonomy)             │
│  [جاهز للنشر] = "ready_to_publish"                           │
│    ↓  (admin with can_publish approves)                      │
│  [تم العرض] = "published" ──→ Property created in DB         │
│    OR                                                        │
│  [مرفوض] = "rejected" ──→ rejection_reason stored            │
└──────────────────────────────────────────────────────────────┘
```

### Status Values (stored in Submissions sheet `Status` column)
```
new                → جديد
under_review       → قيد المراجعة
reviewed           → تم المراجعة
ready_to_publish   → جاهز للنشر
published          → تم العرض       ← matches existing value
rejected           → مرفوض
```

---

## 11. API STRUCTURE & SECURITY

### Security Rules
1. **Direct URL access** → `doGet()` returns branded HTML page (not JSON)
2. **All data flows** through `google.script.run` (not exposed HTTP)
3. **Every function** validates session token first
4. **Rate limiting**: track call frequency in PropertiesService
5. **Input sanitization**: strip HTML tags from all string inputs
6. **No raw data exposure**: phone numbers masked unless `can_view_phones`

### `doGet()` Security Gate
```javascript
function doGet(e) {
  const page = e.parameter.page || 'login';
  if (page !== 'login') {
    const token = e.parameter.token;
    const session = _validateSessionSafe(token);
    if (!session) return _redirectToLogin();
  }
  return HtmlService.createTemplateFromFile('pages/' + page)
    .evaluate()
    .setTitle('AL SAHABA CRM')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DENY);
}
```

### Response Envelope (all backend functions)
```javascript
// SUCCESS
{ success: true, data: {...}, message: 'تم بنجاح' }

// ERROR
{ success: false, error: 'ERROR_CODE', message: 'رسالة الخطأ بالعربي' }
```

---

## 12. SHARED CONSTANTS, SERVICES & UTILITIES

### Frontend: `api.service.js` — wraps google.script.run
```javascript
function callApi(functionName, params = {}) {
  return new Promise((resolve, reject) => {
    google.script.run
      .withSuccessHandler(res => {
        if (res && res.success) resolve(res.data);
        else reject(res?.message || 'خطأ غير معروف');
      })
      .withFailureHandler(err => reject(err.message))
      [functionName](params);
  });
}
```

### Frontend: `format.utils.js`
```javascript
formatPrice(amount)       // → "3,000,000 ج.م"
formatDate(isoString)     // → "14 مايو 2026"
formatDateTime(isoString) // → "14 مايو 2026، 7:44 م"
maskPhone(phone)          // → "0122****4595" (if no permission)
truncate(str, len)        // → "شقة في الهرم..."
```

---

## 13. AUDIT LOG STRATEGY

Every write operation calls `_writeAuditLog()` in `AuditLog.gs`:
```javascript
function _writeAuditLog({ action, entityType, entityId, fieldChanged, oldValue, newValue, notes }) {
  // Get session from PropertiesService
  // Append row to AuditLog sheet
  // LOG_ID auto-incremented
}
```

Actions tracked: `LOGIN`, `LOGOUT`, `CREATE`, `UPDATE`, `DELETE`, `APPROVE`, `REJECT`, `PUBLISH`, `ARCHIVE`, `TAXONOMY_EDIT`, `USER_CREATED`, `PERMISSION_CHANGED`

---

## 14. NOTIFICATION SYSTEM

### Config: stored in `alsahaba_settings` sheet
```
Key: notification_emails
Value: ["admin@alsahaba.com", "manager@alsahaba.com"]
```

### Triggers (Notifications.gs)
```javascript
function _notifyNewSubmission(submission)    // → email to all notification addresses
function _notifyApproved(property)
function _notifyRejected(submission, reason)
function _notifySystemAlert(subject, body)
```

Uses `GmailApp.sendEmail()` — requires Gmail scope.

---

## 15. RESPONSIVE DESIGN RULES

| Breakpoint | Min Width | Behavior |
|-----------|-----------|----------|
| Mobile    | < 768px   | Sidebar collapses to bottom nav or hamburger |
| Tablet    | 768-1024px | Sidebar collapses to icon-only mode |
| Desktop   | > 1024px  | Full sidebar visible |

- All layouts use CSS Grid + Flexbox
- Tables scroll horizontally on mobile
- Modals full-screen on mobile
- Touch targets min 44px
- Font sizes never below 14px

---

## 16. ERROR HANDLING & LOGGING STRATEGY

### Frontend
- All API calls wrapped in try/catch
- `Toast.show(message, 'error')` for user-facing errors
- `console.error()` for dev debugging
- Network errors → "تعذر الاتصال بالخادم، حاول مجدداً"

### Backend
- All public functions wrapped in try/catch
- Returns `{ success: false, error: 'CODE', message: 'Arabic' }`
- Internal errors logged to `Logger.log()` (Apps Script native)
- Critical errors trigger admin email notification

---

## 17. FUTURE SCALABILITY PLAN

- **Commission tracking**: `agent_id` already on property → add `Commissions` sheet later
- **WhatsApp integration**: phone numbers stored → add WhatsApp API webhook
- **Analytics**: AuditLog is queryable → build reports page
- **Multi-language UI**: all UI strings can be extracted to `i18n.js`
- **Image management**: Cloudinary URLs stored → add delete/reorder API
- **Public API**: when needed, add a separate `PublicApi.gs` with CORS headers
- **Additional taxonomy types**: taxonomy sheet is extensible by design

---

## 18. DEPLOYMENT STRATEGY

### Apps Script Project Setup
1. Create new Apps Script project linked to Google Drive
2. Add all `.gs` files in the `backend/` folder
3. Add all `.html` files (pages + components) to Apps Script project
4. Set Web App: Execute as **Me**, Access: **Anyone within organization** (or Anyone)
5. Deploy → copy Web App URL → this is the CRM URL

### Sheet Setup Order
1. Create `alsahaba_users` sheet → run `create_users_sheet.py`
2. Create `alsahaba_audit_log` sheet → run `create_audit_sheet.py`
3. Create `alsahaba_settings` sheet → run `create_settings_sheet.py`
4. Copy all 6 Sheet IDs into `Config.gs`
5. Add initial super_admin user directly in Users sheet
6. Deploy Web App and test login

### Existing Sheets — Zero Breaking Changes
- `elsahaba_properties_database`: only append new columns to the right
- `El_Sahaba___Property_Submissions`: only append new columns to the right
- `elsahaba_taxonomy`: read-only from code (edits via CRM Taxonomy page only)

---

## 19. PHASE-BY-PHASE DEVELOPMENT PLAN

```
PHASE 1: Foundation & Setup
  ├── Config.gs with all sheet IDs
  ├── Utils.gs (ID generation, date helpers, hashing)
  ├── Python scripts: generate 3 new Excel sheets
  ├── design-tokens.css, base.css, layout.css
  └── App shell HTML (sidebar + topbar structure)

PHASE 2: Authentication System
  ├── Auth.gs (login, logout, session, validate)
  ├── login.html page (full UI)
  ├── auth.service.js + storage.utils.js
  └── Route protection in Code.gs doGet()

PHASE 3: Taxonomy Service
  ├── Taxonomy.gs (read all taxonomy types)
  ├── taxonomy.service.js (cache + mapping functions)
  └── Taxonomy Management page (with permissions)

PHASE 4: Submissions Pipeline
  ├── Submissions.gs (list, get, update status)
  ├── Workflow.gs (approve, reject, map to property)
  ├── submissions.html (list with filters)
  └── submission-detail.html (review + approve/reject)

PHASE 5: Properties Management
  ├── Properties.gs (CRUD, publish, archive)
  ├── properties.html (list with search/filter)
  └── property-form.html (add/edit form)

PHASE 6: User Management
  ├── Users.gs (CRUD, permissions)
  ├── Permissions.gs (central permission checks)
  └── users.html (user management page)

PHASE 7: Notifications & Settings
  ├── Notifications.gs (email system)
  ├── Settings.gs (read/write settings)
  └── settings.html (notification emails, config)

PHASE 8: Audit Log & Dashboard
  ├── AuditLog.gs (read audit log)
  ├── audit-log.html (filterable log viewer)
  └── dashboard.html (KPI cards, recent activity)

PHASE 9: Polish & Security Hardening
  ├── Dark mode, animations, responsive
  ├── Full input validation (client + server)
  ├── Security audit of all API functions
  └── Performance: taxonomy caching, pagination
```

---

## QUESTIONS BEFORE PROCEEDING

Before starting Phase 1, I need answers to the following:

**Q1 — Sheet IDs:**  
Do you have the Google Sheet IDs (the long string in the URL) for all 3 existing sheets?  
Or should I include placeholder comments in Config.gs where you fill them in?

**Q2 — First Admin User:**  
What email and password should the first super_admin account use?  
(I'll generate the hash for you, or provide instructions to set it up.)

**Q3 — Notification Email:**  
What email address(es) should receive notifications for new submissions and approvals?

**Q4 — Property ID Continuity:**  
The existing database has `PROP_001`. Is that the only property so far?  
Should the next created property be `PROP_002`?

**Q5 — Submissions Status:**  
The existing submission has `Status = "تم العرض"`. Should the CRM map `"تم العرض"` to `published`?  
Or do you want to keep the Arabic status values as-is in the sheet?

**Q6 — Hosting:**  
Will this CRM be used by employees inside Google Workspace (same org domain)?  
Or will it be accessed by people outside Google Workspace too?

---

*Once you answer these questions, I'll begin Phase 1: Foundation & Setup.*
