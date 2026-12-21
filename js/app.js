import { getLang, setLang, t, applyStaticTranslations } from './i18n/translations.js';
import { calculateDistanceMeters, getCurrentPosition } from './utils/geo.js';
import {
  getTodayDateStr,
  formatTimeDisplay,
  formatShortTime,
  formatDateDisplay,
  evaluateAttendanceStatus,
  escapeHtml,
  exportRowsToCsv
} from './utils/format.js';
import { DataService, DEFAULT_SETTINGS, getSheetsUrl, setSheetsUrl } from './services/sheetsApi.js';
import { MapWidget } from './components/mapWidget.js';

const state = {
  lang: getLang(),
  currentView: 'checkin',
  employees: [],
  attendance: [],
  settings: { ...DEFAULT_SETTINGS },
  selectedEmployeeId: null,
  gps: {
    status: 'locating', // locating | ready | error
    lat: null,
    lng: null,
    accuracy: null,
    distanceMeters: null,
    isInside: false,
    errorMsg: ''
  },
  adminUnlocked: false,
  editingEmpId: null,
  dataSource: 'local'
};

let checkInMap = null;
let adminMap = null;
let receiptModal = null;
let employeeModal = null;

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', async () => {
  setLang(state.lang);
  updateLanguageButtons();
  applyStaticTranslations();

  receiptModal = new bootstrap.Modal(document.getElementById('receiptModal'));
  employeeModal = new bootstrap.Modal(document.getElementById('employeeModal'));

  checkInMap = new MapWidget('checkInMap');
  adminMap = new MapWidget('adminMap', {
    interactivePicker: true,
    onPick: (lat, lng) => {
      document.getElementById('setLat').value = lat;
      document.getElementById('setLng').value = lng;
      const radius = Number(document.getElementById('setRadius').value) || 150;
      adminMap.updateGeofence(lat, lng, radius, document.getElementById('setOfficeName').value || 'Office');
    }
  });

  bindEvents();
  startLiveClock();
  await loadAppData();
  refreshGpsLocation();
});

async function loadAppData() {
  setDbBadge('syncing');
  const data = await DataService.bootstrap();
  state.employees = data.employees || [];
  state.attendance = data.attendance || [];
  state.settings = data.settings || { ...DEFAULT_SETTINGS };
  state.dataSource = data.source || 'local';

  setDbBadge(state.dataSource === 'sheets' ? 'sheets' : 'local');
  if (data.syncError) {
    showGlobalAlert('warning', `${t('sheetsSyncError')} ${data.syncError}`);
  }

  renderAll();
}

function setDbBadge(mode) {
  const badge = document.getElementById('dbStatusBadge');
  const text = document.getElementById('dbStatusText');
  badge.classList.remove('badge-soft-secondary', 'badge-soft-success', 'badge-soft-info');
  if (mode === 'sheets') {
    badge.classList.add('badge-soft-success');
    text.textContent = t('dbSheetsMode');
  } else if (mode === 'syncing') {
    badge.classList.add('badge-soft-info');
    text.textContent = t('dbSyncing');
  } else {
    badge.classList.add('badge-soft-secondary');
    text.textContent = t('dbLocalMode');
  }
}

function showGlobalAlert(type, message) {
  const area = document.getElementById('globalAlertArea');
  area.innerHTML = `
    <div class="alert alert-${type} alert-dismissible fade show py-2 small" role="alert">
      ${escapeHtml(message)}
      <button type="button" class="btn-close btn-sm" data-bs-dismiss="alert"></button>
    </div>
  `;
}

