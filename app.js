/* ═══════════════════════════════════════════════════════
   SMART ATTENDANCE — Core App Logic & Data Seeding
   Auth, Data Persistence, Faculty Role, Fees & Scholarship
   ═══════════════════════════════════════════════════════ */

const App = (() => {
  const SESSION_KEY = 'ih01_session';

  // ─── Demo Data Seeding ───
  function seedDemoData() {
    if (localStorage.getItem('ih01_seeded_v2')) return;

    // Faculty / Dean (Admin level view for Fees & Scholarships)
    const faculty = [
      { id: 'FAC001', name: 'Dr. Ramesh Sundaram', email: 'faculty@edu.in', password: 'faculty123', role: 'faculty', designation: 'Dean of Academics & Finance', avatar: 'RS' }
    ];

    // Teachers
    const teachers = [
      { id: 'T001', name: 'Prof. Sharma', email: 'teacher@edu.in', password: 'teacher123', role: 'teacher', department: 'Computer Science', avatar: 'PS' },
      { id: 'T002', name: 'Prof. Gupta', email: 'gupta@edu.in', password: 'teacher123', role: 'teacher', department: 'Mathematics', avatar: 'PG' }
    ];

    // Students with Fee Status & Scholarship Details
    const students = [
      {
        id: 'S001', name: 'Arjun Kumar', email: 'student@edu.in', password: 'student123', role: 'student', classId: 'CLS001', rollNo: 'CS2024001', avatar: 'AK',
        feeStatus: { status: 'Paid', totalFees: 85000, paidAmount: 85000, dueAmount: 0, dueDate: '2026-09-15' },
        scholarship: { hasScholarship: true, name: 'National Merit Excellence Fellowship', amount: 45000, status: 'Active (Granted)' }
      },
      {
        id: 'S002', name: 'Priya Singh', email: 'priya@edu.in', password: 'student123', role: 'student', classId: 'CLS001', rollNo: 'CS2024002', avatar: 'PS',
        feeStatus: { status: 'Pending', totalFees: 85000, paidAmount: 50000, dueAmount: 35000, dueDate: '2026-08-30' },
        scholarship: { hasScholarship: true, name: 'Pragati Women Tech Scholarship', amount: 30000, status: 'Active (Granted)' }
      },
      {
        id: 'S003', name: 'Rahul Verma', email: 'rahul@edu.in', password: 'student123', role: 'student', classId: 'CLS001', rollNo: 'CS2024003', avatar: 'RV',
        feeStatus: { status: 'Overdue', totalFees: 85000, paidAmount: 20000, dueAmount: 65000, dueDate: '2026-08-01' },
        scholarship: { hasScholarship: false, name: 'N/A', amount: 0, status: 'Not Applicable' }
      },
      {
        id: 'S004', name: 'Sneha Patel', email: 'sneha@edu.in', password: 'student123', role: 'student', classId: 'CLS002', rollNo: 'CS2024004', avatar: 'SP',
        feeStatus: { status: 'Paid', totalFees: 85000, paidAmount: 85000, dueAmount: 0, dueDate: '2026-09-15' },
        scholarship: { hasScholarship: true, name: 'State Post-Matric Scholarship', amount: 25000, status: 'Active (Granted)' }
      },
      {
        id: 'S005', name: 'Amit Joshi', email: 'amit@edu.in', password: 'student123', role: 'student', classId: 'CLS002', rollNo: 'CS2024005', avatar: 'AJ',
        feeStatus: { status: 'Pending', totalFees: 85000, paidAmount: 40000, dueAmount: 45000, dueDate: '2026-08-25' },
        scholarship: { hasScholarship: false, name: 'N/A', amount: 0, status: 'Not Applicable' }
      }
    ];

    // Classes
    const classes = [
      { id: 'CLS001', name: 'CS-A (Section A)', subject: 'Computer Science', teacherId: 'T001', semester: '4th', geoLat: 12.9716, geoLon: 77.5946 },
      { id: 'CLS002', name: 'CS-B (Section B)', subject: 'Computer Science', teacherId: 'T001', semester: '4th', geoLat: 12.9716, geoLon: 77.5946 },
      { id: 'CLS003', name: 'Math-101', subject: 'Mathematics', teacherId: 'T002', semester: '4th', geoLat: 12.9716, geoLon: 77.5946 }
    ];

    // Timetable
    const timetables = {
      'CLS001': {
        Monday:    [{ time: '09:00', endTime: '10:00', subject: 'Data Structures', room: 'Room 101', type: 'class' }, { time: '10:00', endTime: '11:00', subject: 'Mathematics-II', room: 'Room 202', type: 'class' }, { time: '11:00', endTime: '12:00', subject: '', room: '', type: 'free' }, { time: '12:00', endTime: '13:00', subject: 'Database Systems Lab', room: 'Computer Lab 1', type: 'class' }, { time: '13:00', endTime: '14:00', subject: 'Lunch Break', room: '', type: 'lunch' }, { time: '14:00', endTime: '15:00', subject: 'Operating Systems', room: 'Room 301', type: 'class' }, { time: '15:00', endTime: '16:00', subject: 'Computer Networks', room: 'Room 102', type: 'class' }],
        Tuesday:   [{ time: '09:00', endTime: '10:00', subject: 'Computer Networks', room: 'Room 102', type: 'class' }, { time: '10:00', endTime: '11:00', subject: '', room: '', type: 'free' }, { time: '11:00', endTime: '12:00', subject: 'Data Structures Lab', room: 'Hardware Lab 2', type: 'class' }, { time: '12:00', endTime: '13:00', subject: 'Mathematics-II', room: 'Room 202', type: 'class' }, { time: '13:00', endTime: '14:00', subject: 'Lunch Break', room: '', type: 'lunch' }, { time: '14:00', endTime: '15:00', subject: '', room: '', type: 'free' }, { time: '15:00', endTime: '16:00', subject: 'Database Systems', room: 'Room 301', type: 'class' }],
        Wednesday: [{ time: '09:00', endTime: '10:00', subject: 'Operating Systems', room: 'Room 301', type: 'class' }, { time: '10:00', endTime: '11:00', subject: 'Data Structures', room: 'Room 101', type: 'class' }, { time: '11:00', endTime: '12:00', subject: 'Computer Networks', room: 'Lab 3', type: 'class' }, { time: '12:00', endTime: '13:00', subject: '', room: '', type: 'free' }, { time: '13:00', endTime: '14:00', subject: 'Lunch Break', room: '', type: 'lunch' }, { time: '14:00', endTime: '15:00', subject: 'Mathematics-II', room: 'Room 202', type: 'class' }, { time: '15:00', endTime: '16:00', subject: '', room: '', type: 'free' }],
        Thursday:  [{ time: '09:00', endTime: '10:00', subject: '', room: '', type: 'free' }, { time: '10:00', endTime: '11:00', subject: 'Database Systems', room: 'Lab 1', type: 'class' }, { time: '11:00', endTime: '12:00', subject: 'Operating Systems', room: 'Room 301', type: 'class' }, { time: '12:00', endTime: '13:00', subject: 'Data Structures', room: 'Room 101', type: 'class' }, { time: '13:00', endTime: '14:00', subject: 'Lunch Break', room: '', type: 'lunch' }, { time: '14:00', endTime: '15:00', subject: 'Computer Networks', room: 'Room 102', type: 'class' }, { time: '15:00', endTime: '16:00', subject: 'Mathematics-II', room: 'Room 202', type: 'class' }],
        Friday:    [{ time: '09:00', endTime: '10:00', subject: 'Mathematics-II', room: 'Room 202', type: 'class' }, { time: '10:00', endTime: '11:00', subject: 'Operating Systems', room: 'Room 301', type: 'class' }, { time: '11:00', endTime: '12:00', subject: '', room: '', type: 'free' }, { time: '12:00', endTime: '13:00', subject: 'Database Systems', room: 'Lab 1', type: 'class' }, { time: '13:00', endTime: '14:00', subject: 'Lunch Break', room: '', type: 'lunch' }, { time: '14:00', endTime: '15:00', subject: 'Data Structures', room: 'Lab 2', type: 'class' }, { time: '15:00', endTime: '16:00', subject: '', room: '', type: 'free' }],
        Saturday:  [{ time: '09:00', endTime: '10:00', subject: 'Data Structures', room: 'Room 101', type: 'class' }, { time: '10:00', endTime: '11:00', subject: 'Mathematics-II', room: 'Room 202', type: 'class' }, { time: '11:00', endTime: '12:00', subject: '', room: '', type: 'free' }, { time: '12:00', endTime: '13:00', subject: '', room: '', type: 'free' }]
      }
    };

    // Historical attendance sessions
    const sessions = [];
    const attendance = [];
    const today = new Date();

    for (let d = 14; d >= 0; d--) {
      const date = new Date(today);
      date.setDate(date.getDate() - d);
      const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
      if (dayName === 'Sunday') continue;

      classes.forEach(cls => {
        const tt = timetables[cls.id];
        if (!tt || !tt[dayName]) return;

        const classPeriods = tt[dayName].filter(p => p.type === 'class');
        classPeriods.forEach((period, idx) => {
          const sessionId = `SES_${cls.id}_${date.toISOString().split('T')[0]}_${idx}`;
          sessions.push({
            id: sessionId,
            classId: cls.id,
            date: date.toISOString().split('T')[0],
            startTime: period.time,
            endTime: period.endTime,
            subject: period.subject,
            secret: `secret_${sessionId}`,
            active: false,
            createdAt: date.toISOString()
          });

          const classStudents = students.filter(s => s.classId === cls.id);
          classStudents.forEach(student => {
            const isPresent = Math.random() > 0.15;
            attendance.push({
              sessionId: sessionId,
              studentId: student.id,
              timestamp: date.toISOString(),
              status: isPresent ? 'present' : 'absent',
              verified: true,
              geoVerified: isPresent
            });
          });
        });
      });
    }

    const gamification = students.map(s => ({
      studentId: s.id,
      xp: 450,
      streak: 5,
      maxStreak: 8,
      badges: ['three_day_streak', 'week_warrior', 'first_hundred'],
      lastAttendance: today.toISOString().split('T')[0]
    }));

    Utils.setStore('ih01_users', [...faculty, ...teachers, ...students]);
    Utils.setStore('ih01_classes', classes);
    Utils.setStore('ih01_sessions', sessions);
    Utils.setStore('ih01_attendance', attendance);
    Utils.setStore('ih01_timetables', timetables);
    Utils.setStore('ih01_gamification', gamification);

    localStorage.setItem('ih01_seeded_v2', 'true');
    console.log('✅ IH-01 Seeded V2 with Faculty, Fees & Scholarship Data');
  }

  // ─── Registration for New Students ───
  function registerStudent(studentData) {
    const users = Utils.getStore('ih01_users');
    if (users.some(u => u.email === studentData.email)) {
      return { success: false, message: 'Email already registered' };
    }

    const newStudent = {
      id: 'S_' + Utils.generateId(),
      name: studentData.name,
      email: studentData.email,
      password: studentData.password,
      role: 'student',
      classId: studentData.classId || 'CLS001',
      rollNo: studentData.rollNo || 'CS2024' + Math.floor(100 + Math.random() * 900),
      avatar: studentData.name.split(' ').map(n => n[0]).join('').toUpperCase(),
      feeStatus: {
        status: studentData.feeStatus || 'Paid',
        totalFees: 85000,
        paidAmount: studentData.feeStatus === 'Paid' ? 85000 : 40000,
        dueAmount: studentData.feeStatus === 'Paid' ? 0 : 45000,
        dueDate: '2026-09-15'
      },
      scholarship: {
        hasScholarship: !!studentData.scholarshipName,
        name: studentData.scholarshipName || 'N/A',
        amount: studentData.scholarshipName ? 35000 : 0,
        status: studentData.scholarshipName ? 'Active (Granted)' : 'Not Applicable'
      }
    };

    users.push(newStudent);
    Utils.setStore('ih01_users', users);

    // Initialize Gamification
    const gam = Utils.getStore('ih01_gamification');
    gam.push({
      studentId: newStudent.id,
      xp: 0,
      streak: 0,
      maxStreak: 0,
      badges: [],
      lastAttendance: ''
    });
    Utils.setStore('ih01_gamification', gam);

    return login(studentData.email, studentData.password);
  }

  // ─── Login System (Fetches User Info & Details) ───
  function login(email, password) {
    const users = Utils.getStore('ih01_users');
    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
      const session = { ...user, loginAt: new Date().toISOString() };
      delete session.password;
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      return { success: true, user: session };
    }
    return { success: false, message: 'Invalid email or password' };
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
    window.location.href = 'index.html';
  }

  function getSession() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY));
    } catch {
      return null;
    }
  }

  function requireAuth(role) {
    const session = getSession();
    if (!session) {
      window.location.href = 'index.html';
      return null;
    }
    if (role && session.role !== role) {
      window.location.href = 'index.html';
      return null;
    }
    return session;
  }

  function initTheme() {
    const saved = localStorage.getItem('ih01_theme');
    if (saved) {
      document.documentElement.setAttribute('data-theme', saved);
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
    updateThemeIcon();
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('ih01_theme', next);
    updateThemeIcon();
  }

  function updateThemeIcon() {
    const btn = document.querySelector('.theme-toggle');
    if (btn) {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      btn.textContent = isDark ? '☀️' : '🌙';
    }
  }

  function initSidebar(user) {
    const userInfo = document.querySelector('.sidebar-user-info');
    if (userInfo) {
      userInfo.querySelector('.name').textContent = user.name;
      userInfo.querySelector('.email').textContent = user.email;
    }
    const avatar = document.querySelector('.sidebar-avatar');
    if (avatar) avatar.textContent = user.avatar || user.name.split(' ').map(n => n[0]).join('');
  }

  function setActiveNav(sectionId) {
    document.querySelectorAll('.sidebar-nav a, .sidebar-nav button').forEach(el => el.classList.remove('active'));
    const activeEl = document.querySelector(`[data-section="${sectionId}"]`);
    if (activeEl) activeEl.classList.add('active');

    document.querySelectorAll('.dashboard-section').forEach(s => s.classList.remove('active'));
    const section = document.getElementById(sectionId);
    if (section) section.classList.add('active');
  }

  function init() {
    seedDemoData();
    initTheme();
  }

  return {
    init,
    seedDemoData,
    login,
    registerStudent,
    logout,
    getSession,
    requireAuth,
    initTheme,
    toggleTheme,
    initSidebar,
    setActiveNav
  };
})();

document.addEventListener('DOMContentLoaded', () => App.init());
