// ─────────────────────────────────────────────────────────────────────────────
//  script.js — Resume Builder Client-Side Logic
//  Includes: Editor, Live Preview, Template Switching, PDF Print
// ─────────────────────────────────────────────────────────────────────────────

// State Management
let currentTemplate = 'classic'; // 'classic' or 'modern'

// Sample Data to populate the editor at the beginning (Anonymized for GitHub)
const sampleData = {
  name: "YOUR NAME (XXXX XXXX)",
  title: "Full-Stack Developer | AI/ML Intern | Information Technology Engineer",
  location: "City, State, Country (XXXXXX)",
  phone: "+91 XXXXXXXXXX",
  email: "xxxx@example.com",
  linkedin: "linkedin.com/in/xxxxxx",
  github: "github.com/xxxxxx",
  summary: "Results-driven Information Technology engineering student with hands-on experience in full-stack web development and AI/ML. Proven track record of developing and deploying robust MERN applications and implementing machine learning solutions. Proficient in Data Structures & Algorithms, OOP, and cloud deployment. Seeking full-time or remote roles to contribute to dynamic software development teams.",
  
  skills: [
    { label: "Languages", value: "C/C++, Java, Python, JavaScript (ES6+), SQL, HTML5, CSS3" },
    { label: "Frontend & Backend", value: "React.js, Node.js, Express.js, REST APIs, Bootstrap, Vite" },
    { label: "Database Systems", value: "MongoDB, MySQL, Firebase Realtime Database" },
    { label: "AI/ML & Tools", value: "Machine Learning, MATLAB, Git, Vercel, Power BI, Android Studio" },
    { label: "CS Fundamentals", value: "Data Structures & Algorithms (DSA), OOP, DBMS, Operating Systems (OS)" }
  ],
  
  experience: [
    {
      role: "XXXX/XX Development Intern",
      company: "XXXXXX Solutions (NSDC Certified)",
      location: "Remote",
      date: "Dec 2025",
      meta: "ID: TS-XXXX-XXXX-XXXX",
      bullets: [
        "Completed structured development assignments; program officially certified by NSDC and Microsoft Certified Educator.",
        "Created interactive experiences and simulated environments, optimizing performance metrics."
      ]
    },
    {
      role: "AI & Machine Learning Intern",
      company: "XXXXXX Institute (AICTE Recognized)",
      location: "Remote",
      date: "Sep 2025",
      meta: "Cert ID: XXXXXXXXXXXXXXXXXX",
      bullets: [
        "Participated in hands-on Machine Learning model training, dataset preprocessing, and evaluation within an AICTE-recognized program.",
        "Implemented linear regression, decision trees, and classification algorithms in Python to solve prediction challenges."
      ]
    }
  ],

  projects: [
    {
      title: "Project Title (XXXXXX Marketplace)",
      date: "Aug 2025 – Present",
      meta: "React.js, Node.js, MongoDB, Firebase, Maps API | Link: xxxx-app-demo.example.com | GitHub: github.com/xxxxxx/xxxx-app",
      bullets: [
        "Designed and deployed a marketplace featuring dual-role dashboards with role-based access control.",
        "Integrated Maps API for location tracking and real-time database updates for order tracking.",
        "Engineered 10+ REST API endpoints and structured database schemas; built a CI/CD pipeline on cloud platforms."
      ]
    },
    {
      title: "Project Title (XXXXXX Travel Platform)",
      date: "Jan – Jun 2024",
      meta: "HTML, CSS, JavaScript, REST APIs | Link: xxxx-vista-demo.example.com",
      bullets: [
        "Developed a multi-step booking user interface, consuming external REST APIs to pull real-time data.",
        "Created fully responsive layouts using CSS Flexbox and Grid, achieving compatibility across mobile, tablet, and desktop viewports."
      ]
    }
  ],

  education: [
    { course: "B.Tech (Information Technology)", school: "XXXX Engineering College, XXXX University", board: "XXXX", year: "20XX – 26", grade: "7.0 CGPA" },
    { course: "Class XII (Sr. School Certificate)", school: "XXXX High School", board: "XXXX", year: "20XX", grade: "80.0%" },
    { course: "Class X (Secondary School Exam)", school: "XXXX High School", board: "XXXX", year: "20XX", grade: "80.8%" }
  ],

  certs: [
    "Machine Learning Course: MATLAB programming and ML foundation validation.",
    "Club Co-ordinator (XXXX Club): Organized and co-ordinated academic and cultural events under faculty guidance.",
    "Competitive Coding: Active participant in campus hackathons and online coding challenges on platforms like LeetCode."
  ]
};

