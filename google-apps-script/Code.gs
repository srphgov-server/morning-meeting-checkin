/**
 * Morning Meeting Check-In System - Google Apps Script Backend
 * -------------------------------------------------------------
 * Deploy this script inside a Google Sheet (Extensions -> Apps Script)
 * as a Web App (Execute as: Me, Who has access: Anyone).
 *
 * 1. Run `setupSheets()` once from the Apps Script editor to initialize tabs & headers.
 * 2. Deploy -> New deployment -> Web app -> Copy the Web App URL.
 * 3. Paste the Web App URL into the Check-In System's Admin Settings.
 */

const SHEET_NAMES = {
  EMPLOYEES: 'Employees',
  ATTENDANCE: 'Attendance',
  SETTINGS: 'Settings'
};

const DEFAULT_SETTINGS = {
  officeName: 'Head Office - Phnom Penh',
  officeNameKm: 'ការិយាល័យកណ្តាល - ភ្នំពេញ',
  officeLat: '11.5564',
  officeLng: '104.9282',
  allowedRadiusMeters: '150',
  meetingStartTime: '08:00',
  lateGraceMinutes: '10',
  meetingTitle: 'Morning Standup Meeting',
  meetingTitleKm: 'កិច្ចប្រជុំពេលព្រឹកប្រចាំថ្ងៃ',
  allowOutsideZone: 'false',
  requirePin: 'true',
  adminPin: '1234'
};

const DEFAULT_EMPLOYEES = [
  ['EMP-001', 'Sokha Chan', 'សុខា ចាន់', 'Engineering', 'Tech Lead', '1111', 'active'],
  ['EMP-002', 'Dara Pich', 'តារា ពេជ្រ', 'Operations', 'Operations Manager', '2222', 'active'],
  ['EMP-003', 'Bopha Keo', 'បុប្ផា កែវ', 'HR & Admin', 'HR Specialist', '3333', 'active'],
  ['EMP-004', 'Vanna Lim', 'វណ្ណា លឹម', 'Sales & Marketing', 'Account Executive', '4444', 'active'],
  ['EMP-005', 'Rithy Meas', 'រិទ្ធី មាស', 'Finance', 'Accountant', '5555', 'active']
];

/**
 * Run this once manually in Apps Script to create and format the sheets.
 */
function setupSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // 1. Employees Sheet
  let empSheet = ss.getSheetByName(SHEET_NAMES.EMPLOYEES);
  if (!empSheet) {
    empSheet = ss.insertSheet(SHEET_NAMES.EMPLOYEES);
  }
  if (empSheet.getLastRow() === 0) {
    const empHeaders = ['id', 'name', 'nameKm', 'department', 'position', 'pin', 'status'];
    empSheet.appendRow(empHeaders);
    formatHeaderRow(empSheet, empHeaders.length);
    DEFAULT_EMPLOYEES.forEach(row => empSheet.appendRow(row));
  }

  // 2. Attendance Sheet
  let attSheet = ss.getSheetByName(SHEET_NAMES.ATTENDANCE);
  if (!attSheet) {
    attSheet = ss.insertSheet(SHEET_NAMES.ATTENDANCE);
  }
  if (attSheet.getLastRow() === 0) {
    const attHeaders = [
      'recordId', 'date', 'timestamp', 'employeeId', 'employeeName',
      'employeeNameKm', 'department', 'meetingTitle', 'status',
      'lat', 'lng', 'distanceMeters', 'locationStatus', 'notes'
    ];
    attSheet.appendRow(attHeaders);
    formatHeaderRow(attSheet, attHeaders.length);
  }

  // 3. Settings Sheet
  let setSheet = ss.getSheetByName(SHEET_NAMES.SETTINGS);
  if (!setSheet) {
    setSheet = ss.insertSheet(SHEET_NAMES.SETTINGS);
  }
  if (setSheet.getLastRow() === 0) {
    const setHeaders = ['key', 'value'];
    setSheet.appendRow(setHeaders);
    formatHeaderRow(setSheet, setHeaders.length);
    Object.keys(DEFAULT_SETTINGS).forEach(key => {
      setSheet.appendRow([key, DEFAULT_SETTINGS[key]]);
    });
  }

  return { ok: true, message: 'Sheets initialized successfully.' };
}

