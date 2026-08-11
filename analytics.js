/* ═══════════════════════════════════════════════════════
   SMART ATTENDANCE — Analytics Engine
   Charts, statistics, trends, risk scoring
   ═══════════════════════════════════════════════════════ */

const Analytics = (() => {

  // ─── Overall Statistics ───
  function getOverallStats() {
    const sessions = Utils.getStore('ih01_sessions');
    const attendance = Utils.getStore('ih01_attendance');
    const users = Utils.getStore('ih01_users');
    const students = users.filter(u => u.role === 'student');

    const totalSessions = sessions.length;
    const totalRecords = attendance.length;
    const presentCount = attendance.filter(a => a.status === 'present' || a.status === 'late').length;
    const absentCount = attendance.filter(a => a.status === 'absent').length;
    const lateCount = attendance.filter(a => a.status === 'late').length;

    const overallPercentage = totalRecords > 0 ? Math.round((presentCount / totalRecords) * 100) : 0;

    return {
      totalStudents: students.length,
      totalSessions,
      totalRecords,
      presentCount,
      absentCount,
      lateCount,
      overallPercentage
    };
  }

  // ─── Daily Attendance Trend ───
  function getDailyTrend(days = 15) {
    const sessions = Utils.getStore('ih01_sessions');
    const attendance = Utils.getStore('ih01_attendance');

    const today = new Date();
    const labels = [];
    const presentData = [];
    const absentData = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });

      labels.push(`${dayName} ${date.getDate()}`);

      const daySessions = sessions.filter(s => s.date === dateStr);
      const daySessionIds = daySessions.map(s => s.id);
      const dayAttendance = attendance.filter(a => daySessionIds.includes(a.sessionId));

      const present = dayAttendance.filter(a => a.status === 'present' || a.status === 'late').length;
      const absent = dayAttendance.filter(a => a.status === 'absent').length;

      presentData.push(present);
      absentData.push(absent);
    }

    return { labels, presentData, absentData };
  }

  // ─── Student-wise Attendance ───
  function getStudentWiseAttendance() {
    const users = Utils.getStore('ih01_users').filter(u => u.role === 'student');
    const sessions = Utils.getStore('ih01_sessions');
    const attendance = Utils.getStore('ih01_attendance');

    return users.map(student => {
      const studentAttendance = attendance.filter(a => a.studentId === student.id);
      const present = studentAttendance.filter(a => a.status === 'present' || a.status === 'late').length;
      const total = studentAttendance.length;
      const percent = total > 0 ? Math.round((present / total) * 100) : 0;

      return {
        id: student.id,
        name: student.name,
        rollNo: student.rollNo,
        classId: student.classId,
        avatar: student.avatar,
        present,
        absent: total - present,
        total,
        percentage: percent,
        risk: Utils.calculateRiskScore(student.id)
      };
    }).sort((a, b) => a.percentage - b.percentage);
  }

  // ─── Class-wise Summary ───
  function getClassWiseSummary() {
    const classes = Utils.getStore('ih01_classes');
    const sessions = Utils.getStore('ih01_sessions');
    const attendance = Utils.getStore('ih01_attendance');
    const users = Utils.getStore('ih01_users');

    return classes.map(cls => {
      const classSessions = sessions.filter(s => s.classId === cls.id);
      const classSessionIds = classSessions.map(s => s.id);
      const classAttendance = attendance.filter(a => classSessionIds.includes(a.sessionId));
      const classStudents = users.filter(u => u.role === 'student' && u.classId === cls.id);

      const present = classAttendance.filter(a => a.status === 'present' || a.status === 'late').length;
      const total = classAttendance.length;

      return {
        id: cls.id,
        name: cls.name,
        subject: cls.subject,
        totalStudents: classStudents.length,
        totalSessions: classSessions.length,
        avgAttendance: total > 0 ? Math.round((present / total) * 100) : 0,
        present,
        absent: total - present
      };
    });
  }

  // ─── Subject-wise Attendance ───
  function getSubjectWiseAttendance(studentId) {
    const sessions = Utils.getStore('ih01_sessions');
    const attendance = Utils.getStore('ih01_attendance');
    const subjects = {};

    sessions.forEach(session => {
      const subj = session.subject || 'Unknown';
      if (!subjects[subj]) subjects[subj] = { total: 0, present: 0 };
      subjects[subj].total++;

      const record = attendance.find(a => a.sessionId === session.id && a.studentId === studentId);
      if (record && (record.status === 'present' || record.status === 'late')) {
        subjects[subj].present++;
      }
    });

    return Object.entries(subjects).map(([name, data]) => ({
      name,
      ...data,
      percentage: data.total > 0 ? Math.round((data.present / data.total) * 100) : 0
    }));
  }

  // ─── Render Charts ───
  function renderAttendancePieChart(canvasId, stats) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || typeof Chart === 'undefined') return;

    // Destroy existing chart
    const existing = Chart.getChart(canvas);
    if (existing) existing.destroy();

    new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: ['Present', 'Late', 'Absent'],
        datasets: [{
          data: [stats.presentCount - stats.lateCount, stats.lateCount, stats.absentCount],
          backgroundColor: ['#22c55e', '#f59e0b', '#ef4444'],
          borderWidth: 0,
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '70%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              padding: 16,
              usePointStyle: true,
              pointStyleWidth: 10,
              font: { family: 'Inter', size: 12 }
            }
          }
        }
      }
    });
  }

  function renderTrendChart(canvasId, trend) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || typeof Chart === 'undefined') return;

    const existing = Chart.getChart(canvas);
    if (existing) existing.destroy();

    new Chart(canvas, {
      type: 'line',
      data: {
        labels: trend.labels,
        datasets: [
          {
            label: 'Present',
            data: trend.presentData,
            borderColor: '#22c55e',
            backgroundColor: 'rgba(34, 197, 94, 0.1)',
            fill: true,
            tension: 0.4,
            borderWidth: 2,
            pointRadius: 3,
            pointHoverRadius: 6
          },
          {
            label: 'Absent',
            data: trend.absentData,
            borderColor: '#ef4444',
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            fill: true,
            tension: 0.4,
            borderWidth: 2,
            pointRadius: 3,
            pointHoverRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { intersect: false, mode: 'index' },
        plugins: {
          legend: {
            labels: { font: { family: 'Inter', size: 12 }, usePointStyle: true }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { font: { family: 'Inter', size: 10 } }
          },
          y: {
            beginAtZero: true,
            grid: { color: 'rgba(0,0,0,0.05)' },
            ticks: { font: { family: 'Inter', size: 10 } }
          }
        }
      }
    });
  }

  function renderClassBarChart(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || typeof Chart === 'undefined') return;

    const existing = Chart.getChart(canvas);
    if (existing) existing.destroy();

    const summary = getClassWiseSummary();

    new Chart(canvas, {
      type: 'bar',
      data: {
        labels: summary.map(c => c.name),
        datasets: [{
          label: 'Avg Attendance %',
          data: summary.map(c => c.avgAttendance),
          backgroundColor: summary.map(c =>
            c.avgAttendance >= 85 ? '#22c55e' :
            c.avgAttendance >= 75 ? '#f59e0b' : '#ef4444'
          ),
          borderRadius: 8,
          borderSkipped: false
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { font: { family: 'Inter', size: 11 } }
          },
          y: {
            beginAtZero: true,
            max: 100,
            grid: { color: 'rgba(0,0,0,0.05)' },
            ticks: {
              font: { family: 'Inter', size: 10 },
              callback: v => v + '%'
            }
          }
        }
      }
    });
  }

  function renderSubjectChart(canvasId, studentId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || typeof Chart === 'undefined') return;

    const existing = Chart.getChart(canvas);
    if (existing) existing.destroy();

    const subjects = getSubjectWiseAttendance(studentId);

    new Chart(canvas, {
      type: 'radar',
      data: {
        labels: subjects.map(s => s.name),
        datasets: [{
          label: 'Attendance %',
          data: subjects.map(s => s.percentage),
          backgroundColor: 'rgba(108, 99, 255, 0.15)',
          borderColor: '#6c63ff',
          borderWidth: 2,
          pointBackgroundColor: '#6c63ff',
          pointRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          r: {
            beginAtZero: true,
            max: 100,
            ticks: { stepSize: 25, font: { size: 10 } },
            pointLabels: { font: { family: 'Inter', size: 11 } }
          }
        },
        plugins: {
          legend: { display: false }
        }
      }
    });
  }

  function renderStudentAttendanceTable(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const students = getStudentWiseAttendance();
    const classes = Utils.getStore('ih01_classes');

    container.innerHTML = `
      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Roll No</th>
              <th>Class</th>
              <th>Present</th>
              <th>Absent</th>
              <th>Attendance %</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${students.map(s => {
              const cls = classes.find(c => c.id === s.classId);
              return `
                <tr>
                  <td>
                    <div style="display:flex; align-items:center; gap:8px;">
                      <div class="student-avatar" style="width:32px;height:32px;font-size:0.72rem;">${s.avatar}</div>
                      ${s.name}
                    </div>
                  </td>
                  <td><code>${s.rollNo || '-'}</code></td>
                  <td>${cls ? cls.name : '-'}</td>
                  <td><strong style="color:var(--success-500)">${s.present}</strong></td>
                  <td><strong style="color:var(--danger-500)">${s.absent}</strong></td>
                  <td>
                    <div style="display:flex; align-items:center; gap:8px;">
                      <div style="flex:1; height:6px; background:var(--bg-tertiary); border-radius:3px; overflow:hidden;">
                        <div style="width:${s.percentage}%; height:100%; background:${s.percentage >= 85 ? '#22c55e' : s.percentage >= 75 ? '#f59e0b' : '#ef4444'}; border-radius:3px;"></div>
                      </div>
                      <span style="font-weight:700; font-family:var(--font-mono); font-size:0.85rem;">${s.percentage}%</span>
                    </div>
                  </td>
                  <td>
                    <span class="badge ${s.risk.level === 'safe' ? 'badge-success' : s.risk.level === 'warning' ? 'badge-warning' : 'badge-danger'}">
                      ${s.risk.level === 'safe' ? '✅ Safe' : s.risk.level === 'warning' ? '⚠️ At Risk' : '🚨 Critical'}
                    </span>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  return {
    getOverallStats,
    getDailyTrend,
    getStudentWiseAttendance,
    getClassWiseSummary,
    getSubjectWiseAttendance,
    renderAttendancePieChart,
    renderTrendChart,
    renderClassBarChart,
    renderSubjectChart,
    renderStudentAttendanceTable
  };
})();
