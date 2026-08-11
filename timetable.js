/* ═══════════════════════════════════════════════════════
   SMART ATTENDANCE — Timetable & Free Period Detection
   ═══════════════════════════════════════════════════════ */

const Timetable = (() => {

  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  function getTodayName() {
    return DAYS[new Date().getDay()];
  }

  function getTimetableForClass(classId) {
    const timetables = Utils.getStoreObj('ih01_timetables');
    return timetables[classId] || {};
  }

  function getTodaySchedule(classId) {
    const tt = getTimetableForClass(classId);
    const day = getTodayName();
    return tt[day] || [];
  }

  function getScheduleForDay(classId, day) {
    const tt = getTimetableForClass(classId);
    return tt[day] || [];
  }

  // ─── Free Period Detection ───
  function getFreePeriods(classId, day) {
    const schedule = day ? getScheduleForDay(classId, day) : getTodaySchedule(classId);
    return schedule.filter(p => p.type === 'free');
  }

  function getCurrentPeriod(classId) {
    const schedule = getTodaySchedule(classId);
    const now = Utils.getTimeString();

    for (const period of schedule) {
      if (now >= period.time && now < period.endTime) {
        return period;
      }
    }
    return null;
  }

  function getNextClass(classId) {
    const schedule = getTodaySchedule(classId);
    const now = Utils.getTimeString();

    for (const period of schedule) {
      if (period.time > now && period.type === 'class') {
        return period;
      }
    }
    return null;
  }

  function getNextClassCountdown(classId) {
    const next = getNextClass(classId);
    if (!next) return null;

    const now = new Date();
    const [h, m] = next.time.split(':').map(Number);
    const target = new Date();
    target.setHours(h, m, 0, 0);

    const diff = target - now;
    if (diff <= 0) return null;

    const mins = Math.floor(diff / 60000);
    const hrs = Math.floor(mins / 60);
    const remainMins = mins % 60;

    return {
      subject: next.subject,
      room: next.room,
      time: next.time,
      countdown: hrs > 0 ? `${hrs}h ${remainMins}m` : `${remainMins}m`,
      totalMinutes: mins
    };
  }

  // ─── Render Timetable ───
  function renderTimetable(containerId, classId, day) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const targetDay = day || getTodayName();
    const schedule = getScheduleForDay(classId, targetDay);
    const now = Utils.getTimeString();
    const isToday = targetDay === getTodayName();

    if (schedule.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">📅</div>
          <div class="empty-text">No classes scheduled for ${targetDay}</div>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="timetable-grid">
        ${schedule.map(period => {
          const isCurrent = isToday && now >= period.time && now < period.endTime;
          const isPast = isToday && now >= period.endTime;
          let typeClass = period.type;
          if (isCurrent) typeClass = 'current';

          return `
            <div class="timetable-period ${typeClass}" ${isPast ? 'style="opacity:0.5"' : ''}>
              <span class="period-time">${period.time} - ${period.endTime}</span>
              <span class="period-subject">
                ${period.type === 'free' ? '🟢 Free Period' :
                  period.type === 'lunch' ? '🍽️ ' + period.subject :
                  (isCurrent ? '▶ ' : '') + period.subject}
              </span>
              <span class="period-room">${period.room || ''}</span>
              ${isCurrent ? '<span class="badge badge-primary">Now</span>' : ''}
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  // ─── Render Day Tabs ───
  function renderDayTabs(containerId, classId, timetableContainerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const today = getTodayName();
    const activeDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    container.innerHTML = activeDays.map(day => `
      <button class="day-tab ${day === today ? 'active' : ''}" data-day="${day}">
        ${day.substring(0, 3)}
      </button>
    `).join('');

    container.querySelectorAll('.day-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        container.querySelectorAll('.day-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        renderTimetable(timetableContainerId, classId, tab.dataset.day);
      });
    });
  }

  // ─── Get Weekly Summary ───
  function getWeeklySummary(classId) {
    const tt = getTimetableForClass(classId);
    let totalClasses = 0;
    let totalFree = 0;

    Object.values(tt).forEach(daySchedule => {
      daySchedule.forEach(period => {
        if (period.type === 'class') totalClasses++;
        if (period.type === 'free') totalFree++;
      });
    });

    return { totalClasses, totalFree, totalPeriods: totalClasses + totalFree };
  }

  return {
    getTodayName,
    getTimetableForClass,
    getTodaySchedule,
    getScheduleForDay,
    getFreePeriods,
    getCurrentPeriod,
    getNextClass,
    getNextClassCountdown,
    renderTimetable,
    renderDayTabs,
    getWeeklySummary,
    DAYS
  };
})();
