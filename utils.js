/* ═══════════════════════════════════════════════════════
   SMART ATTENDANCE — Utility Functions
   PDF/Excel export, geofence, toast, helpers
   ═══════════════════════════════════════════════════════ */

const Utils = (() => {
  // ─── Toast Notification System ───
  function showToast(message, type = 'info', duration = 4000) {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const icons = { success: '✅', warning: '⚠️', error: '❌', info: 'ℹ️' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <span class="toast-icon">${icons[type]}</span>
      <span class="toast-message">${message}</span>
      <button class="toast-dismiss" onclick="this.parentElement.remove()">✕</button>
    `;
    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('removing');
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }

  // ─── Geofence: Haversine Distance ───
  function getDistanceMeters(lat1, lon1, lat2, lon2) {
    const R = 6371000; // Earth radius in meters
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function verifyGeofence(targetLat, targetLon, maxDistance = 100) {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve({ verified: true, message: 'Geolocation not available — skipped' });
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const dist = getDistanceMeters(pos.coords.latitude, pos.coords.longitude, targetLat, targetLon);
          if (dist <= maxDistance) {
            resolve({ verified: true, distance: Math.round(dist), message: `Within ${Math.round(dist)}m of classroom` });
          } else {
            resolve({ verified: false, distance: Math.round(dist), message: `Too far (${Math.round(dist)}m) — must be within ${maxDistance}m` });
          }
        },
        () => {
          // If user denies location, allow attendance but flag it
          resolve({ verified: true, message: 'Location access denied — attendance marked without verification' });
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    });
  }

  // ─── TOTP-like Hash Generation ───
  function generateTOTP(secret, intervalSeconds = 10) {
    const counter = Math.floor(Date.now() / (intervalSeconds * 1000));
    return simpleHash(secret + ':' + counter);
  }

  function verifyTOTP(secret, hash, intervalSeconds = 10) {
    const counter = Math.floor(Date.now() / (intervalSeconds * 1000));
    // Check current and previous interval (grace period)
    return simpleHash(secret + ':' + counter) === hash ||
           simpleHash(secret + ':' + (counter - 1)) === hash;
  }

  function simpleHash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    // Convert to hex and make it look like a proper hash
    const hex = Math.abs(hash).toString(16).padStart(8, '0');
    return hex + simpleHash2(str).toString(16).padStart(8, '0');
  }

  function simpleHash2(str) {
    let hash = 5381;
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) + hash) + str.charCodeAt(i);
      hash = hash & hash;
    }
    return Math.abs(hash);
  }

  // ─── Date/Time Utilities ───
  function formatDate(date) {
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric'
    });
  }

  function formatTime(date) {
    return new Date(date).toLocaleTimeString('en-IN', {
      hour: '2-digit', minute: '2-digit', hour12: true
    });
  }

  function formatDateTime(date) {
    return `${formatDate(date)} ${formatTime(date)}`;
  }

  function getToday() {
    return new Date().toISOString().split('T')[0];
  }

  function getDayName(date) {
    return new Date(date).toLocaleDateString('en-US', { weekday: 'long' });
  }

  function getCurrentDayIndex() {
    return new Date().getDay(); // 0=Sun, 1=Mon...
  }

  function getTimeString() {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  }

  // ─── PDF Export ───
  function exportToPDF(title, headers, rows, filename) {
    // Use jsPDF if available
    if (typeof jspdf !== 'undefined' && typeof jspdf.jsPDF !== 'undefined') {
      const { jsPDF } = jspdf;
      const doc = new jsPDF();

      doc.setFontSize(18);
      doc.setTextColor(108, 99, 255);
      doc.text(title, 14, 22);

      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(`Generated: ${formatDateTime(new Date())}`, 14, 30);

      // Simple table
      let y = 40;
      const colWidth = (180) / headers.length;

      // Header
      doc.setFillColor(108, 99, 255);
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(9);
      headers.forEach((h, i) => {
        doc.rect(14 + i * colWidth, y, colWidth, 8, 'F');
        doc.text(h, 16 + i * colWidth, y + 6);
      });
      y += 10;

      // Rows
      doc.setTextColor(50);
      rows.forEach((row) => {
        if (y > 270) {
          doc.addPage();
          y = 20;
        }
        row.forEach((cell, i) => {
          doc.text(String(cell), 16 + i * colWidth, y + 5);
        });
        doc.setDrawColor(230);
        doc.line(14, y + 8, 194, y + 8);
        y += 10;
      });

      doc.save(filename || 'report.pdf');
      showToast('PDF exported successfully!', 'success');
    } else {
      // Fallback: Print-friendly page
      const printWin = window.open('', '_blank');
      printWin.document.write(`
        <html><head><title>${title}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          h1 { color: #6c63ff; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th { background: #6c63ff; color: white; padding: 8px 12px; text-align: left; }
          td { padding: 8px 12px; border-bottom: 1px solid #eee; }
          .footer { margin-top: 20px; color: #999; font-size: 12px; }
        </style></head><body>
        <h1>${title}</h1>
        <p style="color:#666">Generated: ${formatDateTime(new Date())}</p>
        <table>
          <thead><tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr></thead>
          <tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>
        </table>
        <p class="footer">Smart Attendance System — Exported Report</p>
        </body></html>
      `);
      printWin.document.close();
      printWin.print();
      showToast('Print dialog opened', 'info');
    }
  }

  // ─── Excel Export ───
  function exportToExcel(title, headers, rows, filename) {
    if (typeof XLSX !== 'undefined') {
      const wsData = [headers, ...rows];
      const ws = XLSX.utils.aoa_to_sheet(wsData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Attendance');
      XLSX.writeFile(wb, filename || 'report.xlsx');
      showToast('Excel file exported!', 'success');
    } else {
      // Fallback: CSV
      const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
      downloadFile(csv, (filename || 'report').replace('.xlsx', '.csv'), 'text/csv');
      showToast('CSV file exported (Excel library not loaded)', 'info');
    }
  }

  function downloadFile(content, filename, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  // ─── UID Generator ───
  function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
  }

  // ─── LocalStorage Helpers ───
  function getStore(key) {
    try {
      return JSON.parse(localStorage.getItem(key)) || [];
    } catch {
      return [];
    }
  }

  function setStore(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  }

  function getStoreObj(key) {
    try {
      return JSON.parse(localStorage.getItem(key)) || {};
    } catch {
      return {};
    }
  }

  // ─── Calculate attendance percentage ───
  function calcAttendancePercent(studentId, classId) {
    const sessions = getStore('ih01_sessions').filter(s => s.classId === classId);
    if (sessions.length === 0) return 100;
    const attendance = getStore('ih01_attendance');
    const attended = sessions.filter(s =>
      attendance.some(a => a.sessionId === s.id && a.studentId === studentId && a.status === 'present')
    );
    return Math.round((attended.length / sessions.length) * 100);
  }

  // ─── Predictive Risk Score ───
  function calculateRiskScore(studentId) {
    const classes = getStore('ih01_classes');
    let totalSessions = 0;
    let totalAttended = 0;
    const sessions = getStore('ih01_sessions');
    const attendance = getStore('ih01_attendance');

    classes.forEach(cls => {
      const classSessions = sessions.filter(s => s.classId === cls.id);
      totalSessions += classSessions.length;
      totalAttended += classSessions.filter(s =>
        attendance.some(a => a.sessionId === s.id && a.studentId === studentId && a.status === 'present')
      ).length;
    });

    if (totalSessions === 0) return { score: 0, level: 'safe', message: 'No sessions yet' };

    const percentage = (totalAttended / totalSessions) * 100;
    // Estimate with 20 more hypothetical classes
    const futureTotal = totalSessions + 20;
    const neededForSafety = Math.ceil(futureTotal * 0.75);
    const deficit = neededForSafety - totalAttended;

    if (percentage >= 85) {
      return { score: percentage, level: 'safe', message: `Excellent! ${Math.round(percentage)}% attendance. Keep it up! 🌟` };
    } else if (percentage >= 75) {
      return { score: percentage, level: 'warning', message: `${Math.round(percentage)}% attendance. You need ${deficit} more classes to stay safe. ⚠️` };
    } else {
      return { score: percentage, level: 'danger', message: `Critical! ${Math.round(percentage)}% attendance. Risk of falling below minimum. 🚨` };
    }
  }

  // ─── Debounce ───
  function debounce(fn, delay = 300) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  }

  return {
    showToast,
    getDistanceMeters,
    verifyGeofence,
    generateTOTP,
    verifyTOTP,
    formatDate,
    formatTime,
    formatDateTime,
    getToday,
    getDayName,
    getCurrentDayIndex,
    getTimeString,
    exportToPDF,
    exportToExcel,
    downloadFile,
    generateId,
    getStore,
    setStore,
    getStoreObj,
    calcAttendancePercent,
    calculateRiskScore,
    debounce
  };
})();