function formatHeaderRow(sheet, colCount) {
  const range = sheet.getRange(1, 1, 1, colCount);
  range.setFontWeight('bold')
       .setBackground('#0f4c81')
       .setFontColor('#ffffff');
  sheet.setFrozenRows(1);
}

/**
 * Handle GET requests:
 * ?action=ping
 * ?action=bootstrap (returns employees, settings, and attendance)
 * ?action=getAttendance&date=YYYY-MM-DD
 */
function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) ? e.parameter.action : 'bootstrap';

    if (action === 'ping') {
      return jsonResponse({ ok: true, message: 'Connected to Google Sheets Check-In API', timestamp: new Date().toISOString() });
    }

    if (action === 'bootstrap') {
      ensureInitialized();
      return jsonResponse({
        ok: true,
        employees: readSheetAsObjects(SHEET_NAMES.EMPLOYEES),
        attendance: readSheetAsObjects(SHEET_NAMES.ATTENDANCE),
        settings: readSettingsObject()
      });
    }

    if (action === 'getAttendance') {
      ensureInitialized();
      const dateFilter = e.parameter.date || '';
      let rows = readSheetAsObjects(SHEET_NAMES.ATTENDANCE);
      if (dateFilter) {
        rows = rows.filter(r => String(r.date) === dateFilter);
      }
      return jsonResponse({ ok: true, attendance: rows });
    }

    return jsonResponse({ ok: false, error: 'Unknown action: ' + action });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