// Deep copy sampleData to initiate state
let resumeData = JSON.parse(JSON.stringify(sampleData));

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
  setupEditorEventListeners();
  renderAllForms();
  renderResume();
  lucide.createIcons();
  injectToastStyles();
  initPaperScaler();
});

// ─────────────────────────────────────────────────────────────────────────────
//  PAPER SCALER — uses CSS zoom (affects layout, unlike transform:scale)
//  zoom: 0.7 makes a 816×1056 paper render as 571×739 in the layout.
// ─────────────────────────────────────────────────────────────────────────────

let scalePaper = () => {};

function initPaperScaler() {
  const preview = document.getElementById('preview-area');
  const paper   = document.getElementById('resume-paper');

  const PAPER_W = 816;   // 8.5in × 96 dpi
  const PAPER_H = 1056;  // 11in  × 96 dpi
  const PAD     = 48;    // visual breathing room (px) around the paper

  scalePaper = function () {
    // Use window dimensions — reliable even before flex layout resolves
    const sidebar  = document.querySelector('.sidebar');
    const sidebarW = sidebar ? sidebar.offsetWidth : 420;

    const availW = window.innerWidth  - sidebarW - PAD;
    const availH = window.innerHeight - PAD;

    if (availW <= 0 || availH <= 0) return;

    const scale = Math.min(availW / PAPER_W, availH / PAPER_H, 1);

    // zoom affects layout — paper takes up (scale*816 × scale*1056) of space
    paper.style.zoom = scale;

    // Flag overflowing content
    paper.classList.toggle('page-overflow', paper.scrollHeight > PAPER_H + 4);
  };

  window.addEventListener('resize', scalePaper);
  new ResizeObserver(scalePaper).observe(preview);
  scalePaper();
}

// ─────────────────────────────────────────────────────────────────────────────
//  TOAST NOTIFICATIONS
// ─────────────────────────────────────────────────────────────────────────────

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;

  container.appendChild(toast);

  // Animate in
  requestAnimationFrame(() => {
    toast.classList.add('toast-visible');
  });

  // Auto-remove after 4 seconds
  setTimeout(() => {
    toast.classList.remove('toast-visible');
    toast.addEventListener('transitionend', () => toast.remove());
  }, 4000);
}

function injectToastStyles() {
  const style = document.createElement('style');
  style.textContent = `
    #toast-container {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      gap: 10px;
      pointer-events: none;
    }
    .toast {
      padding: 12px 20px;
      border-radius: 10px;
      font-family: 'Inter', sans-serif;
      font-size: 0.875rem;
      font-weight: 500;
      color: white;
      box-shadow: 0 8px 24px rgba(0,0,0,0.3);
      opacity: 0;
      transform: translateX(20px);
      transition: opacity 0.3s ease, transform 0.3s ease;
      max-width: 340px;
      line-height: 1.4;
    }
    .toast-visible {
      opacity: 1;
      transform: translateX(0);
    }
    .toast-success { background: linear-gradient(135deg, #10b981, #059669); }
    .toast-error   { background: linear-gradient(135deg, #ef4444, #dc2626); }
    .toast-info    { background: linear-gradient(135deg, #3b82f6, #2563eb); }
    @keyframes spin { to { transform: rotate(360deg); } }
  `;
  document.head.appendChild(style);
}

// ─────────────────────────────────────────────────────────────────────────────
//  EDITOR — State & Event Setup
// ─────────────────────────────────────────────────────────────────────────────

// Helper: Set nested value by string path (e.g. "skills.0.label")
function setNestedValue(obj, path, value) {
  const parts = path.split('.');
  let current = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    const part = isNaN(parts[i]) ? parts[i] : parseInt(parts[i]);
    current = current[part];
  }
  const lastPart = isNaN(parts[parts.length - 1]) ? parts[parts.length - 1] : parseInt(parts[parts.length - 1]);
  current[lastPart] = value;
}

