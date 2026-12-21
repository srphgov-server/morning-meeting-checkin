export const translations = {
  en: {
    appTitle: 'Morning Meet Check-In',
    appSubtitle: 'Smart Attendance & Geofence',
    navCheckIn: 'Check-In',
    navToday: "Today's Board",
    navHistory: 'History',
    navAdmin: 'Admin & Sheets',
    dbLocalMode: 'Local Storage Mode',
    dbSheetsMode: 'Google Sheets Synced',
    dbSyncing: 'Syncing...',

    // Banner
    meetingScheduleLabel: 'Morning Meeting',
    graceLabel: 'Grace Period',
    minutesShort: 'min',
    currentWindowOnTime: 'Status: On Time Window',
    currentWindowLate: 'Status: Late Window',
    officeLocationLabel: 'Allowed Location',
    radiusLabel: 'Allowed Radius',
    metersShort: 'm',

    // Check-In Form
    checkInCardTitle: 'Employee Check-In',
    searchEmployeeLabel: 'Find Employee (Name or ID)',
    searchEmployeePlaceholder: 'Type name, Khmer name, or ID (e.g. EMP-001)...',
    selectedEmployeeLabel: 'Selected Employee',
    noEmployeeSelected: 'Please select an employee from the list above.',
    pinLabel: 'Employee 4-Digit PIN',
    pinPlaceholder: 'Enter 4-digit PIN',
    notesLabel: 'Notes / Reason (Optional)',
    notesRequiredHint: 'Required when checking in outside the allowed zone',
    notesPlaceholder: 'e.g., Traffic delay, client site visit...',
    btnCheckIn: 'Check In to Morning Meeting',
    btnAlreadyCheckedIn: 'Already Checked In Today',

    // Geofence Card
    geoCardTitle: 'Location Verification (GPS)',
    btnRefreshGps: 'Refresh GPS',
    geoLocating: 'Detecting your GPS location...',
    geoInsideTitle: 'Inside Allowed Meeting Zone',
    geoOutsideTitle: 'Outside Allowed Meeting Zone',
    geoErrorTitle: 'Location Unavailable',
    geoDistanceText: 'Distance from office:',
    geoAllowedLimit: 'Allowed limit:',
    geoAccuracyText: 'GPS accuracy:',
    geoPermissionDenied: 'Location permission was denied. Please enable GPS/Location in your browser settings and refresh.',
    geoUnsupported: 'Geolocation is not supported by this browser.',
    geoOutsideBlockedMsg: 'Check-in is restricted to within {radius}m of {office}. You are currently {distance}m away.',
    geoRemoteAllowedMsg: 'You are outside the {radius}m zone ({distance}m away). Remote check-in is allowed if you provide a reason.',

    // Receipt / Alerts
    checkInSuccessTitle: 'Check-In Confirmed!',
    checkInSuccessSub: 'Your morning meeting attendance has been recorded.',
    receiptEmployee: 'Employee',
    receiptTime: 'Check-In Time',
    receiptStatus: 'Attendance Status',
    receiptLocation: 'Location Status',
    receiptDistance: 'Distance',
    btnClose: 'Close',
    errSelectEmployee: 'Please select an employee first.',
    errInvalidPin: 'Invalid PIN. Please check your 4-digit employee PIN.',
    errNoteRequiredRemote: 'Please enter a reason/note for checking in outside the allowed zone.',
    errAlreadyCheckedIn: 'This employee has already checked in for today.',

    // Status Badges
    statusOnTime: 'On Time',
    statusLate: 'Late',
    statusAbsent: 'Pending / Absent',
    locInside: 'Inside Zone',
    locOutside: 'Outside Zone',

    // Today's Board
    kpiTotalEmployees: 'Total Employees',
    kpiCheckedIn: 'Checked In Today',
    kpiOnTime: 'On Time',
    kpiLate: 'Late Arrivals',
    todayTableTitle: "Today's Attendance Log",
    filterDepartment: 'All Departments',
    filterStatus: 'All Statuses',
    searchLogPlaceholder: 'Search by name or ID...',
    btnExportCsv: 'Export CSV',
    btnRefreshData: 'Refresh',
    colEmployee: 'Employee',
    colDepartment: 'Department',
    colTime: 'Time',
    colStatus: 'Status',
    colLocation: 'Location',
    colDistance: 'Distance',
    colNotes: 'Notes',
    noRecordsFound: 'No attendance records found for the selected filters.',

    // Pending Employees Section
    pendingTitle: 'Not Yet Checked In Today',
    allCheckedInMsg: 'All active employees have checked in today!',

    // History
    historyTitle: 'Attendance History & Reports',
    fromDate: 'From Date',
    toDate: 'To Date',
    btnApplyFilter: 'Apply Filter',
    btnResetFilter: 'Reset',
    summaryAttendanceRate: 'On-Time Rate',
    summaryTotalRecords: 'Filtered Records',
    summaryOutsideZone: 'Outside Zone',
    colDate: 'Date',

    // Admin & Google Sheets
    adminUnlockTitle: 'Admin Access Required',
    adminUnlockDesc: 'Enter the Admin PIN to manage geofence settings, employees, and Google Sheets sync. (Default PIN: 1234)',
    adminPinPlaceholder: 'Enter Admin PIN',
    btnUnlockAdmin: 'Unlock Admin Panel',
    errWrongAdminPin: 'Incorrect Admin PIN.',
    btnLockAdmin: 'Lock Admin',

    // Admin Tabs / Cards
    geoSettingsTitle: 'Location Allowance (Geofence) & Meeting Rules',
    officeNameEn: 'Office / Meeting Location Name (EN)',
    officeNameKm: 'Office / Meeting Location Name (KM)',
    meetingTitleEn: 'Meeting Title (EN)',
    meetingTitleKm: 'Meeting Title (KM)',
    officeLat: 'Office Latitude',
    officeLng: 'Office Longitude',
    allowedRadius: 'Allowed Radius (meters)',
    meetingStartTime: 'Meeting Start Time',
    lateGraceMinutes: 'Grace Period (minutes)',
    adminPinLabel: 'Admin PIN',
    allowOutsideZoneLabel: 'Allow check-in outside radius (with required note)',
    requirePinLabel: 'Require 4-digit employee PIN for check-in',
    btnUseCurrentLocation: 'Use My Current GPS',
    mapPickerHint: 'Tip: Click anywhere on the map to set the allowed office location.',
    btnSaveSettings: 'Save Settings',
    settingsSavedMsg: 'Settings saved successfully.',

    // Employee Management
    empMgmtTitle: 'Employee Directory',
    btnAddEmployee: 'Add Employee',
    empId: 'Employee ID',
    empNameEn: 'Full Name (EN)',
    empNameKm: 'Full Name (KM)',
    empDept: 'Department',
    empPosition: 'Position',
    empPin: '4-Digit PIN',
    empStatus: 'Status',
    statusActive: 'Active',
    statusInactive: 'Inactive',
    colActions: 'Actions',
    btnEdit: 'Edit',
    btnDelete: 'Delete',
    btnSaveEmployee: 'Save Employee',
    btnCancel: 'Cancel',
    confirmDeleteEmp: 'Are you sure you want to delete this employee?',

    // Google Sheets Integration
    sheetsCardTitle: 'Google Sheets Database Connection',
    sheetsUrlLabel: 'Google Apps Script Web App URL',
    sheetsUrlPlaceholder: 'https://script.google.com/macros/s/.../exec',
    sheetsUrlHelp: 'Leave empty to run in Local Storage mode, or paste your deployed Apps Script Web App URL to sync with Google Sheets.',
    btnTestConnection: 'Test Connection',
    btnPullFromSheet: 'Pull from Google Sheet',
    btnPushToSheet: 'Push Local Data to Sheet',
    btnSetupGuide: 'View Google Sheets Setup Guide',
    sheetsConnectedOk: 'Connected to Google Sheets successfully!',
    sheetsDisconnected: 'Cleared Google Sheets URL. Switched to Local Storage mode.',
    sheetsSyncSuccess: 'Data synchronized with Google Sheets.',
    sheetsSyncError: 'Failed to connect to Google Sheets: ',

    // Setup Guide Modal
    setupGuideTitle: 'How to Connect Google Sheets Database',
    setupStep1: '1. Create a new Google Sheet in your Google Drive.',
    setupStep2: '2. Click Extensions → Apps Script.',
    setupStep3: '3. Delete any existing code and paste the code from google-apps-script/Code.gs.',
    setupStep4: '4. Save the project, select "setupSheets" in the function dropdown, and click Run (grant permissions when prompted).',
    setupStep5: '5. Click Deploy → New deployment → Select type: Web app.',
    setupStep6: '6. Set "Execute as" = Me, and "Who has access" = Anyone. Click Deploy and copy the Web App URL.',
    setupStep7: '7. Paste the Web App URL into the field in Admin & Sheets and click Test Connection.',

    footerText: 'Morning Meeting Check-In System • Bilingual (EN / ខ្មែរ) • GPS Geofence Enabled'
  },

  km: {
    appTitle: 'ប្រព័ន្ធចុះឈ្មោះប្រជុំពេលព្រឹក',
    appSubtitle: 'វត្តមានឆ្លាតវៃ និងកំណត់ទីតាំង GPS',
    navCheckIn: 'ចុះឈ្មោះចូល',
    navToday: 'តារាងថ្ងៃនេះ',
    navHistory: 'ប្រវត្តិវត្តមាន',
    navAdmin: 'គ្រប់គ្រង និង Sheet',
    dbLocalMode: 'រក្សាទុកក្នុងឧបករណ៍',
    dbSheetsMode: 'ភ្ជាប់ Google Sheets រួចរាល់',
    dbSyncing: 'កំពុងធ្វើសមកាលកម្ម...',

    // Banner
    meetingScheduleLabel: 'កិច្ចប្រជុំពេលព្រឹក',
    graceLabel: 'រយៈពេលអនុគ្រោះ',
    minutesShort: 'នាទី',
    currentWindowOnTime: 'ស្ថានភាព៖ ទាន់ពេលវេលា',
    currentWindowLate: 'ស្ថានភាព៖ យឺតពេល',
    officeLocationLabel: 'ទីតាំងអនុញ្ញាត',
    radiusLabel: 'ចម្ងាយអនុញ្ញាត',
    metersShort: 'ម៉ែត្រ',

    // Check-In Form
    checkInCardTitle: 'ចុះឈ្មោះវត្តមានបុគ្គលិក',
    searchEmployeeLabel: 'ស្វែងរកបុគ្គលិក (ឈ្មោះ ឬ លេខសម្គាល់)',
    searchEmployeePlaceholder: 'វាយឈ្មោះខ្មែរ អង់គ្លេស ឬ លេខសម្គាល់ (ឧ. EMP-001)...',
    selectedEmployeeLabel: 'បុគ្គលិកដែលបានជ្រើសរើស',
    noEmployeeSelected: 'សូមជ្រើសរើសបុគ្គលិកពីបញ្ជីខាងលើ។',
    pinLabel: 'លេខសម្ងាត់បុគ្គលិក (៤ ខ្ទង់)',
    pinPlaceholder: 'បញ្ចូលលេខសម្ងាត់ ៤ ខ្ទង់',
    notesLabel: 'កំណត់សម្គាល់ / មូលហេតុ (ស្រេចចិត្ត)',
    notesRequiredHint: 'តម្រូវឱ្យបំពេញនៅពេលចុះឈ្មោះក្រៅតំបន់អនុញ្ញាត',
    notesPlaceholder: 'ឧ. ស្ទះចរាចរណ៍, ជួបអតិថិជនខាងក្រៅ...',
    btnCheckIn: 'ចុះឈ្មោះចូលប្រជុំពេលព្រឹក',
    btnAlreadyCheckedIn: 'បានចុះឈ្មោះរួចហើយថ្ងៃនេះ',

    // Geofence Card
    geoCardTitle: 'ផ្ទៀងផ្ទាត់ទីតាំង (GPS)',
    btnRefreshGps: 'ទាញយកទីតាំងឡើងវិញ',
    geoLocating: 'កំពុងស្វែងរកទីតាំង GPS របស់អ្នក...',
    geoInsideTitle: 'ស្ថិតក្នុងតំបន់អនុញ្ញាត',
    geoOutsideTitle: 'នៅក្រៅតំបន់អនុញ្ញាត',
    geoErrorTitle: 'មិនអាចទាញយកទីតាំងបាន',
    geoDistanceText: 'ចម្ងាយពីការិយាល័យ៖',
    geoAllowedLimit: 'ដែនកំណត់អនុញ្ញាត៖',
    geoAccuracyText: 'ភាពត្រឹមត្រូវ GPS៖',
    geoPermissionDenied: 'សិទ្ធិប្រើប្រាស់ទីតាំងត្រូវបានបដិសេធ។ សូមបើក GPS ក្នុងកម្មវិធីរុករករបស់អ្នក រួចចុចទាញយកទីតាំងឡើងវិញ។',
    geoUnsupported: 'កម្មវិធីរុករកនេះមិនគាំទ្រ GPS ទេ។',
    geoOutsideBlockedMsg: 'ការចុះឈ្មោះត្រូវបានអនុញ្ញាតតែក្នុងចម្ងាយ {radius}ម ពី {office} ប៉ុណ្ណោះ។ បច្ចុប្បន្នអ្នកនៅចម្ងាយ {distance}ម។',
    geoRemoteAllowedMsg: 'អ្នកនៅក្រៅតំបន់ {radius}ម (ចម្ងាយ {distance}ម)។ អាចចុះឈ្មោះពីចម្ងាយបាន ដោយត្រូវបញ្ជាក់មូលហេតុ។',

    // Receipt / Alerts
    checkInSuccessTitle: 'ចុះឈ្មោះចូលប្រជុំជោគជ័យ!',
    checkInSuccessSub: 'វត្តមានប្រជុំពេលព្រឹករបស់អ្នកត្រូវបានកត់ត្រាទុក។',
    receiptEmployee: 'បុគ្គលិក',
    receiptTime: 'ម៉ោងចុះឈ្មោះ',
    receiptStatus: 'ស្ថានភាពវត្តមាន',
    receiptLocation: 'ស្ថានភាពទីតាំង',
    receiptDistance: 'ចម្ងាយ',
    btnClose: 'បិទ',
    errSelectEmployee: 'សូមជ្រើសរើសបុគ្គលិកជាមុនសិន។',
    errInvalidPin: 'លេខសម្ងាត់មិនត្រឹមត្រូវទេ។ សូមពិនិត្យលេខសម្ងាត់ ៤ ខ្ទង់របស់អ្នក។',
    errNoteRequiredRemote: 'សូមបញ្ចូលមូលហេតុសម្រាប់ការចុះឈ្មោះនៅក្រៅតំបន់អនុញ្ញាត។',
    errAlreadyCheckedIn: 'បុគ្គលិកនេះបានចុះឈ្មោះរួចហើយសម្រាប់ថ្ងៃនេះ។',

    // Status Badges
    statusOnTime: 'ទាន់ពេល',
    statusLate: 'យឺត',
    statusAbsent: 'មិនទាន់ចុះឈ្មោះ',
    locInside: 'ក្នុងតំបន់',
    locOutside: 'ក្រៅតំបន់',

    // Today's Board
    kpiTotalEmployees: 'បុគ្គលិកសរុប',
    kpiCheckedIn: 'បានចុះឈ្មោះថ្ងៃនេះ',
    kpiOnTime: 'មកទាន់ពេល',
    kpiLate: 'មកយឺត',
    todayTableTitle: 'បញ្ជីវត្តមានប្រចាំថ្ងៃនេះ',
    filterDepartment: 'គ្រប់ផ្នែក',
    filterStatus: 'គ្រប់ស្ថានភាព',
    searchLogPlaceholder: 'ស្វែងរកតាមឈ្មោះ ឬ លេខសម្គាល់...',
    btnExportCsv: 'ទាញយក CSV',
    btnRefreshData: 'ផ្ទុកឡើងវិញ',
    colEmployee: 'បុគ្គលិក',
    colDepartment: 'ផ្នែក',
    colTime: 'ម៉ោង',
    colStatus: 'ស្ថានភាព',
    colLocation: 'ទីតាំង',
    colDistance: 'ចម្ងាយ',
    colNotes: 'កំណត់សម្គាល់',
    noRecordsFound: 'មិនមានទិន្នន័យវត្តមានសម្រាប់ការស្វែងរកនេះទេ។',

    // Pending Employees Section
    pendingTitle: 'បុគ្គលិកមិនទាន់ចុះឈ្មោះថ្ងៃនេះ',
    allCheckedInMsg: 'បុគ្គលិកសកម្មទាំងអស់បានចុះឈ្មោះរួចរាល់ហើយថ្ងៃនេះ!',

    // History
    historyTitle: 'ប្រវត្តិវត្តមាន និងរបាយការណ៍',
    fromDate: 'ចាប់ពីថ្ងៃទី',
    toDate: 'ដល់ថ្ងៃទី',
    btnApplyFilter: 'ត្រងទិន្នន័យ',
    btnResetFilter: 'កំណត់ឡើងវិញ',
    summaryAttendanceRate: 'អត្រាទាន់ពេល',
    summaryTotalRecords: 'ទិន្នន័យសរុប',
    summaryOutsideZone: 'ក្រៅតំបន់',
    colDate: 'កាលបរិច្ឆេទ',

    // Admin & Google Sheets
    adminUnlockTitle: 'ទាមទារសិទ្ធិអ្នកគ្រប់គ្រង',
    adminUnlockDesc: 'បញ្ចូលលេខសម្ងាត់អ្នកគ្រប់គ្រង ដើម្បីកំណត់ទីតាំង បុគ្គលិក និងភ្ជាប់ Google Sheets។ (លេខសម្ងាត់ដើម៖ 1234)',
    adminPinPlaceholder: 'បញ្ចូលលេខសម្ងាត់ Admin',
    btnUnlockAdmin: 'បើកផ្ទាំងគ្រប់គ្រង',
    errWrongAdminPin: 'លេខសម្ងាត់ Admin មិនត្រឹមត្រូវទេ។',
    btnLockAdmin: 'ចាក់សោ Admin',

    // Admin Tabs / Cards
    geoSettingsTitle: 'ការកំណត់ទីតាំងអនុញ្ញាត (Geofence) និងម៉ោងប្រជុំ',
    officeNameEn: 'ឈ្មោះទីតាំង / ការិយាល័យ (EN)',
    officeNameKm: 'ឈ្មោះទីតាំង / ការិយាល័យ (ខ្មែរ)',
    meetingTitleEn: 'ចំណងជើងកិច្ចប្រជុំ (EN)',
    meetingTitleKm: 'ចំណងជើងកិច្ចប្រជុំ (ខ្មែរ)',
    officeLat: 'រយៈទទឹង (Latitude)',
    officeLng: 'រយៈបណ្តោយ (Longitude)',
    allowedRadius: 'ចម្ងាយអនុញ្ញាត (ម៉ែត្រ)',
    meetingStartTime: 'ម៉ោងចាប់ផ្តើមប្រជុំ',
    lateGraceMinutes: 'រយៈពេលអនុគ្រោះ (នាទី)',
    adminPinLabel: 'លេខសម្ងាត់ Admin',
    allowOutsideZoneLabel: 'អនុញ្ញាតឱ្យចុះឈ្មោះក្រៅតំបន់ (ត្រូវការមូលហេតុ)',
    requirePinLabel: 'តម្រូវឱ្យបញ្ចូលលេខសម្ងាត់បុគ្គលិក ៤ ខ្ទង់',
    btnUseCurrentLocation: 'ប្រើទីតាំង GPS បច្ចុប្បន្នរបស់ខ្ញុំ',
    mapPickerHint: 'គន្លឹះ៖ ចុចលើផែនទីដើម្បីជ្រើសរើសទីតាំងការិយាល័យអនុញ្ញាត។',
    btnSaveSettings: 'រក្សាទុកការកំណត់',
    settingsSavedMsg: 'ការកំណត់ត្រូវបានរក្សាទុកដោយជោគជ័យ។',

    // Employee Management
    empMgmtTitle: 'បញ្ជីឈ្មោះបុគ្គលិក',
    btnAddEmployee: 'បន្ថែមបុគ្គលិក',
    empId: 'លេខសម្គាល់បុគ្គលិក',
    empNameEn: 'ឈ្មោះពេញ (EN)',
    empNameKm: 'ឈ្មោះពេញ (ខ្មែរ)',
    empDept: 'ផ្នែក',
    empPosition: 'តួនាទី',
    empPin: 'លេខសម្ងាត់ ៤ ខ្ទង់',
    empStatus: 'ស្ថានភាព',
    statusActive: 'សកម្ម',
    statusInactive: 'អសកម្ម',
    colActions: 'សកម្មភាព',
    btnEdit: 'កែប្រែ',
    btnDelete: 'លុប',
    btnSaveEmployee: 'រក្សាទុកបុគ្គលិក',
    btnCancel: 'បោះបង់',
    confirmDeleteEmp: 'តើអ្នកពិតជាចង់លុបបុគ្គលិកនេះមែនទេ?',

    // Google Sheets Integration
    sheetsCardTitle: 'ការតភ្ជាប់ទិន្នន័យ Google Sheets',
    sheetsUrlLabel: 'តំណភ្ជាប់ Google Apps Script Web App URL',
    sheetsUrlPlaceholder: 'https://script.google.com/macros/s/.../exec',
    sheetsUrlHelp: 'ទុកឱ្យនៅទំនេរដើម្បីប្រើទិន្នន័យក្នុងឧបករណ៍ ឬបញ្ចូល Web App URL ដើម្បីភ្ជាប់ទៅ Google Sheets។',
    btnTestConnection: 'សាកល្បងតភ្ជាប់',
    btnPullFromSheet: 'ទាញទិន្នន័យពី Sheet',
    btnPushToSheet: 'រុញទិន្នន័យទៅ Sheet',
    btnSetupGuide: 'មើលរបៀបភ្ជាប់ Google Sheets',
    sheetsConnectedOk: 'ភ្ជាប់ទៅ Google Sheets ជោគជ័យ!',
    sheetsDisconnected: 'បានលុបតំណភ្ជាប់ Google Sheets។ ប្តូរទៅទិន្នន័យក្នុងឧបករណ៍។',
    sheetsSyncSuccess: 'ទិន្នន័យត្រូវបានធ្វើសមកាលកម្មជាមួយ Google Sheets រួចរាល់។',
    sheetsSyncError: 'បរាជ័យក្នុងការភ្ជាប់ទៅ Google Sheets៖ ',

    // Setup Guide Modal
    setupGuideTitle: 'របៀបភ្ជាប់មូលដ្ឋានទិន្នន័យ Google Sheets',
    setupStep1: '១. បង្កើត Google Sheet ថ្មីមួយនៅក្នុង Google Drive របស់អ្នក។',
    setupStep2: '២. ចុច Extensions → Apps Script។',
    setupStep3: '៣. លុបកូដចាស់ចេញ រួចចម្លងកូដពីឯកសារ google-apps-script/Code.gs មកដាក់។',
    setupStep4: '៤. រក្សាទុក (Save) រួចជ្រើសរើសអនុគមន៍ "setupSheets" ហើយចុច Run (អនុញ្ញាតសិទ្ធិពេលវាសួរ)។',
    setupStep5: '៥. ចុច Deploy → New deployment → ជ្រើសរើសប្រភេទ៖ Web app។',
    setupStep6: '៦. កំណត់ "Execute as" = Me និង "Who has access" = Anyone។ ចុច Deploy រួចចម្លង Web App URL។',
    setupStep7: '៧. យក Web App URL មកបិទភ្ជាប់ក្នុងផ្ទាំង គ្រប់គ្រង និង Sheet ហើយចុច សាកល្បងតភ្ជាប់។',

    footerText: 'ប្រព័ន្ធចុះឈ្មោះប្រជុំពេលព្រឹក • ពីរភាសា (EN / ខ្មែរ) • ផ្ទៀងផ្ទាត់ទីតាំង GPS'
  }
};

export function getLang() {
  return localStorage.getItem('checkin_lang') || 'en';
}

export function setLang(lang) {
  const safeLang = lang === 'km' ? 'km' : 'en';
  localStorage.setItem('checkin_lang', safeLang);
  document.documentElement.setAttribute('lang', safeLang);
  return safeLang;
}

export function t(key, vars = {}) {
  const lang = getLang();
  const dict = translations[lang] || translations.en;
  let text = dict[key] ?? translations.en[key] ?? key;
  Object.keys(vars).forEach(k => {
    text = text.replaceAll(`{${k}}`, vars[k]);
  });
  return text;
}

export function applyStaticTranslations() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    el.textContent = t(key);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    el.setAttribute('placeholder', t(key));
  });
}