// ==================== EVENTS ====================
function bindEvents() {
  // Language switcher
  document.getElementById('btnLangEn').addEventListener('click', () => switchLanguage('en'));
  document.getElementById('btnLangKm').addEventListener('click', () => switchLanguage('km'));

  // Navigation tabs
  document.querySelectorAll('#mainTabs .nav-link').forEach(btn => {
    btn.addEventListener('click', () => {
      switchView(btn.getAttribute('data-view'));
      const navCollapse = document.getElementById('mainNavCollapse');
      if (navCollapse.classList.contains('show')) {
        bootstrap.Collapse.getOrCreateInstance(navCollapse).hide();
      }
    });
  });

  // Check-in search & submit
  document.getElementById('empSearchInput').addEventListener('input', renderEmployeeSearchList);
  document.getElementById('btnRefreshGps').addEventListener('click', refreshGpsLocation);
  document.getElementById('btnSubmitCheckIn').addEventListener('click', handleCheckInSubmit);

  // Today's board filters & export
  document.getElementById('todaySearchInput').addEventListener('input', renderTodayView);
  document.getElementById('todayDeptFilter').addEventListener('change', renderTodayView);
  document.getElementById('todayStatusFilter').addEventListener('change', renderTodayView);
  document.getElementById('btnRefreshToday').addEventListener('click', loadAppData);
  document.getElementById('btnExportTodayCsv').addEventListener('click', exportTodayCsv);

  // History filters & export
  document.getElementById('btnApplyHistFilter').addEventListener('click', renderHistoryView);
  document.getElementById('btnResetHistFilter').addEventListener('click', () => {
    document.getElementById('histFromDate').value = '';
    document.getElementById('histToDate').value = '';
    document.getElementById('histDeptFilter').value = '';
    renderHistoryView();
  });
  document.getElementById('btnExportHistoryCsv').addEventListener('click', exportHistoryCsv);

  // Admin unlock/lock
  document.getElementById('btnUnlockAdmin').addEventListener('click', handleAdminUnlock);
  document.getElementById('adminUnlockPinInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') handleAdminUnlock();
  });
  document.getElementById('btnLockAdmin').addEventListener('click', () => {
    state.adminUnlocked = false;
    renderAdminView();
  });

  // Admin settings & map
  document.getElementById('btnUseMyLocation').addEventListener('click', handleUseMyLocationForOffice);
  document.getElementById('setRadius').addEventListener('input', () => {
    const lat = Number(document.getElementById('setLat').value);
    const lng = Number(document.getElementById('setLng').value);
    const radius = Number(document.getElementById('setRadius').value) || 150;
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      adminMap.updateGeofence(lat, lng, radius, document.getElementById('setOfficeName').value || 'Office');
    }
  });
  document.getElementById('settingsForm').addEventListener('submit', handleSaveSettings);

  // Employee CRUD
  document.getElementById('btnOpenAddEmp').addEventListener('click', () => openEmployeeModal(null));
  document.getElementById('employeeForm').addEventListener('submit', handleSaveEmployee);

  // Google Sheets actions
  document.getElementById('btnTestSheets').addEventListener('click', handleTestSheets);
  document.getElementById('btnPullSheets').addEventListener('click', handlePullSheets);
  document.getElementById('btnPushSheets').addEventListener('click', handlePushSheets);
}

function switchLanguage(lang) {
  state.lang = setLang(lang);
  updateLanguageButtons();
  applyStaticTranslations();
  setDbBadge(state.dataSource === 'sheets' ? 'sheets' : 'local');
  renderAll();
}

function updateLanguageButtons() {
  document.getElementById('btnLangEn').classList.toggle('active', state.lang === 'en');
  document.getElementById('btnLangKm').classList.toggle('active', state.lang === 'km');
}

function switchView(viewName) {
  state.currentView = viewName;
  document.querySelectorAll('#mainTabs .nav-link').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-view') === viewName);
  });
  document.querySelectorAll('.app-view').forEach(sec => {
    sec.classList.toggle('d-none', sec.id !== `view-${viewName}`);
  });

  if (viewName === 'checkin') {
    checkInMap.invalidateSize();
  } else if (viewName === 'today') {
    renderTodayView();
  } else if (viewName === 'history') {
    renderHistoryView();
  } else if (viewName === 'admin') {
    renderAdminView();
    if (state.adminUnlocked) {
      adminMap.invalidateSize();
    }
  }
}

function renderAll() {
  renderBanner();
  renderEmployeeSearchList();
  renderSelectedEmployee();
  renderPinRequirement();
  renderGeoStatus();
  renderTodayView();
  renderHistoryView();
  renderAdminView();
}

// ==================== LIVE CLOCK & BANNER ====================
function startLiveClock() {
  const tick = () => {
    const now = new Date();
    document.getElementById('liveClock').textContent = formatTimeDisplay(now, 'en');
    document.getElementById('liveDate').textContent = formatDateDisplay(getTodayDateStr(now), state.lang);

    const status = evaluateAttendanceStatus(
      now,
      state.settings.meetingStartTime,
      state.settings.lateGraceMinutes
    );
    const badge = document.getElementById('bannerWindowBadge');
    badge.textContent = status === 'On Time' ? t('currentWindowOnTime') : t('currentWindowLate');
    badge.className = `badge ${status === 'On Time' ? 'bg-success' : 'bg-warning text-dark'}`;
  };
  tick();
  setInterval(tick, 1000);
}

function renderBanner() {
  const s = state.settings;
  document.getElementById('bannerMeetingTitle').textContent =
    state.lang === 'km' && s.meetingTitleKm ? s.meetingTitleKm : s.meetingTitle;
  document.getElementById('bannerMeetingTime').textContent = s.meetingStartTime;
  document.getElementById('bannerGraceMin').textContent = s.lateGraceMinutes;
  document.getElementById('bannerOfficeName').textContent =
    state.lang === 'km' && s.officeNameKm ? s.officeNameKm : s.officeName;
  document.getElementById('bannerRadius').textContent = s.allowedRadiusMeters;
}