// Event Listeners for Editor
function setupEditorEventListeners() {
  // Tabs Navigation
  const tabButtons = document.querySelectorAll('.tab-btn');
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      tabButtons.forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
      
      btn.classList.add('active');
      const tabId = btn.getAttribute('data-tab');
      document.getElementById(`tab-${tabId}`).classList.add('active');
    });
  });

  // Template Switch Button
  document.getElementById('toggle-template').addEventListener('click', () => {
    currentTemplate = currentTemplate === 'classic' ? 'modern' : 'classic';
    const paper = document.getElementById('resume-paper');
    paper.className = `resume-paper template-${currentTemplate}`;
    renderResume();
  });

  // Print button — directly triggers browser print dialog
  document.getElementById('print-pdf').addEventListener('click', () => {
    window.print();
  });

  // Global event delegation for real-time input typing
  document.querySelector('.sidebar').addEventListener('input', (e) => {
    const path = e.target.getAttribute('data-path');
    if (path) {
      setNestedValue(resumeData, path, e.target.value);
      renderResume();
    }
  });

  // Tab Add Buttons
  document.getElementById('add-skill-group').addEventListener('click', () => {
    resumeData.skills.push({ label: "New Skill Category", value: "Skill 1, Skill 2" });
    renderSkillsForm();
    renderResume();
  });

  document.getElementById('add-experience').addEventListener('click', () => {
    resumeData.experience.push({
      role: "Job Role Title",
      company: "Company Name",
      location: "Remote / Onsite",
      date: "Date Range",
      meta: "License / Details",
      bullets: ["Developed software solution yielding positive impacts."]
    });
    renderExperienceForm();
    renderResume();
  });

  document.getElementById('add-project').addEventListener('click', () => {
    resumeData.projects.push({
      title: "New Project Title",
      date: "Date Range",
      meta: "Tech Stack | Links",
      bullets: ["Project implementation detail bullet point."]
    });
    renderProjectsForm();
    renderResume();
  });

  document.getElementById('add-education').addEventListener('click', () => {
    resumeData.education.push({
      course: "Degree / Qualification",
      school: "Institution Name",
      board: "Board / University",
      year: "Year",
      grade: "Grade / GPA"
    });
    renderEduCertsForm();
    renderResume();
  });

  document.getElementById('add-cert').addEventListener('click', () => {
    resumeData.certs.push("New Certification / Award Name: Short description.");
    renderEduCertsForm();
    renderResume();
  });
}

// ─────────────────────────────────────────────────────────────────────────────
//  FORM RENDERERS
// ─────────────────────────────────────────────────────────────────────────────

function renderAllForms() {
  renderInfoForm();
  renderSkillsForm();
  renderExperienceForm();
  renderProjectsForm();
  renderEduCertsForm();
}

function renderInfoForm() {
  const container = document.getElementById('container-info');
  container.innerHTML = `
    <div class="form-group">
      <label>Full Name</label>
      <input type="text" data-path="name" value="${escapeHtml(resumeData.name)}">
    </div>
    <div class="form-group">
      <label>Job Title / Subtitle</label>
      <input type="text" data-path="title" value="${escapeHtml(resumeData.title)}">
    </div>
    <div class="form-group">
      <label>Location</label>
      <input type="text" data-path="location" value="${escapeHtml(resumeData.location)}">
    </div>
    <div class="form-group">
      <label>Phone Number</label>
      <input type="text" data-path="phone" value="${escapeHtml(resumeData.phone)}">
    </div>
    <div class="form-group">
      <label>Email Address</label>
      <input type="email" data-path="email" value="${escapeHtml(resumeData.email)}">
    </div>
    <div class="form-group">
      <label>LinkedIn Link</label>
      <input type="text" data-path="linkedin" value="${escapeHtml(resumeData.linkedin)}">
    </div>
    <div class="form-group">
      <label>GitHub Profile</label>
      <input type="text" data-path="github" value="${escapeHtml(resumeData.github)}">
    </div>
    <div class="form-group">
      <label>Professional Summary</label>
      <textarea data-path="summary" rows="5">${escapeHtml(resumeData.summary)}</textarea>
    </div>
  `;
}

