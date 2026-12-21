import { getTodayDateStr } from '../utils/format.js';

const STORAGE_KEYS = {
  SHEETS_URL: 'checkin_sheets_url',
  EMPLOYEES: 'checkin_employees',
  ATTENDANCE: 'checkin_attendance',
  SETTINGS: 'checkin_settings'
};

export const DEFAULT_SETTINGS = {
  officeName: 'Head Office - Phnom Penh',
  officeNameKm: 'ការិយាល័យកណ្តាល - ភ្នំពេញ',
  meetingTitle: 'Morning Standup Meeting',
  meetingTitleKm: 'កិច្ចប្រជុំពេលព្រឹកប្រចាំថ្ងៃ',
  officeLat: 11.5564,
  officeLng: 104.9282,
  allowedRadiusMeters: 150,
  meetingStartTime: '08:00',
  lateGraceMinutes: 10,
  allowOutsideZone: false,
  requirePin: true,
  adminPin: '1234'
};

const SEED_EMPLOYEES = [
  { id: 'EMP-001', name: 'Sokha Chan', nameKm: 'សុខា ចាន់', department: 'Engineering', position: 'Tech Lead', pin: '1111', status: 'active' },
  { id: 'EMP-002', name: 'Dara Pich', nameKm: 'តារា ពេជ្រ', department: 'Operations', position: 'Operations Manager', pin: '2222', status: 'active' },
  { id: 'EMP-003', name: 'Bopha Keo', nameKm: 'បុប្ផា កែវ', department: 'HR & Admin', position: 'HR Specialist', pin: '3333', status: 'active' },
  { id: 'EMP-004', name: 'Vanna Lim', nameKm: 'វណ្ណា លឹម', department: 'Sales & Marketing', position: 'Account Executive', pin: '4444', status: 'active' },
  { id: 'EMP-005', name: 'Rithy Meas', nameKm: 'រិទ្ធី មាស', department: 'Finance', position: 'Accountant', pin: '5555', status: 'active' }
];

function createSeedAttendance() {
  const today = getTodayDateStr();
  const baseDate = new Date();
  baseDate.setHours(7, 52, 0, 0);
  const t1 = new Date(baseDate).toISOString();
  baseDate.setHours(8, 16, 0, 0);
  const t2 = new Date(baseDate).toISOString();

  return [
    {
      recordId: 'ATT-SEED-1',
      date: today,
      timestamp: t1,
      employeeId: 'EMP-001',
      employeeName: 'Sokha Chan',
      employeeNameKm: 'សុខា ចាន់',
      department: 'Engineering',
      meetingTitle: 'Morning Standup Meeting',
      status: 'On Time',
      lat: 11.5565,
      lng: 104.9283,
      distanceMeters: 15,
      locationStatus: 'Inside Zone',
      notes: ''
    },
    {
      recordId: 'ATT-SEED-2',
      date: today,
      timestamp: t2,
      employeeId: 'EMP-002',
      employeeName: 'Dara Pich',
      employeeNameKm: 'តារា ពេជ្រ',
      department: 'Operations',
      meetingTitle: 'Morning Standup Meeting',
      status: 'Late',
      lat: 11.5568,
      lng: 104.9285,
      distanceMeters: 55,
      locationStatus: 'Inside Zone',
      notes: 'Morning traffic on Monivong Blvd'
    }
  ];
}

function normalizeSettings(raw = {}) {
  return {
    officeName: String(raw.officeName ?? DEFAULT_SETTINGS.officeName),
    officeNameKm: String(raw.officeNameKm ?? DEFAULT_SETTINGS.officeNameKm),
    meetingTitle: String(raw.meetingTitle ?? DEFAULT_SETTINGS.meetingTitle),
    meetingTitleKm: String(raw.meetingTitleKm ?? DEFAULT_SETTINGS.meetingTitleKm),
    officeLat: Number(raw.officeLat ?? DEFAULT_SETTINGS.officeLat),
    officeLng: Number(raw.officeLng ?? DEFAULT_SETTINGS.officeLng),
    allowedRadiusMeters: Number(raw.allowedRadiusMeters ?? DEFAULT_SETTINGS.allowedRadiusMeters),
    meetingStartTime: String(raw.meetingStartTime ?? DEFAULT_SETTINGS.meetingStartTime),
    lateGraceMinutes: Number(raw.lateGraceMinutes ?? DEFAULT_SETTINGS.lateGraceMinutes),
    allowOutsideZone: String(raw.allowOutsideZone) === 'true' || raw.allowOutsideZone === true,
    requirePin: raw.requirePin === undefined ? DEFAULT_SETTINGS.requirePin : (String(raw.requirePin) === 'true' || raw.requirePin === true),
    adminPin: String(raw.adminPin ?? DEFAULT_SETTINGS.adminPin)
  };
}

export function getSheetsUrl() {
  return (localStorage.getItem(STORAGE_KEYS.SHEETS_URL) || '').trim();
}

export function setSheetsUrl(url) {
  const clean = (url || '').trim();
  if (clean) {
    localStorage.setItem(STORAGE_KEYS.SHEETS_URL, clean);
  } else {
    localStorage.removeItem(STORAGE_KEYS.SHEETS_URL);
  }
}