// ==================== GPS & GEOFENCE ====================
async function refreshGpsLocation() {
  state.gps.status = 'locating';
  renderGeoStatus();

  const officeLat = Number(state.settings.officeLat);
  const officeLng = Number(state.settings.officeLng);
  const radius = Number(state.settings.allowedRadiusMeters) || 150;
  const officeLabel = state.lang === 'km' ? state.settings.officeNameKm : state.settings.officeName;
  checkInMap.updateGeofence(officeLat, officeLng, radius, officeLabel);

  try {
    const pos = await getCurrentPosition();
    const dist = calculateDistanceMeters(pos.lat, pos.lng, officeLat, officeLng);
    state.gps = {
      status: 'ready',
      lat: pos.lat,
      lng: pos.lng,
      accuracy: pos.accuracy,
      distanceMeters: dist,
      isInside: dist <= radius,
      errorMsg: ''
    };
    checkInMap.updateUserLocation(pos.lat, pos.lng, state.gps.isInside);
  } catch (err) {
    state.gps = {
      status: 'error',
      lat: null,
      lng: null,
      accuracy: null,
      distanceMeters: null,
      isInside: false,
      errorMsg: err.message === 'UNSUPPORTED' ? t('geoUnsupported') : t('geoPermissionDenied')
    };
  }
  renderGeoStatus();
}

function renderGeoStatus() {
  const box = document.getElementById('geoStatusBox');
  const icon = document.getElementById('geoStatusIcon');
  const title = document.getElementById('geoStatusTitle');
  const details = document.getElementById('geoStatusDetails');
  const notesReqBadge = document.getElementById('notesRequiredBadge');

  const officeLat = Number(state.settings.officeLat);
  const officeLng = Number(state.settings.officeLng);
  const radius = Number(state.settings.allowedRadiusMeters) || 150;
  const officeLabel = state.lang === 'km' ? state.settings.officeNameKm : state.settings.officeName;
  checkInMap.updateGeofence(officeLat, officeLng, radius, officeLabel);

  box.classList.remove('locating', 'inside', 'outside');

  if (state.gps.status === 'locating') {
    box.classList.add('locating');
    icon.className = 'bi bi-broadcast fs-4';
    title.textContent = t('geoLocating');
    details.textContent = '';
    notesReqBadge.classList.add('d-none');
  } else if (state.gps.status === 'error') {
    box.classList.add('outside');
    icon.className = 'bi bi-exclamation-octagon-fill fs-4';
    title.textContent = t('geoErrorTitle');
    details.textContent = state.gps.errorMsg;
    notesReqBadge.classList.add('d-none');
  } else {
    const dist = state.gps.distanceMeters;
    const isInside = dist <= radius;
    state.gps.isInside = isInside;
    box.classList.add(isInside ? 'inside' : 'outside');
    icon.className = isInside ? 'bi bi-check-circle-fill fs-4' : 'bi bi-geo-alt-fill fs-4';
    title.textContent = isInside ? t('geoInsideTitle') : t('geoOutsideTitle');
    details.innerHTML = `
      <div>${escapeHtml(t('geoDistanceText'))} <strong>${dist} ${escapeHtml(t('metersShort'))}</strong>
      (${escapeHtml(t('geoAllowedLimit'))} ${radius} ${escapeHtml(t('metersShort'))})</div>
      <div class="opacity-75">${escapeHtml(t('geoAccuracyText'))} ±${state.gps.accuracy} ${escapeHtml(t('metersShort'))}</div>
    `;
    if (!isInside && state.settings.allowOutsideZone) {
      notesReqBadge.classList.remove('d-none');
    } else {
      notesReqBadge.classList.add('d-none');
    }
  }
  updateCheckInButtonState();
}