function renderSkillsForm() {
  const container = document.getElementById('container-skills');
  container.innerHTML = '';
  
  resumeData.skills.forEach((skill, index) => {
    const card = document.createElement('div');
    card.className = 'card-form';
    card.innerHTML = `
      <div class="card-form-header">
        <input type="text" data-path="skills.${index}.label" value="${escapeHtml(skill.label)}" style="font-weight:bold; border:none; background:none; padding:0; width:80%;">
        <button class="btn-icon btn-icon-danger delete-skill" data-index="${index}" title="Remove Skill Category">
          <i data-lucide="trash-2"></i>
        </button>
      </div>
      <div class="form-group" style="margin-bottom:0;">
        <label>Skills (comma separated)</label>
        <textarea data-path="skills.${index}.value" rows="2">${escapeHtml(skill.value)}</textarea>
      </div>
    `;
    
    card.querySelector('.delete-skill').addEventListener('click', () => {
      resumeData.skills.splice(index, 1);
      renderSkillsForm();
      renderResume();
    });
    
    container.appendChild(card);
  });
  
  lucide.createIcons();
}

function renderExperienceForm() {
  const container = document.getElementById('container-experience');
  container.innerHTML = '';
  
  resumeData.experience.forEach((exp, index) => {
    const card = document.createElement('div');
    card.className = 'card-form';
    
    let html = `
      <div class="card-form-header">
        <h4>Role ${index + 1}</h4>
        <button class="btn-icon btn-icon-danger delete-exp" data-index="${index}" title="Delete Experience">
          <i data-lucide="trash-2"></i>
        </button>
      </div>
      <div class="form-group">
        <label>Role Title</label>
        <input type="text" data-path="experience.${index}.role" value="${escapeHtml(exp.role)}">
      </div>
      <div class="form-group">
        <label>Company / Organization</label>
        <input type="text" data-path="experience.${index}.company" value="${escapeHtml(exp.company)}">
      </div>
      <div class="form-group">
        <label>Location &amp; Date</label>
        <div style="display:flex; gap:8px;">
          <input type="text" data-path="experience.${index}.location" value="${escapeHtml(exp.location)}" placeholder="Location">
          <input type="text" data-path="experience.${index}.date" value="${escapeHtml(exp.date)}" placeholder="Date range">
        </div>
      </div>
      <div class="form-group">
        <label>Verification details / Creds</label>
        <input type="text" data-path="experience.${index}.meta" value="${escapeHtml(exp.meta)}">
      </div>
      
      <div class="bullet-inputs-container">
        <label>Bullet Points</label>
    `;
    
    exp.bullets.forEach((bullet, bulletIdx) => {
      html += `
        <div class="bullet-input-row">
          <input type="text" data-path="experience.${index}.bullets.${bulletIdx}" value="${escapeHtml(bullet)}">
          <button class="btn-icon btn-icon-danger delete-exp-bullet" data-exp-idx="${index}" data-bullet-idx="${bulletIdx}" title="Delete Bullet">
            <i data-lucide="trash-2" style="width:12px; height:12px;"></i>
          </button>
        </div>
      `;
    });
    
    html += `
        <div class="add-bullet-row">
          <button class="btn-text add-exp-bullet" data-index="${index}">
            <i data-lucide="plus" style="width:12px; height:12px;"></i>
            <span>Add Bullet Point</span>
          </button>
        </div>
      </div>
    `;
    
    card.innerHTML = html;
    
    card.querySelector('.delete-exp').addEventListener('click', () => {
      resumeData.experience.splice(index, 1);
      renderExperienceForm();
      renderResume();
    });
    
    card.querySelectorAll('.delete-exp-bullet').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const expIdx = parseInt(btn.getAttribute('data-exp-idx'));
        const bulletIdx = parseInt(btn.getAttribute('data-bullet-idx'));
        resumeData.experience[expIdx].bullets.splice(bulletIdx, 1);
        renderExperienceForm();
        renderResume();
      });
    });
    
    card.querySelector('.add-exp-bullet').addEventListener('click', () => {
      resumeData.experience[index].bullets.push("New achievement statement.");
      renderExperienceForm();
      renderResume();
    });
    
    container.appendChild(card);
  });
  
  lucide.createIcons();
}

