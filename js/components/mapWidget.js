/**
 * Lightweight Leaflet Map wrapper for:
 * 1. Check-In Geofence Map (shows Office center, Allowed Radius circle, and User GPS pin)
 * 2. Admin Location Picker Map (click to set Office Lat/Lng + live radius preview)
 */
export class MapWidget {
  constructor(containerId, options = {}) {
    this.containerId = containerId;
    this.interactivePicker = Boolean(options.interactivePicker);
    this.onPick = options.onPick || null;
    this.map = null;
    this.officeMarker = null;
    this.radiusCircle = null;
    this.userMarker = null;
  }

  ensureInit(lat, lng) {
    if (typeof window.L === 'undefined') return false;
    const el = document.getElementById(this.containerId);
    if (!el) return false;

    if (!this.map) {
      this.map = window.L.map(this.containerId, {
        zoomControl: true,
        attributionControl: false
      }).setView([lat, lng], 16);

      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19
      }).addTo(this.map);

      if (this.interactivePicker) {
        this.map.on('click', e => {
          const pickedLat = Number(e.latlng.lat.toFixed(6));
          const pickedLng = Number(e.latlng.lng.toFixed(6));
          if (this.onPick) {
            this.onPick(pickedLat, pickedLng);
          }
        });
      }
    }
    return true;
  }

  updateGeofence(officeLat, officeLng, radiusMeters, officeLabel = 'Office') {
    if (!this.ensureInit(officeLat, officeLng)) return;

    const officePos = [officeLat, officeLng];
    if (!this.officeMarker) {
      this.officeMarker = window.L.marker(officePos).addTo(this.map);
    } else {
      this.officeMarker.setLatLng(officePos);
    }
    this.officeMarker.bindPopup(officeLabel);

    if (!this.radiusCircle) {
      this.radiusCircle = window.L.circle(officePos, {
        radius: radiusMeters,
        color: '#0f4c81',
        fillColor: '#0f4c81',
        fillOpacity: 0.14,
        weight: 2
      }).addTo(this.map);
    } else {
      this.radiusCircle.setLatLng(officePos);
      this.radiusCircle.setRadius(radiusMeters);
    }

    if (!this.userMarker) {
      this.map.setView(officePos, 16);
    }
  }

  updateUserLocation(userLat, userLng, isInside) {
    if (!this.map || typeof window.L === 'undefined') return;
    const pos = [userLat, userLng];
    const color = isInside ? '#10b981' : '#ef4444';

    if (this.userMarker) {
      this.userMarker.setLatLng(pos);
      this.userMarker.setStyle({ color, fillColor: color });
    } else {
      this.userMarker = window.L.circleMarker(pos, {
        radius: 9,
        color,
        fillColor: color,
        fillOpacity: 0.9,
        weight: 3
      }).addTo(this.map);
    }

    if (this.officeMarker) {
      const group = window.L.featureGroup([this.officeMarker, this.userMarker]);
      this.map.fitBounds(group.getBounds().pad(0.35), { maxZoom: 17 });
    } else {
      this.map.setView(pos, 16);
    }
  }

  invalidateSize() {
    if (this.map) {
      setTimeout(() => this.map.invalidateSize(), 150);
    }
  }
}