// ==================== CHECK-IN LOGIC ====================
function renderEmployeeSearchList() {
  const query = (document.getElementById('empSearchInput').value || '').trim().toLowerCase();
  const container = document.getElementById('empSearchResults');
  const activeEmployees = state.employees.filter(e => String(e.status).toLowerCase() !== 'inactive');

  const filtered = activeEmployees.filter(e => {
    if (!query) return true;
    return (
      String(e.id).toLowerCase().includes(query) ||
      String(e.name).toLowerCase().includes(query) ||
      String(e.nameKm || '').toLowerCase().includes(query) ||
      String(e.department || '').toLowerCase().includes(query)
    );
  });

  if (filtered.length === 0) {
    container.innerHTML = `<div class="p-3 text-muted small text-center">${escapeHtml(t('noRecordsFound'))}</div>`;
    return;
  }

  const today = getTodayDateStr();
  const checkedInIds = new Set(
    state.attendance.filter(r => String(r.date) === today).map(r => String(r.employeeId))
  );

  container.innerHTML = filtered
    .map(emp => {
      const isSelected = String(emp.id) === String(state.selectedEmployeeId);
      const isDone = checkedInIds.has(String(emp.id));
      const displayName = state.lang === 'km' && emp.nameKm ? `${emp.nameKm} (${emp.name})` : `${emp.name}${emp.nameKm ? ' • ' + emp.nameKm : ''}`;
      return `
        <div class="employee-option d-flex justify-content-between align-items-center ${isSelected ? 'selected' : ''}" data-emp-id="${escapeHtml(emp.id)}">
          <div>
            <div class="fw-semibold small">${escapeHtml(displayName)}</div>
            <div class="text-muted" style="font-size: 0.76rem;">${escapeHtml(emp.id)} • ${escapeHtml(emp.department)}</div>
          </div>
          ${isDone ? `<span class="badge badge-soft-success"><i class="bi bi-check2 me-1"></i>${escapeHtml(t('kpiCheckedIn'))}</span>` : ''}
        </div>
      `;
    })
    .join('');

  container.querySelectorAll('.employee-option').forEach(el => {
    el.addEventListener('click', () => {
      state.selectedEmployeeId = el.getAttribute('data-emp-id');
      renderEmployeeSearchList();
      renderSelectedEmployee();
      updateCheckInButtonState();
    });
  });
}

function renderSelectedEmployee() {
  const box = document.getElementById('selectedEmpDisplay');
  const emp = state.employees.find(e => String(e.id) === String(state.selectedEmployeeId));
  if (!emp) {
    box.className = 'fw-semibold text-muted small';
    box.textContent = t('noEmployeeSelected');
    return;
  }
  box.className = 'fw-bold text-dark';
  const nameText = state.lang === 'km' && emp.nameKm ? `${emp.nameKm} (${emp.name})` : emp.name;
  box.innerHTML = `
    <div>${escapeHtml(nameText)}</div>
    <div class="small fw-normal text-muted">${escapeHtml(emp.id)} • ${escapeHtml(emp.department)} • ${escapeHtml(emp.position || '')}</div>
  `;
}

function renderPinRequirement() {
  document.getElementById('pinFieldGroup').classList.toggle('d-none', !state.settings.requirePin);
}

function updateCheckInButtonState() {
  const btn = document.getElementById('btnSubmitCheckIn');
  const btnText = document.getElementById('btnCheckInText');
  const today = getTodayDateStr();
  const alreadyDone = state.selectedEmployeeId && state.attendance.some(
    r => String(r.date) === today && String(r.employeeId) === String(state.selectedEmployeeId)
  );

  if (alreadyDone) {
    btn.disabled = true;
    btnText.textContent = t('btnAlreadyCheckedIn');
  } else {
    btn.disabled = false;
    btnText.textContent = t('btnCheckIn');
  }
}

async function handleCheckInSubmit() {
  const errBox = document.getElementById('checkInErrorBox');
  errBox.classList.add('d-none');
  const showErr = msg => {
    errBox.textContent = msg;
    errBox.classList.remove('d-none');
  };

  const emp = state.employees.find(e => String(e.id) === String(state.selectedEmployeeId));
  if (!emp) {
    showErr(t('errSelectEmployee'));
    return;
  }

  const today = getTodayDateStr();
  if (state.attendance.some(r => String(r.date) === today && String(r.employeeId) === String(emp.id))) {
    showErr(t('errAlreadyCheckedIn'));
    return;
  }

  if (state.settings.requirePin) {
    const enteredPin = (document.getElementById('empPinInput').value || '').trim();
    if (enteredPin !== String(emp.pin)) {
      showErr(t('errInvalidPin'));
      return;
    }
  }

  if (state.gps.status !== 'ready') {
    showErr(state.gps.errorMsg || t('geoLocating'));
    return;
  }

  const radius = Number(state.settings.allowedRadiusMeters) || 150;
  const dist = state.gps.distanceMeters;
  const isInside = dist <= radius;
  const notes = (document.getElementById('checkInNotesInput').value || '').trim();

  if (!isInside) {
    if (!state.settings.allowOutsideZone) {
      const officeName = state.lang === 'km' ? state.settings.officeNameKm : state.settings.officeName;
      showErr(t('geoOutsideBlockedMsg', { radius, office: officeName, distance: dist }));
      return;
    }
    if (!notes) {
      showErr(t('errNoteRequiredRemote'));
      return;
    }
  }

  const now = new Date();
  const status = evaluateAttendanceStatus(now, state.settings.meetingStartTime, state.settings.lateGraceMinutes);
  const record = {
    recordId: `ATT-${Date.now()}`,
    date: today,
    timestamp: now.toISOString(),
    employeeId: emp.id,
    employeeName: emp.name,
    employeeNameKm: emp.nameKm || '',
    department: emp.department,
    meetingTitle: state.settings.meetingTitle,
    status,
    lat: state.gps.lat,
    lng: state.gps.lng,
    distanceMeters: dist,
    locationStatus: isInside ? 'Inside Zone' : 'Outside Zone',
    notes
  };

  const btn = document.getElementById('btnSubmitCheckIn');
  btn.disabled = true;
  try {
    const res = await DataService.checkIn(record);
    if (!res.ok) {
      showErr(res.code === 'ALREADY_CHECKED_IN' ? t('errAlreadyCheckedIn') : (res.error || 'Error'));
      btn.disabled = false;
      return;
    }

    // Refresh local state
    state.attendance.unshift(record);
    document.getElementById('empPinInput').value = '';
    document.getElementById('checkInNotesInput').value = '';
    renderEmployeeSearchList();
    updateCheckInButtonState();
    renderTodayView();
    renderHistoryView();

    showReceiptModal(record);
  } catch (err) {
    showErr(err.message);
    btn.disabled = false;
  }
}