function renderProjectsForm() {
  const container = document.getElementById('container-projects');
  container.innerHTML = '';
  
  resumeData.projects.forEach((proj, index) => {
    const card = document.createElement('div');
    card.className = 'card-form';
    
    let html = `
      <div class="card-form-header">
        <h4>Project ${index + 1}</h4>
        <button class="btn-icon btn-icon-danger delete-proj" data-index="${index}" title="Delete Project">
          <i data-lucide="trash-2"></i>
        </button>
      </div>
      <div class="form-group">
        <label>Project Name / Title</label>
        <input type="text" data-path="projects.${index}.title" value="${escapeHtml(proj.title)}">
      </div>
      <div class="form-group">
        <label>Development Date</label>
        <input type="text" data-path="projects.${index}.date" value="${escapeHtml(proj.date)}">
      </div>
      <div class="form-group">
        <label>Tech Stack &amp; Links</label>
        <input type="text" data-path="projects.${index}.meta" value="${escapeHtml(proj.meta)}">
      </div>
      
      <div class="bullet-inputs-container">
        <label>Project Descriptions</label>
    `;
    
    proj.bullets.forEach((bullet, bulletIdx) => {
      html += `
        <div class="bullet-input-row">
          <input type="text" data-path="projects.${index}.bullets.${bulletIdx}" value="${escapeHtml(bullet)}">
          <button class="btn-icon btn-icon-danger delete-proj-bullet" data-proj-idx="${index}" data-bullet-idx="${bulletIdx}" title="Delete Bullet">
            <i data-lucide="trash-2" style="width:12px; height:12px;"></i>
          </button>
        </div>
      `;
    });
    
    html += `
        <div class="add-bullet-row">
          <button class="btn-text add-proj-bullet" data-index="${index}">
            <i data-lucide="plus" style="width:12px; height:12px;"></i>
            <span>Add Description Line</span>
          </button>
        </div>
      </div>
    `;
    
    card.innerHTML = html;
    
    card.querySelector('.delete-proj').addEventListener('click', () => {
      resumeData.projects.splice(index, 1);
      renderProjectsForm();
      renderResume();
    });
    
    card.querySelectorAll('.delete-proj-bullet').forEach(btn => {
      btn.addEventListener('click', () => {
        const projIdx = parseInt(btn.getAttribute('data-proj-idx'));
        const bulletIdx = parseInt(btn.getAttribute('data-bullet-idx'));
        resumeData.projects[projIdx].bullets.splice(bulletIdx, 1);
        renderProjectsForm();
        renderResume();
      });
    });
    
    card.querySelector('.add-proj-bullet').addEventListener('click', () => {
      resumeData.projects[index].bullets.push("Implemented feature optimizing performance by X%.");
      renderProjectsForm();
      renderResume();
    });
    
    container.appendChild(card);
  });
  
  lucide.createIcons();
}

function renderEduCertsForm() {
  const eduContainer = document.getElementById('container-education');
  eduContainer.innerHTML = '';
  
  resumeData.education.forEach((edu, index) => {
    const card = document.createElement('div');
    card.className = 'card-form';
    card.innerHTML = `
      <div class="card-form-header">
        <h4>Education entry ${index + 1}</h4>
        <button class="btn-icon btn-icon-danger delete-edu" data-index="${index}" title="Remove Education">
          <i data-lucide="trash-2"></i>
        </button>
      </div>
      <div class="form-group">
        <input type="text" data-path="education.${index}.course" value="${escapeHtml(edu.course)}" placeholder="Degree / Course">
      </div>
      <div class="form-group">
        <input type="text" data-path="education.${index}.school" value="${escapeHtml(edu.school)}" placeholder="Institution / School Name">
      </div>
      <div style="display:flex; gap:8px;">
        <input type="text" data-path="education.${index}.board" value="${escapeHtml(edu.board)}" placeholder="Board / Univ">
        <input type="text" data-path="education.${index}.year" value="${escapeHtml(edu.year)}" placeholder="Year">
        <input type="text" data-path="education.${index}.grade" value="${escapeHtml(edu.grade)}" placeholder="Grade / CGPA">
      </div>
    `;
    
    card.querySelector('.delete-edu').addEventListener('click', () => {
      resumeData.education.splice(index, 1);
      renderEduCertsForm();
      renderResume();
    });
    
    eduContainer.appendChild(card);
  });

  const certContainer = document.getElementById('container-certs');
  certContainer.innerHTML = '';
  
  resumeData.certs.forEach((cert, index) => {
    const row = document.createElement('div');
    row.className = 'bullet-input-row';
    row.style.marginBottom = '10px';
    row.innerHTML = `
      <input type="text" data-path="certs.${index}" value="${escapeHtml(cert)}" placeholder="Achievement / Certification">
      <button class="btn-icon btn-icon-danger delete-cert" data-index="${index}" title="Remove Cert">
        <i data-lucide="trash-2"></i>
      </button>
    `;
    
    row.querySelector('.delete-cert').addEventListener('click', () => {
      resumeData.certs.splice(index, 1);
      renderEduCertsForm();
      renderResume();
    });
    
    certContainer.appendChild(row);
  });
  
  lucide.createIcons();
}

