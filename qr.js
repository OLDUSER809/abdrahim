/* ═══════════════════════════════════════════════════════
   SMART ATTENDANCE — QR Code System
   Dynamic TOTP QR generation + Camera scanning
   ═══════════════════════════════════════════════════════ */

const QRSystem = (() => {
  let refreshInterval = null;
  let countdownInterval = null;
  let currentSession = null;

  const QR_REFRESH_SECONDS = 10;

  // ─── Generate QR Session (Teacher) ───
  function startSession(classId, subject) {
    const session = {
      id: Utils.generateId(),
      classId: classId,
      subject: subject || 'General',
      date: Utils.getToday(),
      startTime: Utils.getTimeString(),
      secret: 'SEC_' + Utils.generateId(),
      active: true,
      createdAt: new Date().toISOString()
    };

    const sessions = Utils.getStore('ih01_sessions');
    sessions.push(session);
    Utils.setStore('ih01_sessions', sessions);
    currentSession = session;

    return session;
  }

  function stopSession() {
    if (!currentSession) return;
    currentSession.active = false;

    const sessions = Utils.getStore('ih01_sessions');
    const idx = sessions.findIndex(s => s.id === currentSession.id);
    if (idx >= 0) {
      sessions[idx].active = false;
      sessions[idx].endTime = Utils.getTimeString();
      Utils.setStore('ih01_sessions', sessions);
    }

    clearInterval(refreshInterval);
    clearInterval(countdownInterval);
    refreshInterval = null;
    countdownInterval = null;
    currentSession = null;
  }

  // ─── Render Dynamic QR Code (Refreshes every 10s) ───
  function renderDynamicQR(containerId, session) {
    const container = document.getElementById(containerId);
    if (!container) return;

    currentSession = session;
    let countdown = QR_REFRESH_SECONDS;

    function generateAndRender() {
      const hash = Utils.generateTOTP(session.secret, QR_REFRESH_SECONDS);
      const qrData = JSON.stringify({
        sid: session.id,
        cid: session.classId,
        h: hash,
        t: Math.floor(Date.now() / 1000)
      });

      container.innerHTML = `
        <div class="qr-container">
          <div class="qr-wrapper" id="qr-display">
            <div id="qr-canvas"></div>
          </div>
          <div class="qr-timer">
            <span>🔄 Refreshes in</span>
            <span class="countdown" id="qr-countdown">${QR_REFRESH_SECONDS}s</span>
          </div>
          <div class="qr-info">
            <span class="badge badge-success">● Live Session</span>
            <span style="font-size:0.82rem; color:var(--text-secondary); margin-left:8px">${session.subject}</span>
          </div>
        </div>
      `;

      // Render QR code
      const qrCanvas = document.getElementById('qr-canvas');
      if (qrCanvas && typeof QRCode !== 'undefined') {
        qrCanvas.innerHTML = '';
        new QRCode(qrCanvas, {
          text: qrData,
          width: 220,
          height: 220,
          colorDark: '#1a1a2e',
          colorLight: '#ffffff',
          correctLevel: QRCode.CorrectLevel.M
        });
      }

      // Pulse animation
      const display = document.getElementById('qr-display');
      if (display) {
        display.classList.add('qr-refreshing');
        setTimeout(() => display.classList.remove('qr-refreshing'), 500);
      }

      countdown = QR_REFRESH_SECONDS;
    }

    generateAndRender();

    // Refresh QR every 10 seconds
    clearInterval(refreshInterval);
    refreshInterval = setInterval(generateAndRender, QR_REFRESH_SECONDS * 1000);

    // Countdown timer
    clearInterval(countdownInterval);
    countdownInterval = setInterval(() => {
      countdown--;
      const el = document.getElementById('qr-countdown');
      if (el) {
        el.textContent = `${countdown}s`;
        el.className = 'countdown';
        if (countdown <= 3) el.classList.add('danger');
        else if (countdown <= 5) el.classList.add('warning');
      }
    }, 1000);
  }

  // ─── Scan QR Code (Student) ───
  function startScanner(onSuccess, onError) {
    const overlay = document.getElementById('scanner-overlay');
    if (overlay) overlay.classList.add('active');

    if (typeof Html5Qrcode === 'undefined') {
      Utils.showToast('QR Scanner library not loaded', 'error');
      if (onError) onError('Library not loaded');
      return;
    }

    const scanner = new Html5Qrcode('qr-reader');

    scanner.start(
      { facingMode: 'environment' },
      { fps: 10, qrbox: { width: 250, height: 250 } },
      (decodedText) => {
        scanner.stop().then(() => {
          if (overlay) overlay.classList.remove('active');
          processScannedCode(decodedText, onSuccess, onError);
        });
      },
      () => {} // Ignore scan failures
    ).catch(err => {
      if (overlay) overlay.classList.remove('active');
      // Fallback: Manual code entry
      promptManualEntry(onSuccess, onError);
    });

    // Close button
    const closeBtn = document.getElementById('scanner-close');
    if (closeBtn) {
      closeBtn.onclick = () => {
        scanner.stop().catch(() => {});
        if (overlay) overlay.classList.remove('active');
      };
    }
  }

  function promptManualEntry(onSuccess, onError) {
    // For demo: simulate a successful scan
    Utils.showToast('Camera not available — using demo mode', 'info');
    
    // Find an active session to simulate
    const sessions = Utils.getStore('ih01_sessions');
    const activeSession = sessions.find(s => s.active);
    
    if (activeSession) {
      const hash = Utils.generateTOTP(activeSession.secret, QR_REFRESH_SECONDS);
      const mockQR = JSON.stringify({
        sid: activeSession.id,
        cid: activeSession.classId,
        h: hash,
        t: Math.floor(Date.now() / 1000)
      });
      processScannedCode(mockQR, onSuccess, onError);
    } else {
      // Create a demo session and mark attendance
      simulateDemoScan(onSuccess, onError);
    }
  }

  function simulateDemoScan(onSuccess, onError) {
    const session = App.getSession();
    if (!session) return;

    // Find a session for today or create one
    const classes = Utils.getStore('ih01_classes');
    const studentClass = classes.find(c => c.id === session.classId);
    if (!studentClass) {
      if (onError) onError('No class found');
      return;
    }

    const allSessions = Utils.getStore('ih01_sessions');
    let todaySession = allSessions.find(s => s.classId === studentClass.id && s.date === Utils.getToday() && s.active);
    
    if (!todaySession) {
      // Create a demo session
      todaySession = {
        id: Utils.generateId(),
        classId: studentClass.id,
        date: Utils.getToday(),
        startTime: Utils.getTimeString(),
        subject: 'Demo Session',
        secret: 'demo_' + Utils.generateId(),
        active: true,
        createdAt: new Date().toISOString()
      };
      allSessions.push(todaySession);
      Utils.setStore('ih01_sessions', allSessions);
    }

    markAttendance(todaySession.id, session.id, onSuccess, onError);
  }

  async function processScannedCode(decodedText, onSuccess, onError) {
    try {
      const data = JSON.parse(decodedText);
      const { sid, cid, h } = data;

      // Find session
      const sessions = Utils.getStore('ih01_sessions');
      const session = sessions.find(s => s.id === sid);

      if (!session) {
        Utils.showToast('Invalid QR code — session not found', 'error');
        if (onError) onError('Session not found');
        return;
      }

      if (!session.active) {
        Utils.showToast('This session has ended', 'warning');
        if (onError) onError('Session ended');
        return;
      }

      // Verify TOTP hash
      const isValid = Utils.verifyTOTP(session.secret, h, QR_REFRESH_SECONDS);
      if (!isValid) {
        Utils.showToast('QR code expired! Please scan the latest code.', 'error');
        if (onError) onError('Code expired');
        return;
      }

      // Get current student
      const currentUser = App.getSession();
      if (!currentUser || currentUser.role !== 'student') {
        Utils.showToast('Please log in as a student', 'error');
        return;
      }

      // Geofence verification
      const classInfo = Utils.getStore('ih01_classes').find(c => c.id === cid);
      let geoVerified = false;
      if (classInfo && classInfo.geoLat) {
        const geoResult = await Utils.verifyGeofence(classInfo.geoLat, classInfo.geoLon);
        geoVerified = geoResult.verified;
        if (!geoResult.verified) {
          Utils.showToast(geoResult.message, 'warning');
        }
      }

      markAttendance(sid, currentUser.id, onSuccess, onError, geoVerified);

    } catch (err) {
      Utils.showToast('Invalid QR code format', 'error');
      if (onError) onError('Parse error');
    }
  }

  function markAttendance(sessionId, studentId, onSuccess, onError, geoVerified = true) {
    const attendance = Utils.getStore('ih01_attendance');

    // Check duplicate
    const existing = attendance.find(a => a.sessionId === sessionId && a.studentId === studentId);
    if (existing) {
      Utils.showToast('Attendance already marked for this session!', 'warning');
      if (onSuccess) onSuccess({ duplicate: true });
      return;
    }

    // Determine status (late if > 10 min after session start)
    const sessions = Utils.getStore('ih01_sessions');
    const session = sessions.find(s => s.id === sessionId);
    let status = 'present';
    if (session) {
      const [sh, sm] = session.startTime.split(':').map(Number);
      const now = new Date();
      const sessionStart = new Date();
      sessionStart.setHours(sh, sm, 0);
      if ((now - sessionStart) > 10 * 60 * 1000) {
        status = 'late';
      }
    }

    const record = {
      sessionId: sessionId,
      studentId: studentId,
      timestamp: new Date().toISOString(),
      status: status,
      verified: true,
      geoVerified: geoVerified
    };

    attendance.push(record);
    Utils.setStore('ih01_attendance', attendance);

    // Update gamification
    updateGamification(studentId);

    Utils.showToast(
      status === 'late' ? 'Attendance marked as LATE ⏰' : 'Attendance marked successfully! ✅',
      status === 'late' ? 'warning' : 'success'
    );

    if (onSuccess) onSuccess(record);
  }

  function updateGamification(studentId) {
    const gamification = Utils.getStore('ih01_gamification');
    let gam = gamification.find(g => g.studentId === studentId);

    if (!gam) {
      gam = { studentId, xp: 0, streak: 0, maxStreak: 0, badges: [], lastAttendance: '' };
      gamification.push(gam);
    }

    // Add XP
    gam.xp += 10;

    // Update streak
    const today = Utils.getToday();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    if (gam.lastAttendance === yesterdayStr || gam.lastAttendance === today) {
      if (gam.lastAttendance !== today) {
        gam.streak++;
      }
    } else {
      gam.streak = 1;
    }

    gam.lastAttendance = today;
    gam.maxStreak = Math.max(gam.maxStreak, gam.streak);

    // Check new badges
    if (gam.streak >= 3 && !gam.badges.includes('three_day_streak')) gam.badges.push('three_day_streak');
    if (gam.streak >= 7 && !gam.badges.includes('week_warrior')) gam.badges.push('week_warrior');
    if (gam.streak >= 14 && !gam.badges.includes('two_week_legend')) gam.badges.push('two_week_legend');
    if (gam.xp >= 100 && !gam.badges.includes('first_hundred')) gam.badges.push('first_hundred');
    if (gam.xp >= 500 && !gam.badges.includes('xp_master')) gam.badges.push('xp_master');

    // Streak bonus XP
    if (gam.streak >= 7) gam.xp += 5;
    if (gam.streak >= 14) gam.xp += 10;

    const idx = gamification.findIndex(g => g.studentId === studentId);
    if (idx >= 0) gamification[idx] = gam;
    Utils.setStore('ih01_gamification', gamification);
  }

  // ─── Get attendance for a session ───
  function getSessionAttendance(sessionId) {
    return Utils.getStore('ih01_attendance').filter(a => a.sessionId === sessionId);
  }

  function getStudentAttendance(studentId) {
    return Utils.getStore('ih01_attendance').filter(a => a.studentId === studentId);
  }

  return {
    startSession,
    stopSession,
    renderDynamicQR,
    startScanner,
    markAttendance,
    simulateDemoScan,
    getSessionAttendance,
    getStudentAttendance,
    getCurrentSession: () => currentSession
  };
})();