function showReceiptModal(record) {
  const empDisplay = state.lang === 'km' && record.employeeNameKm
    ? `${record.employeeNameKm} (${record.employeeName})`
    : record.employeeName;
  document.getElementById('recEmployee').textContent = `${empDisplay} (${record.employeeId})`;
  document.getElementById('recTime').textContent = formatShortTime(record.timestamp);
  document.getElementById('recStatus').innerHTML = renderStatusBadge(record.status);
  document.getElementById('recLocation').innerHTML = renderLocationBadge(record.locationStatus);
  document.getElementById('recDistance').textContent = `${record.distanceMeters} ${t('metersShort')}`;
  receiptModal.show();
}

// ==================== TODAY'S BOARD ====================
function getDepartmentsList() {
  const depts = new Set(state.employees.map(e => e.department).filter(Boolean));
  return Array.from(depts).sort();
}

function populateFilterDropdowns() {
  const depts = getDepartmentsList();
  const deptOpts = `<option value="">${escapeHtml(t('filterDepartment'))}</option>` +
    depts.map(d => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join('');

  const todayDept = document.getElementById('todayDeptFilter');
  const prevTodayDept = todayDept.value;
  todayDept.innerHTML = deptOpts;
  todayDept.value = prevTodayDept;

  const histDept = document.getElementById('histDeptFilter');
  const prevHistDept = histDept.value;
  histDept.innerHTML = deptOpts;
  histDept.value = prevHistDept;

  const todayStatus = document.getElementById('todayStatusFilter');
  const prevStatus = todayStatus.value;
  todayStatus.innerHTML = `
    <option value="">${escapeHtml(t('filterStatus'))}</option>
    <option value="On Time">${escapeHtml(t('statusOnTime'))}</option>
    <option value="Late">${escapeHtml(t('statusLate'))}</option>
    <option value="Outside Zone">${escapeHtml(t('locOutside'))}</option>
  `;
  todayStatus.value = prevStatus;
}

function renderTodayView() {
  populateFilterDropdowns();
  const today = getTodayDateStr();
  const activeEmps = state.employees.filter(e => String(e.status).toLowerCase() !== 'inactive');
  const todayRecords = state.attendance.filter(r => String(r.date) === today);

  document.getElementById('kpiTotalEmp').textContent = activeEmps.length;
  document.getElementById('kpiCheckedIn').textContent = todayRecords.length;
  document.getElementById('kpiOnTime').textContent = todayRecords.filter(r => r.status === 'On Time').length;
  document.getElementById('kpiLate').textContent = todayRecords.filter(r => r.status === 'Late').length;

  const search = (document.getElementById('todaySearchInput').value || '').trim().toLowerCase();
  const dept = document.getElementById('todayDeptFilter').value;
  const statusFilter = document.getElementById('todayStatusFilter').value;

  const filtered = todayRecords.filter(r => {
    if (dept && r.department !== dept) return false;
    if (statusFilter === 'On Time' && r.status !== 'On Time') return false;
    if (statusFilter === 'Late' && r.status !== 'Late') return false;
    if (statusFilter === 'Outside Zone' && r.locationStatus !== 'Outside Zone') return false;
    if (search) {
      const hay = `${r.employeeId} ${r.employeeName} ${r.employeeNameKm || ''}`.toLowerCase();
      if (!hay.includes(search)) return false;
    }
    return true;
  });

  const tbody = document.getElementById('todayTableBody');
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted py-4">${escapeHtml(t('noRecordsFound'))}</td></tr>`;
  } else {
    tbody.innerHTML = filtered.map(r => renderAttendanceRow(r, false)).join('');
  }

  // Pending employees
  const checkedInIds = new Set(todayRecords.map(r => String(r.employeeId)));
  const pending = activeEmps.filter(e => !checkedInIds.has(String(e.id)));
  const pendingBox = document.getElementById('pendingEmployeesList');
  if (pending.length === 0) {
    pendingBox.innerHTML = `<span class="text-success small fw-semibold"><i class="bi bi-check-all me-1"></i>${escapeHtml(t('allCheckedInMsg'))}</span>`;
  } else {
    pendingBox.innerHTML = pending
      .map(e => {
        const name = state.lang === 'km' && e.nameKm ? e.nameKm : e.name;
        return `<span class="badge badge-soft-secondary px-3 py-2 fw-normal">${escapeHtml(name)} (${escapeHtml(e.id)})</span>`;
      })
      .join('');
  }
}