// ─────────────────────────────────────────────────────────────────────────────
//  RESUME PREVIEW RENDERER
// ─────────────────────────────────────────────────────────────────────────────

function renderResume() {
  const container = document.getElementById('resume-paper');
  container.innerHTML = '';

  const headerHtml = `
    <header class="res-header">
      <h1>${escapeHtml(resumeData.name)}</h1>
      <div class="tagline">${escapeHtml(resumeData.title)}</div>
      <div class="contact-line">
        ${escapeHtml(resumeData.location)} <span>•</span> 
        ${escapeHtml(resumeData.phone)} <span>•</span> 
        <a href="mailto:${escapeHtml(resumeData.email)}">${escapeHtml(resumeData.email)}</a>
      </div>
      <div class="contact-line" style="margin-top: 2px;">
        LinkedIn: <a href="https://${escapeHtml(resumeData.linkedin)}" target="_blank">${escapeHtml(resumeData.linkedin)}</a> <span>•</span> 
        GitHub: <a href="https://${escapeHtml(resumeData.github)}" target="_blank">${escapeHtml(resumeData.github)}</a>
      </div>
    </header>
  `;

  if (currentTemplate === 'classic') {
    let html = headerHtml;

    if (resumeData.summary) {
      html += `
        <section class="section-item">
          <h2>Professional Summary</h2>
          <p style="text-align: justify; margin-top: 4px;">${escapeHtml(resumeData.summary)}</p>
        </section>
      `;
    }

    if (resumeData.education && resumeData.education.length > 0) {
      html += `
        <section class="section-item">
          <h2>Education</h2>
          <table class="edu-table">
            <thead>
              <tr>
                <th>Degree / Course</th>
                <th>Institution</th>
                <th>Board</th>
                <th>Year</th>
                <th>CGPA / %</th>
              </tr>
            </thead>
            <tbody>
              ${resumeData.education.map(edu => `
                <tr>
                  <td style="font-weight: 600; color: var(--resume-primary);">${escapeHtml(edu.course)}</td>
                  <td>${escapeHtml(edu.school)}</td>
                  <td>${escapeHtml(edu.board)}</td>
                  <td>${escapeHtml(edu.year)}</td>
                  <td style="font-weight: 600;">${escapeHtml(edu.grade)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </section>
      `;
    }

    if (resumeData.skills && resumeData.skills.length > 0) {
      html += `
        <section class="section-item">
          <h2>Technical Skills</h2>
          <div class="skills-grid">
            ${resumeData.skills.map(skill => `
              <div class="skills-row">
                <span class="skills-category">${escapeHtml(skill.label)}:</span>
                <span>${escapeHtml(skill.value)}</span>
              </div>
            `).join('')}
          </div>
        </section>
      `;
    }

    if (resumeData.experience && resumeData.experience.length > 0) {
      html += `<section class="section-item"><h2>Professional Experience</h2>`;
      resumeData.experience.forEach(exp => {
        html += `
          <div style="margin-top: 6px;">
            <div class="res-subheader">
              <div>
                <span class="res-title-text">${escapeHtml(exp.role)}</span>
                <span class="res-meta-text"> | ${escapeHtml(exp.company)}</span>
              </div>
              <span class="res-date-text">${escapeHtml(exp.date)}</span>
            </div>
            ${exp.meta ? `<div class="res-details-line">${escapeHtml(exp.meta)}</div>` : ''}
            <ul>
              ${exp.bullets.map(b => `<li>${escapeHtml(b)}</li>`).join('')}
            </ul>
          </div>
        `;
      });
      html += `</section>`;
    }

    if (resumeData.projects && resumeData.projects.length > 0) {
      html += `<section class="section-item"><h2>Projects</h2>`;
      resumeData.projects.forEach(proj => {
        html += `
          <div style="margin-top: 6px;">
            <div class="res-subheader">
              <span class="res-title-text">${escapeHtml(proj.title)}</span>
              <span class="res-date-text">${escapeHtml(proj.date)}</span>
            </div>
            <div class="res-details-line">${formatProjectMeta(proj.meta)}</div>
            <ul>
              ${proj.bullets.map(b => `<li>${escapeHtml(b)}</li>`).join('')}
            </ul>
          </div>
        `;
      });
      html += `</section>`;
    }

    if (resumeData.certs && resumeData.certs.length > 0) {
      html += `
        <section class="section-item">
          <h2>Certifications &amp; Achievements</h2>
          <ul style="margin-top: 4px;">
            ${resumeData.certs.map(cert => {
              const index = cert.indexOf(':');
              if (index !== -1) {
                const label = cert.substring(0, index);
                const text = cert.substring(index + 1);
                return `<li><strong>${escapeHtml(label)}</strong>:${escapeHtml(text)}</li>`;
              }
              return `<li>${escapeHtml(cert)}</li>`;
            }).join('')}
          </ul>
        </section>
      `;
    }

    container.innerHTML = html;
  } else {
    // MODERN Template (Two Columns)
    let leftHtml = '';
    let rightHtml = '';

    leftHtml += `
      <section>
        <h2>Contact</h2>
        <div style="font-size: 8.5pt; color: var(--resume-text); display: flex; flex-direction: column; gap: 4px; margin-top: 4px;">
          <div>📍 ${escapeHtml(resumeData.location)}</div>
          <div>📞 ${escapeHtml(resumeData.phone)}</div>
          <div>✉️ <a href="mailto:${escapeHtml(resumeData.email)}" style="color: var(--resume-text); text-decoration: none;">${escapeHtml(resumeData.email)}</a></div>
          <div>🔗 <a href="https://${escapeHtml(resumeData.linkedin)}" target="_blank" style="color: var(--resume-primary); font-weight: 500;">LinkedIn</a></div>
          <div>💻 <a href="https://${escapeHtml(resumeData.github)}" target="_blank" style="color: var(--resume-primary); font-weight: 500;">GitHub</a></div>
        </div>
      </section>
    `;

    if (resumeData.skills && resumeData.skills.length > 0) {
      leftHtml += `
        <section style="margin-top: 10px;">
          <h2>Skills</h2>
          <div class="skills-grid" style="margin-top: 4px;">
            ${resumeData.skills.map(skill => `
              <div class="skills-row">
                <span class="skills-category">${escapeHtml(skill.label)}</span>
                <span style="font-size: 8pt; color: var(--resume-text);">${escapeHtml(skill.value)}</span>
              </div>
            `).join('')}
          </div>
        </section>
      `;
    }

    if (resumeData.summary) {
      rightHtml += `
        <section>
          <h2>Professional Summary</h2>
          <p style="text-align: justify; margin-top: 4px; font-size: 8.5pt;">${escapeHtml(resumeData.summary)}</p>
        </section>
      `;
    }

    if (resumeData.education && resumeData.education.length > 0) {
      rightHtml += `
        <section style="margin-top: 10px;">
          <h2>Education</h2>
          <div class="edu-list" style="margin-top: 4px; display: flex; flex-direction: column; gap: 4px;">
            ${resumeData.education.map(edu => `
              <div class="edu-item" style="display: flex; justify-content: space-between; align-items: baseline; font-size: 8.5pt;">
                <div>
                  <strong style="color: var(--resume-primary); font-weight: 700;">${escapeHtml(edu.course)}</strong>
                  <span style="color: var(--resume-secondary); font-style: italic; margin-left: 5px;">at ${escapeHtml(edu.school)}</span>
                </div>
                <div style="font-size: 8pt; color: var(--resume-text-muted);">
                  <span>${escapeHtml(edu.board)} | ${escapeHtml(edu.year)} | </span>
                  <strong style="color: var(--resume-text);">${escapeHtml(edu.grade)}</strong>
                </div>
              </div>
            `).join('')}
          </div>
        </section>
      `;
    }

    if (resumeData.experience && resumeData.experience.length > 0) {
      rightHtml += `<section style="margin-top: 10px;"><h2>Experience</h2>`;
      resumeData.experience.forEach(exp => {
        rightHtml += `
          <div style="margin-top: 6px;">
            <div class="res-subheader">
              <div>
                <span class="res-title-text" style="font-size: 9pt;">${escapeHtml(exp.role)}</span>
                <span class="res-meta-text" style="font-size: 8.5pt;"> | ${escapeHtml(exp.company)}</span>
              </div>
              <span class="res-date-text" style="font-size: 8pt;">${escapeHtml(exp.date)}</span>
            </div>
            ${exp.meta ? `<div class="res-details-line" style="font-size: 8pt;">${escapeHtml(exp.meta)}</div>` : ''}
            <ul style="padding-left: 12px; margin-bottom: 2px;">
              ${exp.bullets.map(b => `<li style="font-size: 8.5pt; margin-bottom: 1px;">${escapeHtml(b)}</li>`).join('')}
            </ul>
          </div>
        `;
      });
      rightHtml += `</section>`;
    }

    if (resumeData.projects && resumeData.projects.length > 0) {
      rightHtml += `<section style="margin-top: 10px;"><h2>Projects</h2>`;
      resumeData.projects.forEach(proj => {
        rightHtml += `
          <div style="margin-top: 6px;">
            <div class="res-subheader">
              <span class="res-title-text" style="font-size: 9pt;">${escapeHtml(proj.title)}</span>
              <span class="res-date-text" style="font-size: 8pt;">${escapeHtml(proj.date)}</span>
            </div>
            <div class="res-details-line" style="font-size: 8pt;">${formatProjectMeta(proj.meta)}</div>
            <ul style="padding-left: 12px; margin-bottom: 2px;">
              ${proj.bullets.map(b => `<li style="font-size: 8.5pt; margin-bottom: 1px;">${escapeHtml(b)}</li>`).join('')}
            </ul>
          </div>
        `;
      });
      rightHtml += `</section>`;
    }

    if (resumeData.certs && resumeData.certs.length > 0) {
      rightHtml += `
        <section style="margin-top: 10px;">
          <h2>Certifications</h2>
          <ul style="padding-left: 12px; margin-top: 4px;">
            ${resumeData.certs.map(cert => {
              const index = cert.indexOf(':');
              if (index !== -1) {
                const label = cert.substring(0, index);
                const text = cert.substring(index + 1);
                return `<li style="font-size: 8.5pt; margin-bottom: 1px;"><strong>${escapeHtml(label)}</strong>:${escapeHtml(text)}</li>`;
              }
              return `<li style="font-size: 8.5pt; margin-bottom: 1px;">${escapeHtml(cert)}</li>`;
            }).join('')}
          </ul>
        </section>
      `;
    }

    container.innerHTML = `
      ${headerHtml}
      <div class="left-col">${leftHtml}</div>
      <div class="right-col">${rightHtml}</div>
    `;
  }

  // Rescale after rendering so paper fits the preview pane
  requestAnimationFrame(scalePaper);
}

// ─────────────────────────────────────────────────────────────────────────────
//  UTILITY HELPERS
// ─────────────────────────────────────────────────────────────────────────────

function escapeHtml(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function formatProjectMeta(metaStr) {
  if (!metaStr) return '';
  const escaped = escapeHtml(metaStr);
  const urlRegex = /([a-zA-Z0-9][-a-zA-Z0-9]*\.[a-zA-Z0-9.-]+\/?[^\s|]*)/g;
  return escaped.replace(urlRegex, (url) => {
    const href = url.startsWith('http') ? url : `https://${url}`;
    return `<a href="${href}" target="_blank">${url}</a>`;
  });
}