function loadLocalData() {
  let employees = JSON.parse(localStorage.getItem(STORAGE_KEYS.EMPLOYEES) || 'null');
  if (!Array.isArray(employees)) {
    employees = SEED_EMPLOYEES;
    localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(employees));
  }

  let attendance = JSON.parse(localStorage.getItem(STORAGE_KEYS.ATTENDANCE) || 'null');
  if (!Array.isArray(attendance)) {
    attendance = createSeedAttendance();
    localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(attendance));
  }

  let settingsRaw = JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS) || 'null');
  const settings = normalizeSettings(settingsRaw || {});
  if (!settingsRaw) {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }

  return { employees, attendance, settings };
}

function saveLocalEmployees(employees) {
  localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(employees));
}

function saveLocalAttendance(attendance) {
  localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(attendance));
}

function saveLocalSettings(settings) {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(normalizeSettings(settings)));
}

async function gasGet(url, params = {}) {
  const query = new URLSearchParams(params).toString();
  const fullUrl = `${url}${url.includes('?') ? '&' : '?'}${query}`;
  const res = await fetch(fullUrl, { method: 'GET', redirect: 'follow' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function gasPost(url, action, payload) {
  // Sending as text/plain avoids CORS preflight issues with Google Apps Script Web Apps
  const res = await fetch(url, {
    method: 'POST',
    redirect: 'follow',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action, payload })
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export const DataService = {
  isSheetsConnected() {
    return Boolean(getSheetsUrl());
  },

  async bootstrap() {
    const local = loadLocalData();
    const url = getSheetsUrl();
    if (!url) {
      return { ...local, source: 'local' };
    }
    try {
      const data = await gasGet(url, { action: 'bootstrap' });
      if (data && data.ok) {
        const employees = Array.isArray(data.employees) ? data.employees : local.employees;
        const attendance = Array.isArray(data.attendance) ? data.attendance : local.attendance;
        const settings = normalizeSettings(data.settings || local.settings);
        saveLocalEmployees(employees);
        saveLocalAttendance(attendance);
        saveLocalSettings(settings);
        return { employees, attendance, settings, source: 'sheets' };
      }
      throw new Error(data?.error || 'Invalid response');
    } catch (err) {
      console.warn('Google Sheets bootstrap failed, falling back to local cache:', err);
      return { ...local, source: 'local-fallback', syncError: err.message };
    }
  },

  async pingSheets(testUrl) {
    const url = (testUrl || getSheetsUrl()).trim();
    if (!url) throw new Error('Empty URL');
    const data = await gasGet(url, { action: 'ping' });
    if (!data || !data.ok) {
      throw new Error(data?.error || 'Ping failed');
    }
    return data;
  },

  async pullFromSheets() {
    const url = getSheetsUrl();
    if (!url) throw new Error('No Google Sheets URL configured');
    const data = await gasGet(url, { action: 'bootstrap' });
    if (!data || !data.ok) throw new Error(data?.error || 'Pull failed');
    const employees = Array.isArray(data.employees) ? data.employees : [];
    const attendance = Array.isArray(data.attendance) ? data.attendance : [];
    const settings = normalizeSettings(data.settings || {});
    saveLocalEmployees(employees);
    saveLocalAttendance(attendance);
    saveLocalSettings(settings);
    return { employees, attendance, settings };
  },

  async pushAllToSheets() {
    const url = getSheetsUrl();
    if (!url) throw new Error('No Google Sheets URL configured');
    const local = loadLocalData();
    const data = await gasPost(url, 'syncAll', local);
    if (!data || !data.ok) throw new Error(data?.error || 'Push failed');
    return data;
  },

  async checkIn(record) {
    const local = loadLocalData();
    const duplicate = local.attendance.find(
      r => String(r.date) === String(record.date) && String(r.employeeId) === String(record.employeeId)
    );
    if (duplicate) {
      return { ok: false, code: 'ALREADY_CHECKED_IN' };
    }

    const url = getSheetsUrl();
    if (url) {
      const res = await gasPost(url, 'checkIn', record);
      if (!res.ok) return res;
    }

    local.attendance.unshift(record);
    saveLocalAttendance(local.attendance);
    return { ok: true, record };
  },

  async saveEmployee(emp) {
    const local = loadLocalData();
    const url = getSheetsUrl();
    if (url) {
      const res = await gasPost(url, 'saveEmployee', emp);
      if (!res.ok) throw new Error(res.error || 'Failed to save employee to Sheets');
    }
    const idx = local.employees.findIndex(e => String(e.id) === String(emp.id));
    if (idx >= 0) {
      local.employees[idx] = emp;
    } else {
      local.employees.push(emp);
    }
    saveLocalEmployees(local.employees);
    return local.employees;
  },

  async deleteEmployee(empId) {
    const local = loadLocalData();
    const url = getSheetsUrl();
    if (url) {
      const res = await gasPost(url, 'deleteEmployee', { id: empId });
      if (!res.ok) throw new Error(res.error || 'Failed to delete employee in Sheets');
    }
    const filtered = local.employees.filter(e => String(e.id) !== String(empId));
    saveLocalEmployees(filtered);
    return filtered;
  },

  async saveSettings(newSettings) {
    const normalized = normalizeSettings(newSettings);
    const url = getSheetsUrl();
    if (url) {
      const res = await gasPost(url, 'saveSettings', normalized);
      if (!res.ok) throw new Error(res.error || 'Failed to save settings to Sheets');
    }
    saveLocalSettings(normalized);
    return normalized;
  }
};