// ==================== HISTORY VIEW ====================
function getFilteredHistoryRecords() {
  const from = document.getElementById('histFromDate').value;
  const to = document.getElementById('histToDate').value;
  const dept = document.getElementById('histDeptFilter').value;

  return state.attendance.filter(r => {
    if (from && String(r.date) < from) return false;
    if (to && String(r.date) > to) return false;
    if (dept && r.department !== dept) return false;
    return true;
  });
}

function renderHistoryView() {
  populateFilterDropdowns();
  const rows = getFilteredHistoryRecords();
  const total = rows.length;
  const onTimeCount = rows.filter(r => r.status === 'On Time').length;
  const outsideCount = rows.filter(r => r.locationStatus === 'Outside Zone').length;
  const rate = total > 0 ? Math.round((onTimeCount / total) * 100) : 0;

  document.getElementById('histTotalCount').textContent = total;
  document.getElementById('histOnTimeRate').textContent = `${rate}%`;
  document.getElementById('histOutsideCount').textContent = outsideCount;

  const tbody = document.getElementById('historyTableBody');
  if (rows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="text-center text-muted py-4">${escapeHtml(t('noRecordsFound'))}</td></tr>`;
  } else {
    tbody.innerHTML = rows.map(r => renderAttendanceRow(r, true)).join('');
  }
}

function renderAttendanceRow(r, includeDate) {
  const empName = state.lang === 'km' && r.employeeNameKm ? r.employeeNameKm : r.employeeName;
  return `
    <tr>
      ${includeDate ? `<td class="text-nowrap">${escapeHtml(r.date)}</td>` : ''}
      <td>
        <div class="fw-semibold">${escapeHtml(empName)}</div>
        <div class="text-muted" style="font-size: 0.75rem;">${escapeHtml(r.employeeId)}</div>
      </td>
      <td>${escapeHtml(r.department)}</td>
      <td class="text-nowrap">${escapeHtml(formatShortTime(r.timestamp))}</td>
      <td>${renderStatusBadge(r.status)}</td>
      <td>${renderLocationBadge(r.locationStatus)}</td>
      <td class="text-nowrap">${escapeHtml(r.distanceMeters)} ${escapeHtml(t('metersShort'))}</td>
      <td class="small text-muted">${escapeHtml(r.notes || '—')}</td>
    </tr>
  `;
}

function renderStatusBadge(status) {
  if (status === 'On Time') {
    return `<span class="badge badge-soft-success">${escapeHtml(t('statusOnTime'))}</span>`;
  }
  return `<span class="badge badge-soft-warning">${escapeHtml(t('statusLate'))}</span>`;
}

function renderLocationBadge(locStatus) {
  if (locStatus === 'Inside Zone') {
    return `<span class="badge badge-soft-info">${escapeHtml(t('locInside'))}</span>`;
  }
  return `<span class="badge badge-soft-danger">${escapeHtml(t('locOutside'))}</span>`;
}

// ==================== CSV EXPORTS ====================
function exportTodayCsv() {
  const today = getTodayDateStr();
  const rows = state.attendance.filter(r => String(r.date) === today);
  exportAttendanceList(`attendance_${today}.csv`, rows);
}

function exportHistoryCsv() {
  const rows = getFilteredHistoryRecords();
  exportAttendanceList(`attendance_history_${getTodayDateStr()}.csv`, rows);
}

function exportAttendanceList(filename, records) {
  const headers = ['RecordID', 'Date', 'Time', 'EmployeeID', 'Name_EN', 'Name_KM', 'Department', 'Status', 'LocationStatus', 'Distance_m', 'Notes'];
  const rows = records.map(r => [
    r.recordId,
    r.date,
    formatShortTime(r.timestamp),
    r.employeeId,
    r.employeeName,
    r.employeeNameKm || '',
    r.department,
    r.status,
    r.locationStatus,
    r.distanceMeters,
    r.notes || ''
  ]);
  exportRowsToCsv(filename, headers, rows);
}

// ==================== ADMIN & GOOGLE SHEETS ====================
function handleAdminUnlock() {
  const input = document.getElementById('adminUnlockPinInput').value.trim();
  const errEl = document.getElementById('adminUnlockError');
  if (input === String(state.settings.adminPin || '1234')) {
    errEl.classList.add('d-none');
    document.getElementById('adminUnlockPinInput').value = '';
    state.adminUnlocked = true;
    renderAdminView();
    adminMap.invalidateSize();
  } else {
    errEl.classList.remove('d-none');
  }
}

function renderAdminView() {
  document.getElementById('adminLockCard').classList.toggle('d-none', state.adminUnlocked);
  document.getElementById('adminContent').classList.toggle('d-none', !state.adminUnlocked);
  if (!state.adminUnlocked) return;

  // Populate Google Sheets URL
  document.getElementById('sheetsUrlInput').value = getSheetsUrl();

  // Populate settings form
  const s = state.settings;
  document.getElementById('setOfficeName').value = s.officeName;
  document.getElementById('setOfficeNameKm').value = s.officeNameKm;
  document.getElementById('setMeetingTitle').value = s.meetingTitle;
  document.getElementById('setMeetingTitleKm').value = s.meetingTitleKm;
  document.getElementById('setLat').value = s.officeLat;
  document.getElementById('setLng').value = s.officeLng;
  document.getElementById('setRadius').value = s.allowedRadiusMeters;
  document.getElementById('setStartTime').value = s.meetingStartTime;
  document.getElementById('setGraceMin').value = s.lateGraceMinutes;
  document.getElementById('setAdminPin').value = s.adminPin;
  document.getElementById('setAllowOutside').checked = Boolean(s.allowOutsideZone);
  document.getElementById('setRequirePin').checked = Boolean(s.requirePin);

  adminMap.updateGeofence(Number(s.officeLat), Number(s.officeLng), Number(s.allowedRadiusMeters) || 150, s.officeName);
  renderAdminEmployeesTable();
}

async function handleUseMyLocationForOffice() {
  try {
    const pos = await getCurrentPosition();
    const lat = Number(pos.lat.toFixed(6));
    const lng = Number(pos.lng.toFixed(6));
    document.getElementById('setLat').value = lat;
    document.getElementById('setLng').value = lng;
    const radius = Number(document.getElementById('setRadius').value) || 150;
    adminMap.updateGeofence(lat, lng, radius, document.getElementById('setOfficeName').value || 'Office');
  } catch {
    showGlobalAlert('danger', t('geoPermissionDenied'));
  }
}

async function handleSaveSettings(e) {
  e.preventDefault();
  const updated = {
    officeName: document.getElementById('setOfficeName').value.trim(),
    officeNameKm: document.getElementById('setOfficeNameKm').value.trim(),
    meetingTitle: document.getElementById('setMeetingTitle').value.trim(),
    meetingTitleKm: document.getElementById('setMeetingTitleKm').value.trim(),
    officeLat: Number(document.getElementById('setLat').value),
    officeLng: Number(document.getElementById('setLng').value),
    allowedRadiusMeters: Number(document.getElementById('setRadius').value),
    meetingStartTime: document.getElementById('setStartTime').value,
    lateGraceMinutes: Number(document.getElementById('setGraceMin').value),
    adminPin: document.getElementById('setAdminPin').value.trim() || '1234',
    allowOutsideZone: document.getElementById('setAllowOutside').checked,
    requirePin: document.getElementById('setRequirePin').checked
  };

  try {
    state.settings = await DataService.saveSettings(updated);
    showGlobalAlert('success', t('settingsSavedMsg'));
    renderAll();
    refreshGpsLocation();
  } catch (err) {
    showGlobalAlert('danger', err.message);
  }
}

function renderAdminEmployeesTable() {
  const tbody = document.getElementById('adminEmpTableBody');
  tbody.innerHTML = state.employees
    .map(emp => {
      const isActive = String(emp.status).toLowerCase() !== 'inactive';
      return `
        <tr>
          <td class="fw-semibold small">${escapeHtml(emp.id)}</td>
          <td>
            <div class="small fw-semibold">${escapeHtml(emp.name)}</div>
            <div class="text-muted" style="font-size: 0.75rem;">${escapeHtml(emp.nameKm || '')}</div>
          </td>
          <td class="small">${escapeHtml(emp.department)}</td>
          <td>
            <span class="badge ${isActive ? 'badge-soft-success' : 'badge-soft-secondary'}">
              ${escapeHtml(isActive ? t('statusActive') : t('statusInactive'))}
            </span>
          </td>
          <td class="text-nowrap">
            <button class="btn btn-sm btn-outline-primary py-0 px-2 me-1 btn-edit-emp" data-id="${escapeHtml(emp.id)}" title="${escapeHtml(t('btnEdit'))}">
              <i class="bi bi-pencil"></i>
            </button>
            <button class="btn btn-sm btn-outline-danger py-0 px-2 btn-del-emp" data-id="${escapeHtml(emp.id)}" title="${escapeHtml(t('btnDelete'))}">
              <i class="bi bi-trash"></i>
            </button>
          </td>
        </tr>
      `;
    })
    .join('');

  tbody.querySelectorAll('.btn-edit-emp').forEach(btn => {
    btn.addEventListener('click', () => {
      const emp = state.employees.find(e => String(e.id) === btn.getAttribute('data-id'));
      openEmployeeModal(emp || null);
    });
  });

  tbody.querySelectorAll('.btn-del-emp').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (!confirm(t('confirmDeleteEmp'))) return;
      try {
        state.employees = await DataService.deleteEmployee(btn.getAttribute('data-id'));
        renderAll();
      } catch (err) {
        showGlobalAlert('danger', err.message);
      }
    });
  });
}

function openEmployeeModal(emp) {
  state.editingEmpId = emp ? emp.id : null;
  document.getElementById('employeeModalTitle').textContent = emp ? t('btnEdit') : t('btnAddEmployee');
  const idInput = document.getElementById('modalEmpId');
  idInput.value = emp ? emp.id : `EMP-${String(state.employees.length + 1).padStart(3, '0')}`;
  idInput.readOnly = Boolean(emp);
  document.getElementById('modalEmpPin').value = emp ? emp.pin : '1234';
  document.getElementById('modalEmpName').value = emp ? emp.name : '';
  document.getElementById('modalEmpNameKm').value = emp ? (emp.nameKm || '') : '';
  document.getElementById('modalEmpDept').value = emp ? emp.department : '';
  document.getElementById('modalEmpPos').value = emp ? (emp.position || '') : '';
  document.getElementById('modalEmpStatus').value = emp ? (emp.status || 'active') : 'active';
  employeeModal.show();
}

async function handleSaveEmployee(e) {
  e.preventDefault();
  const emp = {
    id: document.getElementById('modalEmpId').value.trim(),
    pin: document.getElementById('modalEmpPin').value.trim() || '0000',
    name: document.getElementById('modalEmpName').value.trim(),
    nameKm: document.getElementById('modalEmpNameKm').value.trim(),
    department: document.getElementById('modalEmpDept').value.trim(),
    position: document.getElementById('modalEmpPos').value.trim(),
    status: document.getElementById('modalEmpStatus').value
  };

  try {
    state.employees = await DataService.saveEmployee(emp);
    employeeModal.hide();
    renderAll();
  } catch (err) {
    showGlobalAlert('danger', err.message);
  }
}

// ==================== GOOGLE SHEETS ACTIONS ====================
function setSheetsFeedback(type, msg) {
  const el = document.getElementById('sheetsFeedback');
  el.innerHTML = `<div class="alert alert-${type} py-2 mb-0">${escapeHtml(msg)}</div>`;
}

async function handleTestSheets() {
  const url = document.getElementById('sheetsUrlInput').value.trim();
  if (!url) {
    setSheetsUrl('');
    state.dataSource = 'local';
    setDbBadge('local');
    setSheetsFeedback('info', t('sheetsDisconnected'));
    return;
  }

  try {
    await DataService.pingSheets(url);
    setSheetsUrl(url);
    state.dataSource = 'sheets';
    setDbBadge('sheets');
    setSheetsFeedback('success', t('sheetsConnectedOk'));
  } catch (err) {
    setSheetsFeedback('danger', `${t('sheetsSyncError')}${err.message}`);
  }
}

async function handlePullSheets() {
  const url = document.getElementById('sheetsUrlInput').value.trim();
  if (url) setSheetsUrl(url);
  try {
    setDbBadge('syncing');
    const data = await DataService.pullFromSheets();
    state.employees = data.employees;
    state.attendance = data.attendance;
    state.settings = data.settings;
    state.dataSource = 'sheets';
    setDbBadge('sheets');
    setSheetsFeedback('success', t('sheetsSyncSuccess'));
    renderAll();
  } catch (err) {
    setDbBadge('local');
    setSheetsFeedback('danger', `${t('sheetsSyncError')}${err.message}`);
  }
}

async function handlePushSheets() {
  const url = document.getElementById('sheetsUrlInput').value.trim();
  if (url) setSheetsUrl(url);
  try {
    setDbBadge('syncing');
    await DataService.pushAllToSheets();
    state.dataSource = 'sheets';
    setDbBadge('sheets');
    setSheetsFeedback('success', t('sheetsSyncSuccess'));
  } catch (err) {
    setDbBadge('local');
    setSheetsFeedback('danger', `${t('sheetsSyncError')}${err.message}`);
  }
}
