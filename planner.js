/* ═══════════════════════════════════════════════════════
   SMART ATTENDANCE — AI Study Buddy, Lab Alerts & Exam Planner
   Personalized tasks, pre-lab morning alerts, 10-day exam countdown & customized study scheduler
   ═══════════════════════════════════════════════════════ */

const Planner = (() => {

  // ─── Task Templates (Knowledge Base) ───
  const TASK_TEMPLATES = {
    'Data Structures': [
      { task: 'Practice linked list reversal problems', type: 'practice', duration: '30 min' },
      { task: 'Revise tree traversal algorithms (BFS, DFS)', type: 'revision', duration: '25 min' },
      { task: 'Solve 3 stack/queue problems on LeetCode', type: 'practice', duration: '45 min' },
      { task: 'Read about AVL trees and red-black trees', type: 'reading', duration: '30 min' }
    ],
    'Mathematics-II': [
      { task: 'Practice integration by parts (5 problems)', type: 'practice', duration: '35 min' },
      { task: 'Revise Laplace transform formulas', type: 'revision', duration: '20 min' },
      { task: 'Solve differential equations worksheet', type: 'practice', duration: '40 min' }
    ],
    'Database Systems': [
      { task: 'Practice SQL JOIN queries (inner, outer, cross)', type: 'practice', duration: '30 min' },
      { task: 'Revise normalization forms (1NF to BCNF)', type: 'revision', duration: '25 min' },
      { task: 'Design an ER diagram for a library system', type: 'practice', duration: '35 min' }
    ],
    'Operating Systems': [
      { task: 'Solve CPU scheduling problems (SJF, RR)', type: 'practice', duration: '35 min' },
      { task: 'Revise memory management (paging, segmentation)', type: 'revision', duration: '25 min' },
      { task: 'Read about deadlock detection algorithms', type: 'reading', duration: '30 min' }
    ],
    'Computer Networks': [
      { task: 'Practice subnetting and CIDR calculations', type: 'practice', duration: '30 min' },
      { task: 'Revise TCP/IP protocol stack layers', type: 'revision', duration: '20 min' },
      { task: 'Read about DNS resolution and HTTP/2', type: 'reading', duration: '25 min' }
    ]
  };

  const GENERAL_TASKS = [
    { task: 'Review yesterday\'s lecture notes', type: 'revision', duration: '20 min' },
    { task: 'Update your study flashcards', type: 'revision', duration: '15 min' },
    { task: 'Practice coding on HackerRank', type: 'practice', duration: '30 min' }
  ];

  // ─── ⏳ 10-Day Exam Countdown Engine ───
  function getExamCountdownAlert() {
    const nextExam = {
      subject: 'Data Structures & Algorithms',
      examDate: '2026-08-18', // 8 days from today
      code: 'CS401'
    };

    const today = new Date();
    const target = new Date(nextExam.examDate);
    const diffDays = Math.ceil((target - today) / (1000 * 60 * 60 * 24));

    return {
      isApproaching: diffDays <= 10 && diffDays >= 0,
      daysLeft: diffDays,
      exam: nextExam,
      message: `⏳ Semester Exam Countdown: Only ${diffDays} Days Left for ${nextExam.subject}! (${nextExam.examDate})`
    };
  }

  // ─── 📅 Custom Student Exam Schedule Generator (User Input Driven) ───
  function generateCustomExamPlan(dailyHours = 4, studyRhythm = 'evening') {
    const countdown = getExamCountdownAlert();

    const exams = [
      { subject: 'Data Structures', date: '2026-08-18', daysToGo: 8, priority: 'Critical (High Arrear Risk)' },
      { subject: 'Mathematics-II', date: '2026-08-20', daysToGo: 10, priority: 'High' },
      { subject: 'Database Systems', date: '2026-08-22', daysToGo: 12, priority: 'Normal' },
      { subject: 'Operating Systems', date: '2026-08-25', daysToGo: 15, priority: 'Normal' },
      { subject: 'Computer Networks', date: '2026-08-27', daysToGo: 17, priority: 'Normal' }
    ];

    // Calculate time allocations based on user input daily hours
    const allocatedSlots = [];
    if (studyRhythm === 'morning') {
      allocatedSlots.push({ slot: '06:00 AM - 08:00 AM', activity: 'High-Priority Unit Concept Revision' });
      if (dailyHours >= 4) allocatedSlots.push({ slot: '09:00 AM - 11:00 AM', activity: 'Solving Previous 5-Year Question Papers' });
      if (dailyHours >= 6) allocatedSlots.push({ slot: '04:00 PM - 06:00 PM', activity: 'Formulae, Diagrams & Mock Test' });
    } else {
      allocatedSlots.push({ slot: '04:00 PM - 06:00 PM', activity: 'High-Priority Unit Concept Revision' });
      if (dailyHours >= 4) allocatedSlots.push({ slot: '07:00 PM - 09:00 PM', activity: 'Solving Previous 5-Year Question Papers' });
      if (dailyHours >= 6) allocatedSlots.push({ slot: '09:30 PM - 11:30 PM', activity: 'Formulae, Diagrams & Mock Test' });
    }

    return {
      dailyHours,
      studyRhythm,
      countdown,
      exams,
      allocatedSlots
    };
  }

  // ─── 🥼 Morning Pre-Lab Packing Alert Engine ───
  function checkLabDayAlerts(classId) {
    const todaySchedule = Timetable.getTodaySchedule(classId);
    const labSessions = todaySchedule.filter(p => p.type === 'class' && (p.room.toLowerCase().includes('lab') || p.subject.toLowerCase().includes('lab')));

    if (labSessions.length > 0) {
      const labNames = labSessions.map(l => l.subject || 'Practical Lab').join(', ');
      return {
        hasLab: true,
        labs: labSessions,
        message: `🌅 Morning Pre-Lab Reminder: ${labNames} scheduled today in ${labSessions[0].room}.`,
        subtext: '🚫 Mobile phones are restricted inside lab premises! Complete your gear packing BEFORE leaving for campus.',
        checklist: [
          { item: '🥼 Lab Coat (Required at Entrance)', mandatory: true, icon: '🥼' },
          { item: '📖 Observation Notebook & Pen', mandatory: true, icon: '📖' },
          { item: '📐 Completed Experiment Record Manual', mandatory: true, icon: '📐' }
        ]
      };
    }

    return { hasLab: false, checklist: [] };
  }

  // ─── ⚠️ Arrear Risk Assessment Engine ───
  function calculateArrearRisk(studentId) {
    const attendancePct = Utils.calcAttendancePercent(studentId, 'CLS001');

    const internalMarks = Utils.getStoreObj('ih01_internal_marks')[studentId] || {
      'Data Structures': 42,
      'Mathematics-II': 48,
      'Database Systems': 78,
      'Operating Systems': 65,
      'Computer Networks': 58
    };

    const lowMarkSubjects = Object.entries(internalMarks).filter(([subj, mark]) => mark < 50);
    const avgInternal = Math.round(Object.values(internalMarks).reduce((a, b) => a + b, 0) / Object.keys(internalMarks).length);

    let riskLevel = 'low';
    let title = 'Safe & On Track 🌟';
    let recommendations = [];

    if (attendancePct < 75 && lowMarkSubjects.length > 0) {
      riskLevel = 'critical';
      title = '🚨 CRITICAL ARREAR RISK ALERT';
      recommendations = [
        `Attendance is at ${attendancePct}% (< 75% cutoff)`,
        `Low internal marks in ${lowMarkSubjects.map(([s]) => s).join(', ')}`,
        'Action: Meet HOD immediately & attend mandatory remedial sessions'
      ];
    } else if (attendancePct < 75 || lowMarkSubjects.length > 0) {
      riskLevel = 'high';
      title = '⚠️ HIGH ARREAR RISK WARNING';
      recommendations = [
        attendancePct < 75 ? `Attendance is below 75% (${attendancePct}%)` : `Internal marks low in ${lowMarkSubjects.map(([s]) => s).join(', ')}`,
        'Action: Prioritize attendances and revise low-score units before semester exams'
      ];
    } else if (avgInternal < 60) {
      riskLevel = 'moderate';
      title = '⚡ Moderate Academic Risk';
      recommendations = ['Internal average is 58%. Extra revision recommended.'];
    }

    return {
      attendancePct,
      avgInternal,
      internalMarks,
      lowMarkSubjects,
      riskLevel,
      title,
      recommendations
    };
  }

  function generateSuggestions(studentId, classId) {
    const attendance = Utils.getStore('ih01_attendance');
    const sessions = Utils.getStore('ih01_sessions');
    const timetable = Timetable.getTimetableForClass(classId);

    const subjectAttendance = {};
    const allSubjects = new Set();

    Object.values(timetable).forEach(daySchedule => {
      daySchedule.forEach(p => {
        if (p.type === 'class' && p.subject) allSubjects.add(p.subject);
      });
    });

    allSubjects.forEach(subject => {
      const subjectSessions = sessions.filter(s => s.classId === classId && s.subject === subject);
      const attended = subjectSessions.filter(s =>
        attendance.some(a => a.sessionId === s.id && a.studentId === studentId && a.status === 'present')
      );
      subjectAttendance[subject] = {
        total: subjectSessions.length,
        attended: attended.length,
        percent: subjectSessions.length > 0 ? Math.round((attended.length / subjectSessions.length) * 100) : 100
      };
    });

    const sortedSubjects = Object.entries(subjectAttendance)
      .sort((a, b) => a[1].percent - b[1].percent)
      .map(([subject]) => subject);

    const freePeriods = Timetable.getFreePeriods(classId);
    const suggestions = [];

    freePeriods.forEach((period, idx) => {
      const targetSubject = sortedSubjects[idx % sortedSubjects.length] || sortedSubjects[0];
      const templates = TASK_TEMPLATES[targetSubject] || GENERAL_TASKS;
      const task = templates[Math.floor(Math.random() * templates.length)];

      suggestions.push({
        period: `${period.time} - ${period.endTime}`,
        subject: targetSubject,
        attendancePercent: subjectAttendance[targetSubject]?.percent || 0,
        ...task,
        reason: subjectAttendance[targetSubject]?.percent < 80
          ? `Low attendance (${subjectAttendance[targetSubject]?.percent}%) — needs focus`
          : 'Recommended for continuous improvement'
      });
    });

    return suggestions;
  }

  function generateDailyPlanner(studentId, classId) {
    const schedule = Timetable.getTodaySchedule(classId);
    const suggestions = generateSuggestions(studentId, classId);
    const planner = [];
    let suggestionIdx = 0;

    schedule.forEach(period => {
      if (period.type === 'class') {
        planner.push({
          time: `${period.time} - ${period.endTime}`,
          title: period.subject,
          type: 'class',
          room: period.room,
          icon: '📚',
          done: false
        });
      } else if (period.type === 'lunch') {
        planner.push({
          time: `${period.time} - ${period.endTime}`,
          title: 'Lunch Break',
          type: 'lunch',
          room: '',
          icon: '🍽️',
          done: false
        });
      } else if (period.type === 'free' && suggestionIdx < suggestions.length) {
        const sug = suggestions[suggestionIdx++];
        planner.push({
          time: `${period.time} - ${period.endTime}`,
          title: sug.task,
          type: 'study',
          subject: sug.subject,
          taskType: sug.type,
          icon: '🧠',
          done: false
        });
      } else {
        planner.push({
          time: `${period.time} - ${period.endTime}`,
          title: 'Free Period — Self-Study',
          type: 'free',
          icon: '🟢',
          done: false
        });
      }
    });

    return planner;
  }

  function renderStudyBuddy(containerId, studentId, classId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const suggestions = generateSuggestions(studentId, classId);
    container.innerHTML = `
      <div class="study-buddy">
        <div class="study-buddy-header">
          <span>🧠</span>
          <span class="study-buddy-title">AI Study Buddy</span>
        </div>
        ${suggestions.map(s => `
          <div class="suggestion-card">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
              <span class="suggestion-subject">${s.subject}</span>
              <span class="task-type-badge ${s.type}">${s.type}</span>
            </div>
            <div class="suggestion-task">${s.task}</div>
            <div style="display:flex; justify-content:space-between; margin-top:6px;">
              <span class="suggestion-duration">⏱️ ${s.duration} • 📍 ${s.period}</span>
              <span style="font-size:0.72rem; color:var(--text-tertiary);">${s.reason}</span>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderPlanner(containerId, studentId, classId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const planner = generateDailyPlanner(studentId, classId);
    const savedPlanner = Utils.getStore('ih01_planner_state');

    container.innerHTML = planner.map((item, idx) => {
      const saved = savedPlanner.find(s => s.idx === idx && s.date === Utils.getToday());
      const isDone = saved ? saved.done : false;

      return `
        <div class="planner-task ${isDone ? 'completed' : ''}" onclick="Planner.toggleTask(${idx}, '${containerId}', '${studentId}', '${classId}')">
          <div class="task-checkbox">${isDone ? '✓' : ''}</div>
          <span style="font-size:1.2rem;">${item.icon}</span>
          <div class="task-info">
            <div class="task-name">${item.title}</div>
            <div class="task-meta">${item.time}${item.room ? ' • ' + item.room : ''}${item.subject ? ' • ' + item.subject : ''}</div>
          </div>
        </div>
      `;
    }).join('');
  }

  function toggleTask(idx, containerId, studentId, classId) {
    const saved = Utils.getStore('ih01_planner_state');
    const existing = saved.findIndex(s => s.idx === idx && s.date === Utils.getToday());

    if (existing >= 0) saved[existing].done = !saved[existing].done;
    else saved.push({ idx, date: Utils.getToday(), done: true });

    Utils.setStore('ih01_planner_state', saved);
    renderPlanner(containerId, studentId, classId);
  }

  return {
    getExamCountdownAlert,
    generateCustomExamPlan,
    checkLabDayAlerts,
    calculateArrearRisk,
    generateSuggestions,
    generateDailyPlanner,
    renderStudyBuddy,
    renderPlanner,
    toggleTask,
    TASK_TEMPLATES
  };
})();
