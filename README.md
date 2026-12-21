# Morning Meeting Check-In System (Bootstrap + Google Sheets + EN/ខ្មែរ)

A responsive, bilingual (**English & Khmer / ភាសាខ្មែរ**) Employee Morning Meeting Check-In web application built with **Bootstrap 5.3**, **Leaflet GPS Geofencing**, and **Google Sheets** as the database via **Google Apps Script**.

## Key Features
- **GPS Location Allowance (Geofencing)**: Verifies employee distance from the configured office/meeting location using the Haversine formula and displays an interactive Leaflet map with the allowed radius circle.
- **Bilingual Switching (EN / ខ្មែរ)**: Instant language toggle across all views, labels, statuses, alerts, and modals, with `Noto Sans Khmer` typography.
- **Morning Meeting Rules**: Configurable meeting start time, grace period (On Time vs. Late), optional 4-digit employee PIN, and optional remote check-in with required reason.
- **Today's Live Board & Pending List**: Real-time KPIs (Total Employees, Checked In, On Time, Late), department/status filtering, pending employees list, and UTF-8 BOM CSV export (Excel-ready for Khmer script).
- **Attendance History**: Filter by date range and department, view on-time rate, and export to CSV.
- **Admin Panel & Google Sheets Sync**: PIN-protected (`1234` default) management for Geofence/Map Picker, Employee CRUD, and two-way Google Sheets synchronization.

## Project Structure
- `index.html` — Bootstrap 5.3 responsive SPA shell
- `css/styles.css` — Custom styling & Khmer font rules
- `js/i18n/translations.js` — English & Khmer translation dictionary
- `js/utils/geo.js` — Haversine distance & browser Geolocation wrapper
- `js/utils/format.js` — Date/time formatting, On-Time/Late evaluation, CSV export
- `js/services/sheetsApi.js` — Google Apps Script Web App client + localStorage cache
- `js/components/mapWidget.js` — Leaflet map component
- `js/app.js` — Main application controller
- `google-apps-script/Code.gs` — Ready-to-deploy Google Sheets backend

## Running Locally
Because the app uses ES6 modules (`type="module"`), serve the folder with any static HTTP server:
```bash
npx serve .
# or
python -m http.server 8080
```
Then open `http://localhost:8080` in your browser.

## Connecting Google Sheets Database
1. Create a new Google Sheet in Google Drive.
2. Go to **Extensions → Apps Script**.
3. Copy the contents of `google-apps-script/Code.gs` into the Apps Script editor and save.
4. Select `setupSheets` in the function dropdown and click **Run** once to create the `Employees`, `Attendance`, and `Settings` sheets.
5. Click **Deploy → New deployment → Web app**, set **Execute as: Me** and **Who has access: Anyone**, then copy the Web App URL.
6. In the app, go to **Admin & Sheets** (default PIN: `1234`), paste the URL, and click **Test Connection**.
