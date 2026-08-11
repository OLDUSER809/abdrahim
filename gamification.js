/* ═══════════════════════════════════════════════════════
   SMART ATTENDANCE — Gamification System
   Streaks, XP, badges, leaderboard
   ═══════════════════════════════════════════════════════ */

const Gamification = (() => {

  const ALL_BADGES = {
    'three_day_streak': { name: '3-Day Streak', icon: '🔥', description: 'Attend 3 consecutive days' },
    'week_warrior': { name: 'Week Warrior', icon: '⚔️', description: 'Attend 7 consecutive days' },
    'two_week_legend': { name: '2-Week Legend', icon: '👑', description: 'Attend 14 consecutive days' },
    'first_hundred': { name: 'Century Club', icon: '💯', description: 'Earn 100 XP' },
    'xp_master': { name: 'XP Master', icon: '⭐', description: 'Earn 500 XP' },
    'early_bird': { name: 'Early Bird', icon: '🐦', description: 'Mark attendance within 1 min of session start' },
    'perfect_day': { name: 'Perfect Day', icon: '✨', description: '100% attendance in a single day' },
    'geo_verified': { name: 'Location Pro', icon: '📍', description: 'Geo-verified attendance 10 times' },
    'study_streak': { name: 'Study Streak', icon: '📖', description: 'Complete study tasks 5 days in a row' },
    'social_learner': { name: 'Social Learner', icon: '👥', description: 'Complete 3 group study tasks' }
  };

  function getStudentGamification(studentId) {
    const gam = Utils.getStore('ih01_gamification');
    return gam.find(g => g.studentId === studentId) || {
      studentId, xp: 0, streak: 0, maxStreak: 0, badges: [], lastAttendance: ''
    };
  }

  function getLeaderboard() {
    const gam = Utils.getStore('ih01_gamification');
    const users = Utils.getStore('ih01_users').filter(u => u.role === 'student');

    return gam
      .map(g => {
        const user = users.find(u => u.id === g.studentId);
        return {
          ...g,
          name: user ? user.name : 'Unknown',
          avatar: user ? user.avatar : '??',
          classId: user ? user.classId : ''
        };
      })
      .sort((a, b) => b.xp - a.xp);
  }

  // ─── Render Streak Counter ───
  function renderStreak(containerId, studentId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const gam = getStudentGamification(studentId);

    container.innerHTML = `
      <div class="streak-counter">
        <span class="streak-flame">${gam.streak > 0 ? '🔥' : '❄️'}</span>
        <div>
          <div class="streak-number">${gam.streak}</div>
          <div class="streak-label">Day Streak</div>
        </div>
        <div style="margin-left:auto; text-align:right;">
          <div style="font-size:0.82rem; color:var(--text-secondary);">Best: ${gam.maxStreak} days</div>
          <div style="font-size:0.82rem; color:var(--text-secondary);">Total XP: <strong style="color:var(--primary-500);">${gam.xp}</strong></div>
        </div>
      </div>
      <div style="margin-top:var(--space-md);">
        <div style="display:flex; justify-content:space-between; font-size:0.78rem; color:var(--text-secondary); margin-bottom:4px;">
          <span>Level ${Math.floor(gam.xp / 100) + 1}</span>
          <span>${gam.xp % 100}/100 XP to next level</span>
        </div>
        <div class="xp-bar">
          <div class="xp-fill" style="width:${gam.xp % 100}%"></div>
        </div>
      </div>
    `;
  }

  // ─── Render Badges ───
  function renderBadges(containerId, studentId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const gam = getStudentGamification(studentId);
    const earnedBadges = gam.badges || [];

    container.innerHTML = `
      <div class="badges-grid">
        ${Object.entries(ALL_BADGES).map(([key, badge]) => {
          const earned = earnedBadges.includes(key);
          return `
            <div class="badge-item ${earned ? '' : 'locked'}" title="${badge.description}">
              <span class="badge-icon">${badge.icon}</span>
              <span class="badge-name">${badge.name}</span>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  // ─── Render Leaderboard ───
  function renderLeaderboard(containerId, classFilter) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let leaderboard = getLeaderboard();
    if (classFilter) {
      leaderboard = leaderboard.filter(l => l.classId === classFilter);
    }

    container.innerHTML = leaderboard.slice(0, 10).map((entry, idx) => `
      <div class="leaderboard-item">
        <span class="leaderboard-rank">${idx + 1}</span>
        <div class="student-avatar" style="width:36px;height:36px;font-size:0.78rem;">${entry.avatar}</div>
        <span class="leaderboard-name">${entry.name}</span>
        <span class="leaderboard-xp">${entry.xp} XP</span>
        <span class="badge badge-info" style="font-size:0.7rem;">🔥 ${entry.streak}d</span>
      </div>
    `).join('');
  }

  return {
    ALL_BADGES,
    getStudentGamification,
    getLeaderboard,
    renderStreak,
    renderBadges,
    renderLeaderboard
  };
})();
