/* ═══════════════════════════════════════════════════════
   SMART ATTENDANCE & CURRICULUM — 18 Extra Innovations Module
   Fee Adjustment, Info Hub, Skill Roadmap, Senior Sharing,
   Placement Hub, AI Assistant, Opportunity Hub & Role Access
   ═══════════════════════════════════════════════════════ */

const Innovations = (() => {

  // ─── 1 & 2. Transparent Fee Dashboard & Advance Fee Adjustment ───
  function getFeeBreakdown(studentId) {
    return {
      tuitionFee: 65000,
      labFee: 12000,
      libraryFee: 5000,
      examFee: 3000,
      totalFee: 85000,
      previousYearAdvance: 15000, // Advance fee adjustment
      adjustedTotal: 70000,
      paidAmount: 70000,
      remainingBalance: 0,
      dueDate: '2026-09-15',
      paymentHistory: [
        { date: '2026-07-10', refNo: 'TXN-984210', amount: 55000, mode: 'Online UPI' },
        { date: '2026-05-12', refNo: 'ADV-104928', amount: 15000, mode: 'Advance Fee Adjustment' }
      ]
    };
  }

  // ─── 3. Parent-Friendly Fee Sharing ───
  function shareFeeSummaryWithParent(studentName, rollNo) {
    const fee = getFeeBreakdown();
    const summaryText = `
📄 OFFICIAL TUITION FEE RECEIPT & SUMMARY
Student: ${studentName} (${rollNo})
---------------------------------------
Total College Fee: ₹${fee.totalFee.toLocaleString()}
Advance Adjusted: -₹${fee.previousYearAdvance.toLocaleString()}
Net Payable Fee: ₹${fee.adjustedTotal.toLocaleString()}
Amount Paid: ₹${fee.paidAmount.toLocaleString()}
Remaining Balance: ₹${fee.remainingBalance.toLocaleString()} (PAID FULL ✅)
---------------------------------------
EduTrack Verified Institution Fee Receipt
    `.trim();

    if (navigator.clipboard) {
      navigator.clipboard.writeText(summaryText);
      Utils.showToast('📋 Fee Summary copied to clipboard! Ready to share on WhatsApp.', 'success');
    } else {
      alert(summaryText);
    }
  }

  // ─── 4. Organized Information Hub (Notes, Circulars, Assignments) ───
  const INFO_HUB = {
    notes: [
      { id: 'N1', title: 'Data Structures — Unit 3 Trees & Graphs PDF', subject: 'Data Structures', author: 'Prof. Sharma', date: '2026-08-05', file: 'unit3_trees.pdf' },
      { id: 'N2', title: 'Database Systems — SQL Joins & Normalization Notes', subject: 'Database Systems', author: 'Prof. Gupta', date: '2026-08-02', file: 'sql_joins.pdf' },
      { id: 'N3', title: 'Operating Systems — CPU Scheduling Algorithms Cheatsheet', subject: 'Operating Systems', author: 'Prof. Sharma', date: '2026-07-28', file: 'cpu_scheduling.pdf' }
    ],
    circulars: [
      { id: 'C1', title: '📢 Semester Exam Timetable Released for 4th Sem', date: '2026-08-08', priority: 'High', issuer: 'Office of Controller of Examinations' },
      { id: 'C2', title: '🥼 Mandatory Lab Coat & ID Card Rule in Hardware Labs', date: '2026-08-04', priority: 'Medium', issuer: 'HOD Computer Science' },
      { id: 'C3', title: '🏆 National Hackathon Registration Open for Tech Teams', date: '2026-08-01', priority: 'Info', issuer: 'Innovation Cell' }
    ],
    internships: [
      { company: 'Google Cloud India', role: 'Cloud Developer Intern', stipend: '₹45,000/mo', deadline: '2026-08-25', applyLink: '#' },
      { company: 'Microsoft Security', role: 'Software Engineering Intern', stipend: '₹50,000/mo', deadline: '2026-08-30', applyLink: '#' },
      { company: 'TCS Digital', role: 'R&D Project Intern', stipend: '₹20,000/mo', deadline: '2026-09-05', applyLink: '#' }
    ]
  };

  // ─── 5. Task & Deadline Tracker ───
  const TASKS_TRACKER = [
    { id: 'TK1', title: 'Submit Operating Systems Lab Record #4', subject: 'Operating Systems', deadline: '2026-08-14', status: 'Pending', type: 'Record Work' },
    { id: 'TK2', title: 'Database Systems SQL Assignment #2', subject: 'Database Systems', deadline: '2026-08-16', status: 'Pending', type: 'Assignment' },
    { id: 'TK3', title: 'Data Structures Mini-Project Proposal', subject: 'Data Structures', deadline: '2026-08-20', status: 'Completed', type: 'Project' }
  ];

  // ─── 8. Verified College Directory ───
  const COLLEGE_DIRECTORY = [
    { role: 'HOD Computer Science', name: 'Dr. V. K. Raman', office: 'Cabin CS-201, 2nd Floor', phone: '+91 9840123456', email: 'hod.cs@edu.in' },
    { role: 'Controller of Exams', name: 'Prof. S. Meenakshi', office: 'Admin Block Room 104', phone: '+91 9840123457', email: 'coe@edu.in' },
    { role: 'Placement Officer', name: 'Mr. K. Anand', office: 'Placement Cell Room 302', phone: '+91 9840123458', email: 'placements@edu.in' },
    { role: 'Accounts & Fee Office', name: 'Mr. M. Sundar', office: 'Finance Counter #2', phone: '+91 9840123459', email: 'accounts@edu.in' }
  ];

  // ─── 9 & 10. Scholarship Hub & Document Checklist ───
  const SCHOLARSHIPS_HUB = [
    {
      name: 'National Merit Tech Fellowship',
      provider: 'Govt Ministry of Education',
      amount: '₹45,000 / Year',
      eligibility: 'CGPA > 8.0 & Annual Family Income < ₹6.0 Lakhs',
      requiredDocs: ['Income Certificate', '10th & 12th Marksheets', 'College Bonafide', 'Aadhaar Card', 'Bank Passbook'],
      status: 'Applications Open'
    },
    {
      name: 'Pragati Women in Tech Scholarship',
      provider: 'AICTE Govt of India',
      amount: '₹50,000 / Year',
      eligibility: 'Female Engineering Students (1st - 4th Year)',
      requiredDocs: ['AICTE Bonafide Letter', 'Aadhaar Card', 'Family Income Cert', 'Bank Passbook'],
      status: 'Applications Open'
    }
  ];

  // ─── 11. Year-wise Skill Roadmap ───
  const SKILL_ROADMAP = {
    '1st Year': { focus: 'Programming Fundamentals', skills: ['C / C++ / Python', 'Basic Mathematics', 'Git & GitHub Basics', 'Communication Skills'] },
    '2nd Year': { focus: 'Core Computer Science', skills: ['Data Structures & Algorithms', 'Database Systems & SQL', 'Operating Systems', 'Web Dev (HTML/CSS/JS)'] },
    '3rd Year': { focus: 'Specialization & Projects', skills: ['Full-Stack Frameworks (React/Node)', 'System Design Basics', 'Cloud & DevOps (Docker/AWS)', 'Competitive Coding'] },
    '4th Year': { focus: 'Placements & Production', skills: ['Advanced Mock Interviews', 'System Design', 'Major Capstone Project', 'Resume & Portfolio Building'] }
  };

  // ─── 12. Senior → Junior Knowledge Sharing ───
  const SENIOR_KNOWLEDGE = [
    { title: 'How We Won National Hackathon (Top 3 Tips)', senior: 'Kartik R. (Final Year CS)', advice: 'Focus 80% on working prototype & real problem fit, not fancy slides.', repo: 'github.com/kartik/hackathon-winner' },
    { title: 'TCS Digital & Amazon Interview Prep Guide', senior: 'Ananya S. (Placed @ Amazon)', advice: 'Master LeetCode Medium binary trees & graph BFS/DFS. DBMS SQL joins are mandatory.', repo: 'github.com/ananya/prep-guide' }
  ];

  // ─── 13. Placement Preparation Hub ───
  const PLACEMENT_HUB = [
    { company: 'Google / Amazon', topic: 'Data Structures & Algorithms', questions: ['Reverse Linked List', 'Binary Tree Zigzag Traversal', 'LRU Cache Design'] },
    { company: 'TCS Digital / Infosys Power', topic: 'SQL & Database Design', questions: ['Find 2nd Highest Salary SQL', 'INNER vs LEFT JOIN queries', 'BCNF Normalization'] },
    { company: 'Product Startups', topic: 'System Design & Web APIs', questions: ['RESTful API Design', 'JWT Authentication Flow', 'Database Indexing'] }
  ];

  // ─── 14. Opportunity Hub ───
  const OPPORTUNITY_HUB = [
    { title: 'Smart India Hackathon 2026', type: 'Hackathon', prize: '₹1,00,000', deadline: '2026-08-30', tag: 'National' },
    { title: 'Google Summer of Code (GSoC)', type: 'Open Source', stipend: ' $3,000', deadline: '2026-09-15', tag: 'Global' },
    { title: 'AICTE Cybersecurity Workshop', type: 'Workshop', cert: 'Govt Verified', deadline: '2026-08-22', tag: 'Skill' }
  ];

  // ─── 15. AI Student Assistant Chatbot Engine ───
  function queryAIAssistant(userQuestion) {
    const q = userQuestion.toLowerCase();

    if (q.includes('fee') || q.includes('due') || q.includes('pay')) {
      return "💰 **Fee Status**: Total fee is ₹85,000. With ₹15,000 previous year advance adjustment, net fee is ₹70,000 (PAID FULL ✅). You have 0 due balance!";
    }
    if (q.includes('lab') || q.includes('coat') || q.includes('observation')) {
      return "🥼 **Pre-Lab Reminder**: For practical labs, bring your Lab Coat, Observation Notebook & Record Manual. Remember mobile phones are restricted inside lab rooms!";
    }
    if (q.includes('exam') || q.includes('days') || q.includes('schedule')) {
      return "⏳ **Exam Alert**: Semester exams start in 8 days (Data Structures on Aug 18). You can customize your study hours under the '10-Day Exam Countdown' section!";
    }
    if (q.includes('scholarship') || q.includes('grant')) {
      return "🎓 **Scholarship Details**: You are enrolled under *National Merit Excellence Fellowship* (₹45,000/year, Active & Granted). Check the Scholarship Hub for docs!";
    }
    if (q.includes('placement') || q.includes('interview') || q.includes('code')) {
      return "💼 **Placement Advice**: Check the Placement Prep Hub for TCS, Infosys & Google coding questions, and review Senior Knowledge guides!";
    }

    return `🤖 **AI Assistant**: Great question about "${userQuestion}"! I recommend checking the Info Hub or contacting HOD Dr. V. K. Raman in Cabin CS-201.`;
  }

  return {
    getFeeBreakdown,
    shareFeeSummaryWithParent,
    INFO_HUB,
    TASKS_TRACKER,
    COLLEGE_DIRECTORY,
    SCHOLARSHIPS_HUB,
    SKILL_ROADMAP,
    SENIOR_KNOWLEDGE,
    PLACEMENT_HUB,
    OPPORTUNITY_HUB,
    queryAIAssistant
  };
})();