/**
 * Handle POST requests with JSON body (sent as text/plain to avoid CORS preflight):
 * { action: 'checkIn', payload: { ... } }
 * { action: 'saveEmployee', payload: { ... } }
 * { action: 'deleteEmployee', payload: { id: '...' } }
 * { action: 'saveSettings', payload: { ... } }
 * { action: 'syncAll', payload: { employees: [], attendance: [], settings: {} } }
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    ensureInitialized();
    const raw = e.postData ? e.postData.contents : '{}';
    const body = JSON.parse(raw);
    const action = body.action;
    const payload = body.payload || {};

    if (action === 'checkIn') {
      return jsonResponse(handleCheckIn(payload));
    }
    if (action === 'saveEmployee') {
      return jsonResponse(handleSaveEmployee(payload));
    }
    if (action === 'deleteEmployee') {
      return jsonResponse(handleDeleteEmployee(payload.id));
    }
    if (action === 'saveSettings') {
      return jsonResponse(handleSaveSettings(payload));
    }
    if (action === 'syncAll') {
      return jsonResponse(handleSyncAll(payload));
    }

    return jsonResponse({ ok: false, error: 'Unknown POST action: ' + action });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  } finally {
    lock.releaseLock();
  }
}

function ensureInitialized() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss.getSheetByName(SHEET_NAMES.EMPLOYEES) ||
      !ss.getSheetByName(SHEET_NAMES.ATTENDANCE) ||
      !ss.getSheetByName(SHEET_NAMES.SETTINGS)) {
    setupSheets();
  }
}

function handleCheckIn(record) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.ATTENDANCE);
  const existing = readSheetAsObjects(SHEET_NAMES.ATTENDANCE);
  const duplicate = existing.find(
    r => String(r.date) === String(record.date) && String(r.employeeId) === String(record.employeeId)
  );
  if (duplicate) {
    return { ok: false, code: 'ALREADY_CHECKED_IN', error: 'Employee already checked in today.', record: duplicate };
  }

  sheet.appendRow([
    record.recordId || ('ATT-' + Date.now()),
    record.date || '',
    record.timestamp || new Date().toISOString(),
    record.employeeId || '',
    record.employeeName || '',
    record.employeeNameKm || '',
    record.department || '',
    record.meetingTitle || '',
    record.status || 'On Time',
    record.lat !== undefined ? record.lat : '',
    record.lng !== undefined ? record.lng : '',
    record.distanceMeters !== undefined ? record.distanceMeters : '',
    record.locationStatus || 'Inside Zone',
    record.notes || ''
  ]);

  return { ok: true, record: record };
}

function handleSaveEmployee(emp) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.EMPLOYEES);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const rowValues = [
    emp.id,
    emp.name || '',
    emp.nameKm || '',
    emp.department || '',
    emp.position || '',
    emp.pin || '0000',
    emp.status || 'active'
  ];

  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(emp.id)) {
      sheet.getRange(i + 1, 1, 1, headers.length).setValues([rowValues]);
      return { ok: true, updated: true, employee: emp };
    }
  }

  sheet.appendRow(rowValues);
  return { ok: true, created: true, employee: emp };
}

function handleDeleteEmployee(empId) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.EMPLOYEES);
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(empId)) {
      sheet.deleteRow(i + 1);
      return { ok: true, deletedId: empId };
    }
  }
  return { ok: false, error: 'Employee not found: ' + empId };
}

function handleSaveSettings(newSettings) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.SETTINGS);
  const data = sheet.getDataRange().getValues();
  const keyRowMap = {};
  for (let i = 1; i < data.length; i++) {
    keyRowMap[String(data[i][0])] = i + 1;
  }

  Object.keys(newSettings).forEach(key => {
    const val = String(newSettings[key]);
    if (keyRowMap[key]) {
      sheet.getRange(keyRowMap[key], 2).setValue(val);
    } else {
      sheet.appendRow([key, val]);
    }
  });

  return { ok: true, settings: readSettingsObject() };
}

function handleSyncAll(payload) {
  if (payload.settings) {
    handleSaveSettings(payload.settings);
  }
  if (Array.isArray(payload.employees)) {
    payload.employees.forEach(emp => handleSaveEmployee(emp));
  }
  if (Array.isArray(payload.attendance)) {
    const existing = readSheetAsObjects(SHEET_NAMES.ATTENDANCE);
    const existingIds = new Set(existing.map(r => String(r.recordId)));
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.ATTENDANCE);
    payload.attendance.forEach(record => {
      if (!existingIds.has(String(record.recordId))) {
        sheet.appendRow([
          record.recordId || ('ATT-' + Date.now()),
          record.date || '',
          record.timestamp || '',
          record.employeeId || '',
          record.employeeName || '',
          record.employeeNameKm || '',
          record.department || '',
          record.meetingTitle || '',
          record.status || 'On Time',
          record.lat !== undefined ? record.lat : '',
          record.lng !== undefined ? record.lng : '',
          record.distanceMeters !== undefined ? record.distanceMeters : '',
          record.locationStatus || 'Inside Zone',
          record.notes || ''
        ]);
      }
    });
  }
  return {
    ok: true,
    employees: readSheetAsObjects(SHEET_NAMES.EMPLOYEES),
    attendance: readSheetAsObjects(SHEET_NAMES.ATTENDANCE),
    settings: readSettingsObject()
  };
}

function readSheetAsObjects(sheetName) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  if (!sheet || sheet.getLastRow() < 2) return [];
  const data = sheet.getDataRange().getValues();
  const headers = data[0].map(h => String(h).trim());
  const rows = [];
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    if (row.every(cell => cell === '' || cell === null)) continue;
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = row[idx];
    });
    rows.push(obj);
  }
  return rows;
}

function readSettingsObject() {
  const rows = readSheetAsObjects(SHEET_NAMES.SETTINGS);
  const result = Object.assign({}, DEFAULT_SETTINGS);
  rows.forEach(r => {
    if (r.key) result[String(r.key)] = String(r.value);
  });
  return result;
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
