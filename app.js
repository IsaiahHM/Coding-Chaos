import { TOPICS, QUESTIONS, getTopicsForYear } from './questions.js';
import {
  QuizSession,
  buildTeacherCsv,
  buildTextSummary,
  calculateSkillDelta,
  getSkillRank,
  evaluateStageProgress
} from './engine.js';
import { BattleArena } from './battle.js';

const NAME_KEY = 'circuitcore_student_name';
const USER_KEY = 'circuitcore_user_v1';
const PROFILES_KEY = 'circuitcore_profiles_v1';
const GUEST_SKILLS_KEY = 'circuitcore_guest_skills_v1';

const TOPIC_GLYPHS = {
  networks: 'NET',
  ux: 'UX',
  data: 'SQL',
  mechatronics: 'BOT',
  games: 'SIM',
  apps: 'APP'
};

const TOPIC_RADAR_LABELS = {
  networks: 'Networks',
  ux: 'UX Design',
  data: 'Data',
  mechatronics: 'Mechatronics',
  games: 'Games',
  apps: 'Apps/Web'
};

// ==================== STATE ====================
const setupState = {
  studentName: '',
  stage: '4',
  year: '7',
  difficultyMode: 'dynamic',
  selectedTopics: new Set(getTopicsForYear(7).map((t) => t.id)),
  questionType: 'all',
  length: 10
};

let currentUser = null;
let activeProvider = 'gmail';
let activeProfileStage = '4';
let lastSummary = null;
let lastQuestionWasCorrect = null;
let isTransitioning = false;
let sessionSkillDeltas = {};
let sessionPromotionMessage = '';
let battleArenas = null;

let session = null;
let currentSubmitted = false;
let selectedMcqIndex = null;
let removedLineIndices = new Set();
let removeTextMode = false;
let showWrongOnly = false;
let toastTimer = null;

// ==================== DOM REFS ====================
const views = {
  setup: document.getElementById('view-setup'),
  quiz: document.getElementById('view-quiz'),
  results: document.getElementById('view-results')
};

const els = {
  brandHome: document.getElementById('brand-home'),
  openSigninBtn: document.getElementById('open-signin-btn'),
  profileChipBtn: document.getElementById('profile-chip-btn'),
  profileAvatar: document.getElementById('profile-avatar'),
  profileUsername: document.getElementById('profile-username'),
  profileProvider: document.getElementById('profile-provider'),

  signinModal: document.getElementById('signin-modal'),
  signinModalTitle: document.getElementById('signin-modal-title'),
  closeSigninBtn: document.getElementById('close-signin-btn'),
  profileSkillsSection: document.getElementById('profile-skills-section'),
  profileStagePill: document.getElementById('profile-stage-pill'),
  profileRadarWrap: document.getElementById('profile-radar-wrap'),
  profileSkillsList: document.getElementById('profile-skills-list'),
  profileStageSelector: document.getElementById('profile-stage-selector'),
  signinForm: document.getElementById('signin-form'),
  signinEmailLabel: document.getElementById('signin-email-label'),
  signinEmailInput: document.getElementById('signin-email-input'),
  signinUsernameInput: document.getElementById('signin-username-input'),
  signinPasswordLabel: document.getElementById('signin-password-label'),
  signinPasswordHint: document.getElementById('signin-password-hint'),
  signinPasswordInput: document.getElementById('signin-password-input'),
  togglePasswordBtn: document.getElementById('toggle-password-btn'),
  signinError: document.getElementById('signin-error'),
  signoutBtn: document.getElementById('signout-btn'),
  signinSubmitBtn: document.getElementById('signin-submit-btn'),

  questionCard: document.getElementById('question-card'),
  questionTransition: document.getElementById('question-transition'),
  qTransIcon: document.getElementById('q-trans-icon'),
  qTransText: document.getElementById('q-trans-text'),

  setupBattleCanvas: document.getElementById('setup-battle-canvas'),
  quizBattleCanvas: document.getElementById('quiz-battle-canvas'),
  resultsBattleCanvas: document.getElementById('results-battle-canvas'),

  stageSelector: document.getElementById('stage-selector'),
  stageTrack: document.getElementById('stage-track'),
  stageStatusText: document.getElementById('stage-status-text'),
  difficultySelector: document.getElementById('difficulty-selector'),
  topicsSelector: document.getElementById('topics-selector'),
  toggleAllTopics: document.getElementById('toggle-all-topics'),
  lengthSelector: document.getElementById('length-selector'),
  launchSummary: document.getElementById('launch-summary'),
  startQuizBtn: document.getElementById('start-quiz-btn'),

  // Quiz HUD & card
  dynamicToast: document.getElementById('dynamic-toast'),
  quitQuizBtn: document.getElementById('quit-quiz-btn'),
  hudQCounter: document.getElementById('hud-q-counter'),
  hudScore: document.getElementById('hud-score'),
  hudProgressFill: document.getElementById('hud-progress-fill'),
  hudStreak: document.getElementById('hud-streak'),
  hudDiffLabel: document.getElementById('hud-diff-label'),
  hudDiffPill: document.getElementById('hud-diff-pill'),
  dynamicPips: document.getElementById('dynamic-pips'),

  qTopicTag: document.getElementById('q-topic-tag'),
  qTypeTag: document.getElementById('q-type-tag'),
  qDiffTag: document.getElementById('q-diff-tag'),
  qLangTag: document.getElementById('q-lang-tag'),
  qAiTag: document.getElementById('q-ai-tag'),
  qAttemptsTag: document.getElementById('q-attempts-tag'),
  qPrompt: document.getElementById('q-prompt'),
  qInteractive: document.getElementById('q-interactive'),

  hintBox: document.getElementById('hint-box'),
  hintText: document.getElementById('hint-text'),
  hintBtn: document.getElementById('hint-btn'),
  resetCodeBtn: document.getElementById('reset-code-btn'),
  toggleRemoveModeBtn: document.getElementById('toggle-remove-mode-btn'),
  submitAnswerBtn: document.getElementById('submit-answer-btn'),
  nextQuestionBtn: document.getElementById('next-question-btn'),

  feedbackPanel: document.getElementById('feedback-panel'),
  feedbackIcon: document.getElementById('feedback-icon'),
  feedbackTitle: document.getElementById('feedback-title'),
  feedbackMessage: document.getElementById('feedback-message'),
  feedbackExplanation: document.getElementById('feedback-explanation'),
  feedbackSolutionWrap: document.getElementById('feedback-solution-wrap'),
  feedbackSolutionCode: document.getElementById('feedback-solution-code'),

  // Results
  resultsGaugeCircle: document.getElementById('results-gauge-circle'),
  resAccuracy: document.getElementById('res-accuracy'),
  resRank: document.getElementById('res-rank'),
  resStatsLine: document.getElementById('res-stats-line'),
  resSupplementNote: document.getElementById('res-supplement-note'),
  copySummaryBtn: document.getElementById('copy-summary-btn'),
  downloadCsvBtn: document.getElementById('download-csv-btn'),
  retrySameBtn: document.getElementById('retry-same-btn'),
  backToSetupBtn: document.getElementById('back-to-setup-btn'),
  trajectoryPanel: document.getElementById('trajectory-panel'),
  trajectoryChart: document.getElementById('trajectory-chart'),
  resSkillsPanel: document.getElementById('res-skills-panel'),
  resStageBadge: document.getElementById('res-stage-badge'),
  resPromotionCallout: document.getElementById('res-promotion-callout'),
  resRadarWrap: document.getElementById('res-radar-wrap'),
  resSkillsList: document.getElementById('res-skills-list'),
  resTopicBreakdown: document.getElementById('res-topic-breakdown'),
  resTypeBreakdown: document.getElementById('res-type-breakdown'),
  resReviewList: document.getElementById('res-review-list'),
  filterWrongBtn: document.getElementById('filter-wrong-btn')
};

// ==================== HELPERS ====================
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatRichText(text) {
  let html = escapeHtml(text);
  // Inline code `...`
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
  // Bold **...**
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  return html;
}

function getTopicById(id) {
  return TOPICS.find((t) => t.id === id) || { shortName: id, name: id };
}

function formatTypeLabel(type) {
  if (type === 'mcq') return 'Concept Question';
  if (type === 'add-code') return 'Add Code';
  if (type === 'remove-code') return 'Remove Code';
  return type;
}

function capitalize(str) {
  return str ? str.charAt(0).toUpperCase() + str.slice(1) : '';
}

function initBattleArenas() {
  battleArenas = {
    setup: new BattleArena(els.setupBattleCanvas, { mode: 'idle', height: 195 }),
    quiz: new BattleArena(els.quizBattleCanvas, { mode: 'quiz', height: 176 }),
    results: new BattleArena(els.resultsBattleCanvas, { mode: 'results', height: 205 })
  };
  battleArenas.setup.start();
}

function switchView(name) {
  Object.entries(views).forEach(([key, el]) => {
    el.classList.toggle('active', key === name);
  });
  if (battleArenas) {
    Object.entries(battleArenas).forEach(([key, arena]) => {
      if (key === name) {
        arena.start();
        requestAnimationFrame(() => arena.resize());
      } else {
        arena.stop();
      }
    });
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showDynamicToast(shift) {
  if (!shift) return;
  clearTimeout(toastTimer);
  const el = els.dynamicToast;
  el.className = 'dynamic-toast ' + shift.direction;
  if (shift.direction === 'up') {
    el.textContent = `▲ Streak Bonus! Difficulty upgraded to ${capitalize(shift.newLevel)}`;
  } else {
    el.textContent = `▼ Adaptive Support: Difficulty adjusted to ${capitalize(shift.newLevel)}`;
  }
  // Force reflow then show
  void el.offsetWidth;
  el.classList.add('show');
  toastTimer = setTimeout(() => {
    el.classList.remove('show');
  }, 3200);
}

// ==================== SIGN IN & PROFILE ====================
const PROVIDER_META = {
  gmail: { label: 'Gmail', emailLabel: 'Gmail Address', placeholder: 'alex@gmail.com' },
  apple: { label: 'Apple', emailLabel: 'Apple ID Email', placeholder: 'alex@icloud.com' },
  email: { label: 'Email', emailLabel: 'Email Address', placeholder: 'alex@school.edu.au' }
};

async function hashPassword(password) {
  if (window.crypto && window.crypto.subtle) {
    const data = new TextEncoder().encode(password);
    const buf = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Simple deterministic fallback for non-secure contexts
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    hash = (hash * 31 + password.charCodeAt(i)) >>> 0;
  }
  return hash.toString(16);
}

function loadProfiles() {
  try {
    const raw = localStorage.getItem(PROFILES_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveProfiles(profiles) {
  try {
    localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
  } catch {
    // Ignore
  }
}

function createEmptySkills() {
  const skills = {};
  TOPICS.forEach((t) => {
    skills[t.id] = 0;
  });
  return skills;
}

function normalizeSkills(rawSkills = {}) {
  const skills = createEmptySkills();
  TOPICS.forEach((t) => {
    const val = Number(rawSkills[t.id]);
    skills[t.id] = Number.isFinite(val) ? Math.max(0, Math.min(1000, Math.round(val))) : 0;
  });
  return skills;
}

function loadGuestSkills() {
  try {
    const raw = localStorage.getItem(GUEST_SKILLS_KEY);
    return normalizeSkills(raw ? JSON.parse(raw) : {});
  } catch {
    return createEmptySkills();
  }
}

function getActiveSkills() {
  return currentUser ? normalizeSkills(currentUser.skills) : loadGuestSkills();
}

function buildCircuitRadarSvg(skills) {
  const cx = 150;
  const cy = 140;
  const maxR = 82;
  const levels = [200, 400, 600, 800, 1000];
  const n = TOPICS.length;

  const pointAt = (index, radius) => {
    const angle = (Math.PI * 2 * index) / n - Math.PI / 2;
    return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius];
  };

  // Concentric hexagonal circuit rings
  const ringsSvg = levels
    .map((lvl) => {
      const r = (lvl / 1000) * maxR;
      const pts = TOPICS.map((_, i) => pointAt(i, r).map((v) => v.toFixed(1)).join(',')).join(' ');
      const cls = lvl === 1000 ? 'radar-ring radar-ring-outer' : 'radar-ring';
      return `<polygon class="${cls}" points="${pts}" />`;
    })
    .join('');

  // Spokes from center to outer ring
  const spokesSvg = TOPICS.map((_, i) => {
    const [x, y] = pointAt(i, maxR);
    return `<line class="radar-spoke" x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" />`;
  }).join('');

  // Player skill energy polygon
  const skillCoords = TOPICS.map((t, i) => {
    const val = Math.max(0, Math.min(1000, skills[t.id] || 0));
    const r = val === 0 ? 7 : 7 + (val / 1000) * (maxR - 7);
    return { topic: t, val, pt: pointAt(i, r) };
  });

  const polyPts = skillCoords.map((c) => c.pt.map((v) => v.toFixed(1)).join(',')).join(' ');

  // Glowing vertex nodes
  const nodesSvg = skillCoords
    .map((c) => {
      const mastered = c.val >= 1000;
      return `<circle class="radar-node${mastered ? ' mastered' : ''}" cx="${c.pt[0].toFixed(1)}" cy="${c.pt[1].toFixed(1)}" r="${mastered ? 5.2 : 3.8}" />`;
    })
    .join('');

  // Perimeter labels
  const labelsSvg = TOPICS.map((t, i) => {
    const [lx, ly] = pointAt(i, maxR + 24);
    const val = Math.max(0, Math.min(1000, skills[t.id] || 0));
    const anchor = lx < cx - 12 ? 'end' : lx > cx + 12 ? 'start' : 'middle';
    const label = TOPIC_RADAR_LABELS[t.id] || t.shortName;
    return `
      <text class="radar-label" x="${lx.toFixed(1)}" y="${(ly - 2).toFixed(1)}" text-anchor="${anchor}">${escapeHtml(label)}</text>
      <text class="radar-score-lbl" x="${lx.toFixed(1)}" y="${(ly + 10).toFixed(1)}" text-anchor="${anchor}">${val}</text>
    `;
  }).join('');

  return `
    <svg class="circuit-radar-svg" viewBox="0 0 300 280" role="img" aria-label="Skill Mastery Radar Matrix">
      ${ringsSvg}
      ${spokesSvg}
      <circle cx="${cx}" cy="${cy}" r="5" fill="rgba(0, 229, 255, 0.55)" />
      <polygon class="radar-poly" points="${polyPts}" />
      ${nodesSvg}
      ${labelsSvg}
    </svg>
  `;
}

function renderChipNode(topic, score, delta = null, statusTag = '', isActiveYear = false, isLocked = false) {
  const clamped = Math.max(0, Math.min(1000, score));
  const rank = getSkillRank(clamped);
  const circumference = 125.66; // 2 * pi * 20
  const offset = circumference - (clamped / 1000) * circumference;
  const glyph = TOPIC_GLYPHS[topic.id] || 'SYS';

  let deltaHtml = '';
  if (delta !== null && delta !== 0) {
    const sign = delta > 0 ? '+' : '';
    deltaHtml = `<span class="skill-delta ${delta > 0 ? 'pos' : 'neg'}">${sign}${delta}</span>`;
  }

  const card = document.createElement('div');
  card.className = `chip-node${rank.mastered ? ' is-mastered' : ''}${isActiveYear ? ' is-active-year' : ''}${isLocked ? ' is-locked-topic' : ''}`;
  card.innerHTML = `
    <div class="chip-gauge-wrap">
      <svg class="chip-gauge-svg" viewBox="0 0 48 48" aria-hidden="true">
        <circle class="chip-gauge-bg" cx="24" cy="24" r="20" />
        <circle class="chip-gauge-fill" cx="24" cy="24" r="20" style="stroke-dasharray:${circumference};stroke-dashoffset:${offset.toFixed(2)};" />
      </svg>
      <span class="chip-gauge-glyph">${glyph}</span>
    </div>
    <div class="chip-node-body">
      <div class="chip-node-title" title="${escapeHtml(topic.name)}">${escapeHtml(topic.shortName)}</div>
      <div class="chip-node-meta">
        <span>${clamped}/1000</span>
        ${deltaHtml}
        <span class="skill-rank-pill${rank.mastered ? ' mastered' : ''}">${rank.label}</span>
      </div>
      ${statusTag ? `<div class="chip-node-tag">${escapeHtml(statusTag)}</div>` : ''}
    </div>
  `;
  return card;
}

function renderMasteryMatrix(radarContainer, listContainer, stageId, skills, deltas = {}) {
  const prog = evaluateStageProgress(stageId, skills);
  const activeIds = new Set(getTopicsForYear(prog.activeYear).map((t) => t.id));
  const upperIds = new Set(prog.upperTopics.map((t) => t.id));

  radarContainer.innerHTML = buildCircuitRadarSvg(skills);
  listContainer.innerHTML = '';

  TOPICS.forEach((topic) => {
    const isActive = activeIds.has(topic.id);
    const isUpperLocked = !prog.promoted && !isActive && upperIds.has(topic.id);
    let tag = '';
    if (isActive) {
      tag = `Active · Year ${prog.activeYear}`;
    } else if (isUpperLocked) {
      tag = `Locked · Year ${prog.stage.upperYear} Unlock`;
    } else if (prog.promoted && prog.baseTopics.some((t) => t.id === topic.id)) {
      tag = `Completed · Year ${prog.stage.baseYear}`;
    } else {
      tag = prog.stage.id === '4' ? 'Stage 5 Topic' : 'Stage 4 Topic';
    }

    const delta = Object.prototype.hasOwnProperty.call(deltas, topic.id) ? deltas[topic.id] : null;
    listContainer.appendChild(
      renderChipNode(topic, skills[topic.id] || 0, delta, tag, isActive, !isActive)
    );
  });
}

function renderProfileSkills() {
  if (!currentUser) {
    els.profileSkillsSection.classList.add('hidden');
    return;
  }
  const skills = normalizeSkills(currentUser.skills);
  const stageId = currentUser.stage || setupState.stage;
  const prog = evaluateStageProgress(stageId, skills);
  els.profileStagePill.textContent = prog.stageCompleted
    ? `${prog.stage.name} · Year ${prog.activeYear} (MASTERED)`
    : `${prog.stage.name} · Year ${prog.activeYear}${prog.promoted ? ' (Promoted)' : ''}`;

  renderMasteryMatrix(els.profileRadarWrap, els.profileSkillsList, stageId, skills);
  els.profileSkillsSection.classList.remove('hidden');
}

function updateProfileSkill(topicId, delta) {
  const skills = getActiveSkills();
  const before = evaluateStageProgress(setupState.stage, skills);

  skills[topicId] = Math.max(0, Math.min(1000, (skills[topicId] || 0) + delta));

  if (currentUser) {
    currentUser.skills = skills;
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(currentUser));
      const profiles = loadProfiles();
      const emailKey = (currentUser.email || '').toLowerCase();
      if (emailKey && profiles[emailKey]) {
        profiles[emailKey].skills = skills;
        saveProfiles(profiles);
      }
    } catch {
      // Ignore
    }
  } else {
    try {
      localStorage.setItem(GUEST_SKILLS_KEY, JSON.stringify(skills));
    } catch {
      // Ignore
    }
  }

  const after = evaluateStageProgress(setupState.stage, skills);
  if (!before.promoted && after.promoted) {
    sessionPromotionMessage = `🏆 PROMOTED TO YEAR ${after.activeYear}! You mastered all Year ${after.stage.baseYear} topics in ${after.stage.name}.`;
    showDynamicToast({ direction: 'up', newLevel: `Year ${after.activeYear} Unlocked!` });
    renderAuthUI();
    applyStageSelection(setupState.stage);
  } else if (!before.stageCompleted && after.stageCompleted) {
    sessionPromotionMessage = `🏆 ${after.stage.name.toUpperCase()} MASTERED! You have achieved the maximum mastery level (Year ${after.activeYear}) for ${after.stage.name}.`;
    showDynamicToast({ direction: 'up', newLevel: `${after.stage.name} Mastered!` });
    renderAuthUI();
    applyStageSelection(setupState.stage);
  }
}

function setProfileStageUI(stageId) {
  activeProfileStage = String(stageId || '4');
  els.profileStageSelector.querySelectorAll('.profile-year-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.profileStage === activeProfileStage);
  });
}

function applyStageSelection(stageId) {
  setupState.stage = String(stageId || '4');
  const prog = evaluateStageProgress(setupState.stage, getActiveSkills());
  setupState.year = String(prog.activeYear);

  els.stageSelector.querySelectorAll('.stage-card').forEach((card) => {
    card.classList.toggle('active', card.dataset.stage === setupState.stage);
  });

  // Render visual Stage Promotion Track (Lower Year -> Upper Year, capped at Upper Year)
  const lowerCls = prog.promoted ? 'completed' : 'current';
  const lowerIcon = prog.promoted ? '✓' : '●';
  const upperCls = prog.stageCompleted ? 'completed' : prog.promoted ? 'current' : 'locked';
  const upperIcon = prog.stageCompleted ? '🏆' : prog.promoted ? '★' : '🔒';

  els.stageTrack.innerHTML = `
    <span class="track-node ${lowerCls}">${lowerIcon} Year ${prog.stage.baseYear}</span>
    <span class="track-link${prog.promoted ? ' unlocked' : ''}"></span>
    <span class="track-node ${upperCls}">${upperIcon} Year ${prog.stage.upperYear} (Max)</span>
  `;

  if (prog.stageCompleted) {
    els.stageStatusText.textContent = `${prog.stage.name} Mastered! You've reached the maximum level (Year ${prog.stage.upperYear}) for ${prog.stage.name}.`;
  } else if (prog.promoted) {
    els.stageStatusText.textContent = `Promoted to Year ${prog.stage.upperYear} (top of ${prog.stage.name}) · ${prog.upperMasteredCount}/${prog.upperTopics.length} Year ${prog.stage.upperYear} topics mastered.`;
  } else {
    els.stageStatusText.textContent = `Active: Year ${prog.stage.baseYear} · Master all ${prog.baseTopics.length} Year ${prog.stage.baseYear} topics (${prog.baseMasteredCount}/${prog.baseTopics.length} at 1000/1000) to unlock Year ${prog.stage.upperYear}.`;
  }

  const yearTopics = getTopicsForYear(setupState.year);
  setupState.selectedTopics = new Set(yearTopics.map((t) => t.id));
  renderTopicCards();
  updateLaunchSummary();
}

function loadSavedUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed.stage) {
      parsed.stage = Number(parsed.year) >= 9 ? '5' : '4';
    }
    parsed.stage = String(parsed.stage);
    parsed.skills = normalizeSkills(parsed.skills);
    return parsed;
  } catch {
    return null;
  }
}

function saveUser(user) {
  currentUser = user;
  try {
    if (user) {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      localStorage.setItem(NAME_KEY, user.username);
    } else {
      localStorage.removeItem(USER_KEY);
    }
  } catch {
    // Ignore
  }
  renderAuthUI();
}

function renderAuthUI() {
  if (currentUser) {
    els.openSigninBtn.classList.add('hidden');
    els.profileChipBtn.classList.remove('hidden');
    els.profileAvatar.textContent = (currentUser.username || 'P').charAt(0).toUpperCase();
    els.profileUsername.textContent = currentUser.username;
    const prog = evaluateStageProgress(currentUser.stage || '4', currentUser.skills);
    els.profileProvider.textContent = `${prog.stage.name} · Yr ${prog.activeYear}`;

    setupState.studentName = currentUser.username;
  } else {
    els.openSigninBtn.classList.remove('hidden');
    els.profileChipBtn.classList.add('hidden');
    setupState.studentName = '';
  }
}

function setProviderUI(provider) {
  activeProvider = provider;
  const meta = PROVIDER_META[provider] || PROVIDER_META.email;
  els.signinModal.querySelectorAll('.provider-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.provider === provider);
  });
  els.signinEmailLabel.textContent = meta.emailLabel;
  els.signinEmailInput.placeholder = meta.placeholder;
}

function openSigninModal() {
  els.signinError.classList.add('hidden');
  els.signinPasswordInput.type = 'password';
  els.togglePasswordBtn.textContent = 'Show';
  els.signinPasswordInput.value = '';

  if (currentUser) {
    els.signinModalTitle.textContent = 'Manage Player Profile';
    els.signinSubmitBtn.textContent = 'Update Profile';
    els.signoutBtn.classList.remove('hidden');
    setProviderUI(currentUser.provider || 'gmail');
    setProfileStageUI(currentUser.stage || setupState.stage);
    els.signinEmailInput.value = currentUser.email || '';
    els.signinUsernameInput.value = currentUser.username || '';
    els.signinPasswordHint.textContent = '(leave blank to keep current)';
    els.signinPasswordInput.placeholder = 'Enter new password (optional)';
    els.signinPasswordInput.required = false;
    renderProfileSkills();
  } else {
    els.signinModalTitle.textContent = 'Sign In / Create Profile';
    els.signinSubmitBtn.textContent = 'Save & Sign In';
    els.signoutBtn.classList.add('hidden');
    setProviderUI(activeProvider);
    setProfileStageUI(setupState.stage);
    els.signinEmailInput.value = '';
    els.signinUsernameInput.value = setupState.studentName || '';
    els.signinPasswordHint.textContent = '(min. 8 characters)';
    els.signinPasswordInput.placeholder = 'Enter password (8+ characters)';
    els.signinPasswordInput.required = true;
    els.profileSkillsSection.classList.add('hidden');
  }
  els.signinModal.classList.remove('hidden');
  setTimeout(() => els.signinEmailInput.focus(), 40);
}

function closeSigninModal() {
  els.signinModal.classList.add('hidden');
}

function initAuthListeners() {
  currentUser = loadSavedUser();
  if (currentUser && currentUser.stage) {
    setupState.stage = String(currentUser.stage);
  }
  renderAuthUI();

  els.openSigninBtn.addEventListener('click', openSigninModal);
  els.profileChipBtn.addEventListener('click', openSigninModal);
  els.closeSigninBtn.addEventListener('click', closeSigninModal);

  els.profileStageSelector.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-profile-stage]');
    if (!btn) return;
    setProfileStageUI(btn.dataset.profileStage);
  });

  els.signinModal.addEventListener('click', (e) => {
    if (e.target === els.signinModal) closeSigninModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !els.signinModal.classList.contains('hidden')) {
      closeSigninModal();
    }
  });

  els.signinModal.querySelectorAll('.provider-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      setProviderUI(btn.dataset.provider);
      els.signinError.classList.add('hidden');
    });
  });

  els.togglePasswordBtn.addEventListener('click', () => {
    const isHidden = els.signinPasswordInput.type === 'password';
    els.signinPasswordInput.type = isHidden ? 'text' : 'password';
    els.togglePasswordBtn.textContent = isHidden ? 'Hide' : 'Show';
  });

  els.signoutBtn.addEventListener('click', () => {
    saveUser(null);
    closeSigninModal();
  });

  els.signinForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = els.signinEmailInput.value.trim();
    const emailKey = email.toLowerCase();
    const username = els.signinUsernameInput.value.trim();
    const password = els.signinPasswordInput.value;

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      els.signinError.textContent = 'Please enter a valid email address.';
      els.signinError.classList.remove('hidden');
      els.signinEmailInput.focus();
      return;
    }

    if (username.length < 2) {
      els.signinError.textContent = 'Please enter a username (at least 2 characters).';
      els.signinError.classList.remove('hidden');
      els.signinUsernameInput.focus();
      return;
    }

    const profiles = loadProfiles();
    const existing = profiles[emailKey];

    // Creating a new profile or signing in while signed out requires a password
    if (!currentUser) {
      if (password.length < 8) {
        els.signinError.textContent = 'Password is required and must be at least 8 characters.';
        els.signinError.classList.remove('hidden');
        els.signinPasswordInput.focus();
        return;
      }

      const passwordHash = await hashPassword(password);

      if (existing && existing.passwordHash && existing.passwordHash !== passwordHash) {
        els.signinError.textContent = 'Incorrect password for this profile. Please try again.';
        els.signinError.classList.remove('hidden');
        els.signinPasswordInput.focus();
        return;
      }

      const preservedSkills = existing ? normalizeSkills(existing.skills) : createEmptySkills();
      const profile = {
        provider: activeProvider,
        email,
        username,
        stage: activeProfileStage,
        skills: preservedSkills,
        passwordHash
      };
      profiles[emailKey] = profile;
      saveProfiles(profiles);
      saveUser({
        provider: activeProvider,
        email,
        username,
        stage: activeProfileStage,
        skills: preservedSkills
      });
      applyStageSelection(activeProfileStage);
      closeSigninModal();
      return;
    }

    // Updating an existing signed-in profile
    if (password && password.length < 8) {
      els.signinError.textContent = 'New password must be at least 8 characters.';
      els.signinError.classList.remove('hidden');
      els.signinPasswordInput.focus();
      return;
    }

    const updatedHash = password
      ? await hashPassword(password)
      : existing?.passwordHash || '';
    const updatedSkills = normalizeSkills(currentUser.skills || existing?.skills);

    profiles[emailKey] = {
      provider: activeProvider,
      email,
      username,
      stage: activeProfileStage,
      skills: updatedSkills,
      passwordHash: updatedHash
    };
    saveProfiles(profiles);
    saveUser({
      provider: activeProvider,
      email,
      username,
      stage: activeProfileStage,
      skills: updatedSkills
    });
    applyStageSelection(activeProfileStage);
    closeSigninModal();
  });
}

// ==================== SETUP SCREEN ====================
function renderTopicCards() {
  const availableTopics = getTopicsForYear(setupState.year);
  const availableIds = new Set(availableTopics.map((t) => t.id));

  // Keep only selected topics that belong to the current year
  setupState.selectedTopics = new Set(
    [...setupState.selectedTopics].filter((id) => availableIds.has(id))
  );
  if (setupState.selectedTopics.size === 0) {
    availableTopics.forEach((t) => setupState.selectedTopics.add(t.id));
  }

  els.topicsSelector.innerHTML = '';
  availableTopics.forEach((topic) => {
    const count = QUESTIONS.filter((q) => q.topic === topic.id).length;
    const isActive = setupState.selectedTopics.has(topic.id);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `topic-card${isActive ? ' active' : ''}`;
    btn.dataset.topic = topic.id;
    btn.innerHTML = `
      <span class="topic-strand">${escapeHtml(topic.strand)}</span>
      <span class="topic-name">${escapeHtml(topic.name)}</span>
      <span class="topic-count">∞ dynamic questions</span>
    `;
    btn.addEventListener('click', () => {
      if (setupState.selectedTopics.has(topic.id)) {
        if (setupState.selectedTopics.size > 1) {
          setupState.selectedTopics.delete(topic.id);
        }
      } else {
        setupState.selectedTopics.add(topic.id);
      }
      renderTopicCards();
      updateLaunchSummary();
    });
    els.topicsSelector.appendChild(btn);
  });

  const allSelected = setupState.selectedTopics.size === availableTopics.length;
  els.toggleAllTopics.textContent = allSelected
    ? `All ${availableTopics.length} Year ${setupState.year} Topics Selected`
    : `Select All Year ${setupState.year} Topics`;
}

function updateLaunchSummary() {
  const availableTopics = getTopicsForYear(setupState.year);
  const stageLabel = `Stage ${setupState.stage} · Year ${setupState.year}`;
  const diffLabel = `${capitalize(setupState.difficultyMode)} difficulty`;
  const topicCount = setupState.selectedTopics.size;
  const topicLabel =
    topicCount === availableTopics.length
      ? `All ${availableTopics.length} Topics`
      : topicCount === 1
        ? getTopicById([...setupState.selectedTopics][0]).shortName
        : `${topicCount} Topics`;
  els.launchSummary.textContent = `Ready: ${setupState.length} unique questions · ${diffLabel} · ${stageLabel} · ${topicLabel} · ✦ Procedural Generator`;
}

function initSetupListeners() {
  els.stageSelector.addEventListener('click', (e) => {
    const card = e.target.closest('[data-stage]');
    if (!card) return;
    applyStageSelection(card.dataset.stage);
  });

  els.difficultySelector.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-difficulty]');
    if (!btn) return;
    setupState.difficultyMode = btn.dataset.difficulty;
    els.difficultySelector.querySelectorAll('.diff-card').forEach((c) => c.classList.remove('active'));
    btn.classList.add('active');
    updateLaunchSummary();
  });

  els.toggleAllTopics.addEventListener('click', () => {
    const availableTopics = getTopicsForYear(setupState.year);
    if (setupState.selectedTopics.size === availableTopics.length) {
      setupState.selectedTopics = new Set([availableTopics[0].id]);
    } else {
      setupState.selectedTopics = new Set(availableTopics.map((t) => t.id));
    }
    renderTopicCards();
    updateLaunchSummary();
  });

  els.lengthSelector.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-length]');
    if (!btn) return;
    setupState.length = Number(btn.dataset.length);
    els.lengthSelector.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
    btn.classList.add('active');
    updateLaunchSummary();
  });

  els.startQuizBtn.addEventListener('click', startQuiz);
  els.brandHome.addEventListener('click', () => switchView('setup'));
  els.brandHome.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') switchView('setup');
  });
}

// ==================== QUIZ FLOW ====================
function startQuiz() {
  const availableTopics = getTopicsForYear(setupState.year);
  const topicsArr =
    setupState.selectedTopics.size === availableTopics.length
      ? ['all']
      : [...setupState.selectedTopics];

  sessionSkillDeltas = {};
  sessionPromotionMessage = '';
  session = new QuizSession({
    studentName: setupState.studentName,
    year: setupState.year,
    topics: topicsArr,
    difficultyMode: setupState.difficultyMode,
    questionType: setupState.questionType,
    length: setupState.length
  });

  if (battleArenas) {
    battleArenas.quiz.resetCombat();
  }
  switchView('quiz');
  loadNextQuestion();
}

function updateHud(question) {
  const total = session.config.length;
  const currentNum = Math.min(session.currentIndex + 1, total);
  const progressPct = (session.currentIndex / total) * 100;

  els.hudQCounter.textContent = `Question ${currentNum} / ${total}`;
  els.hudScore.textContent = `Score: ${session.score}`;
  els.hudProgressFill.style.width = `${progressPct}%`;
  els.hudStreak.textContent = `${session.streak}`;

  const activeDiff =
    session.config.difficultyMode === 'dynamic'
      ? session.currentDifficulty
      : question
        ? question.difficulty
        : session.currentDifficulty;

  els.hudDiffLabel.textContent =
    session.config.difficultyMode === 'dynamic'
      ? 'DYNAMIC TIER'
      : session.config.difficultyMode === 'mixed'
        ? 'MIXED TIER'
        : 'DIFFICULTY';

  els.hudDiffPill.textContent = capitalize(activeDiff);
  els.hudDiffPill.className = `diff-pill ${activeDiff}`;

  // Dynamic adaptive streak pips
  els.dynamicPips.innerHTML = '';
  if (session.config.difficultyMode === 'dynamic') {
    for (let i = 0; i < 2; i++) {
      const pip = document.createElement('span');
      pip.className = 'pip';
      if (session.consecutiveCorrect > i) pip.classList.add('up');
      else if (session.consecutiveWrong > i) pip.classList.add('down');
      els.dynamicPips.appendChild(pip);
    }
  }
}

function loadNextQuestion() {
  const q = session.nextQuestion();
  if (!q) {
    switchView('results');
    renderResults();
    return;
  }

  currentSubmitted = false;
  selectedMcqIndex = null;
  removedLineIndices = new Set();
  removeTextMode = false;

  updateHud(q);

  // Badges
  const topic = getTopicById(q.topic);
  els.qTopicTag.textContent = topic.shortName;
  els.qTypeTag.textContent = formatTypeLabel(q.type);
  els.qDiffTag.textContent = capitalize(q.difficulty);
  els.qDiffTag.className = `meta-tag tag-diff ${q.difficulty}`;

  const maxAttempts = session.getMaxAttempts(q);
  if (maxAttempts > 1) {
    els.qAttemptsTag.textContent = `${maxAttempts} attempts`;
    els.qAttemptsTag.className = 'meta-tag tag-attempts';
  } else {
    els.qAttemptsTag.className = 'meta-tag tag-attempts hidden';
  }

  if (q.language) {
    els.qLangTag.textContent = q.language;
    els.qLangTag.classList.remove('hidden');
  } else {
    els.qLangTag.classList.add('hidden');
  }

  els.qAiTag.classList.toggle('hidden', !q.aiGenerated);

  els.qPrompt.innerHTML = formatRichText(q.prompt);

  // Reset UI states
  els.hintBox.classList.add('hidden');
  els.hintText.innerHTML = formatRichText(q.hint || '');
  els.hintBtn.textContent = 'Show Hint';
  els.hintBtn.classList.remove('hidden');

  els.feedbackPanel.classList.add('hidden');
  els.feedbackSolutionWrap.classList.add('hidden');
  els.submitAnswerBtn.classList.remove('hidden');
  els.submitAnswerBtn.disabled = false;
  els.nextQuestionBtn.classList.add('hidden');

  els.resetCodeBtn.classList.toggle('hidden', q.type !== 'add-code');
  els.toggleRemoveModeBtn.classList.toggle('hidden', q.type !== 'remove-code');
  els.toggleRemoveModeBtn.textContent = 'Switch to Text Editor';

  renderQuestionInteractive(q);
}

function renderQuestionInteractive(q) {
  els.qInteractive.innerHTML = '';

  if (q.type === 'mcq') {
    const list = document.createElement('div');
    list.className = 'mcq-list';
    const letters = ['A', 'B', 'C', 'D'];

    q.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mcq-option';
      btn.dataset.index = idx;
      btn.innerHTML = `
        <span class="mcq-letter">${letters[idx]}</span>
        <span class="mcq-text">${formatRichText(opt)}</span>
      `;
      btn.addEventListener('click', () => {
        if (currentSubmitted) return;
        selectedMcqIndex = idx;
        list.querySelectorAll('.mcq-option').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
      });
      list.appendChild(btn);
    });
    els.qInteractive.appendChild(list);
    return;
  }

  if (q.type === 'add-code') {
    renderCodeEditor(q.starterCode, q.language || 'Code', 'Add the required code below (Tab inserts 2 spaces)');
    return;
  }

  if (q.type === 'remove-code') {
    if (removeTextMode) {
      renderCodeEditor(
        q.codeLines.join('\n'),
        q.language || 'Code',
        'Delete the line(s) that should not be there'
      );
    } else {
      renderRemoveLinePicker(q);
    }
  }
}

function renderCodeEditor(initialText, language, helperLabel) {
  const shell = document.createElement('div');
  shell.className = 'code-shell';
  shell.innerHTML = `
    <div class="code-toolbar">
      <span>${escapeHtml(language)} Editor</span>
      <span>${escapeHtml(helperLabel)}</span>
    </div>
    <div class="code-editor-wrap">
      <div class="code-gutter" id="code-gutter"></div>
      <textarea
        id="code-textarea"
        class="code-textarea"
        spellcheck="false"
        autocomplete="off"
        autocorrect="off"
        autocapitalize="off"
        aria-label="Code Editor"
      ></textarea>
    </div>
  `;
  els.qInteractive.appendChild(shell);

  const textarea = shell.querySelector('#code-textarea');
  const gutter = shell.querySelector('#code-gutter');
  textarea.value = initialText;

  const updateGutter = () => {
    const lineCount = Math.max(textarea.value.split('\n').length, 6);
    gutter.innerHTML = Array.from({ length: lineCount }, (_, i) => i + 1).join('<br>');
  };
  updateGutter();

  textarea.addEventListener('input', updateGutter);
  textarea.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      textarea.value = textarea.value.substring(0, start) + '  ' + textarea.value.substring(end);
      textarea.selectionStart = textarea.selectionEnd = start + 2;
      updateGutter();
    }
  });
}

function renderRemoveLinePicker(q) {
  const wrap = document.createElement('div');
  wrap.innerHTML = `
    <p class="remove-instructions">
      Click any line of code below to mark it for <strong>removal</strong>, then click <strong>Check Answer</strong>.
    </p>
  `;

  const shell = document.createElement('div');
  shell.className = 'code-shell';
  shell.innerHTML = `
    <div class="code-toolbar">
      <span>${escapeHtml(q.language || 'Code')} · Line Removal Mode</span>
      <span id="remove-count-label">0 lines marked</span>
    </div>
    <div class="remove-lines-list" id="remove-lines-list"></div>
  `;

  const list = shell.querySelector('#remove-lines-list');
  const countLabel = shell.querySelector('#remove-count-label');

  q.codeLines.forEach((line, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'code-line-btn';
    btn.dataset.lineIndex = idx;
    btn.innerHTML = `
      <span class="code-line-num">${idx + 1}</span>
      <span class="code-line-text">${escapeHtml(line)}</span>
      <span class="code-line-badge">REMOVE</span>
    `;
    btn.addEventListener('click', () => {
      if (currentSubmitted) return;
      if (removedLineIndices.has(idx)) {
        removedLineIndices.delete(idx);
        btn.classList.remove('marked-remove');
      } else {
        removedLineIndices.add(idx);
        btn.classList.add('marked-remove');
      }
      const n = removedLineIndices.size;
      countLabel.textContent = `${n} line${n === 1 ? '' : 's'} marked`;
    });
    list.appendChild(btn);
  });

  wrap.appendChild(shell);
  els.qInteractive.appendChild(wrap);
}

function handleSubmitAnswer() {
  if (currentSubmitted || !session || !session.currentQuestion) return;
  const q = session.currentQuestion;
  let submission = {};

  if (q.type === 'mcq') {
    if (selectedMcqIndex === null) {
      els.feedbackPanel.className = 'feedback-panel is-wrong';
      els.feedbackIcon.textContent = '!';
      els.feedbackTitle.textContent = 'Select an option first';
      els.feedbackMessage.textContent = 'Please choose one of the options (A–D) before checking your answer.';
      els.feedbackExplanation.textContent = '';
      els.feedbackSolutionWrap.classList.add('hidden');
      return;
    }
    submission = { selectedIndex: selectedMcqIndex };
  } else if (q.type === 'add-code') {
    const textarea = document.getElementById('code-textarea');
    submission = { code: textarea ? textarea.value : '' };
  } else if (q.type === 'remove-code') {
    if (removeTextMode) {
      const textarea = document.getElementById('code-textarea');
      submission = { mode: 'text', code: textarea ? textarea.value : '' };
    } else {
      submission = { mode: 'lines', removedIndices: [...removedLineIndices] };
    }
  }

  const record = session.submitCurrentAnswer(submission);

  // If first miss on a 2-attempt coding challenge, keep editor unlocked and nudge student!
  if (!record.finalized) {
    els.qAttemptsTag.textContent = `${record.attemptsRemaining} attempt left`;
    els.qAttemptsTag.className = 'meta-tag tag-attempts last-try';
    els.feedbackPanel.className = 'feedback-panel is-retry';
    els.feedbackIcon.textContent = '↻';
    els.feedbackTitle.textContent = 'Not Quite — 1 Attempt Left!';
    els.feedbackMessage.textContent = record.feedback;
    els.feedbackExplanation.textContent = '';
    els.feedbackSolutionWrap.classList.add('hidden');
    return;
  }

  currentSubmitted = true;
  lastQuestionWasCorrect = record.isCorrect;

  // Update per-topic Skill Rating (0 - 1000)
  const delta = calculateSkillDelta(q, record.isCorrect, record.attemptsUsed, session.streak);
  sessionSkillDeltas[q.topic] = (sessionSkillDeltas[q.topic] || 0) + delta;
  updateProfileSkill(q.topic, delta);

  // Trigger Robot Battle punch/kick animation above the question!
  if (battleArenas && battleArenas.quiz) {
    const totalQ = Math.max(1, session.config.length);
    const wrongCount = session.results.length - session.score;
    const evilHp = Math.max(8, Math.round(100 - (session.score / totalQ) * 92));
    const goodHp = Math.max(8, Math.round(100 - (wrongCount / totalQ) * 92));
    battleArenas.quiz.setHp(goodHp, evilHp);
    battleArenas.quiz.triggerHit(record.isCorrect ? 'good' : 'evil');
  }

  // Reveal visual highlights on interactive elements
  if (q.type === 'mcq') {
    els.qInteractive.querySelectorAll('.mcq-option').forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === q.correctIndex) btn.classList.add('correct');
      else if (idx === selectedMcqIndex && !record.isCorrect) btn.classList.add('wrong');
    });
  } else if (q.type === 'add-code') {
    const textarea = document.getElementById('code-textarea');
    if (textarea) textarea.readOnly = true;
  } else if (q.type === 'remove-code' && !removeTextMode) {
    const expectedSet = new Set(q.removeIndices);
    els.qInteractive.querySelectorAll('.code-line-btn').forEach((btn, idx) => {
      btn.disabled = true;
      if (expectedSet.has(idx) && removedLineIndices.has(idx)) {
        btn.classList.add('reveal-correct-remove');
      } else if (expectedSet.has(idx) && !removedLineIndices.has(idx)) {
        btn.classList.add('reveal-missed-remove');
      }
    });
  }

  // Feedback panel
  els.feedbackPanel.className = `feedback-panel ${record.isCorrect ? 'is-correct' : 'is-wrong'}`;
  els.feedbackIcon.textContent = record.isCorrect ? '✓' : '✕';
  els.feedbackTitle.textContent = record.isCorrect ? 'Correct!' : 'Not Quite Right';
  els.feedbackMessage.textContent = record.feedback;
  els.feedbackExplanation.innerHTML = formatRichText(q.explanation || '');

  // Show Model Solution for code challenges
  if (q.type === 'add-code') {
    els.feedbackSolutionCode.textContent = q.solutionCode;
    els.feedbackSolutionWrap.classList.remove('hidden');
  } else if (q.type === 'remove-code') {
    const expectedSet = new Set(q.removeIndices);
    const cleaned = q.codeLines.filter((_, i) => !expectedSet.has(i)).join('\n');
    els.feedbackSolutionCode.textContent = cleaned;
    els.feedbackSolutionWrap.classList.remove('hidden');
  } else {
    els.feedbackSolutionWrap.classList.add('hidden');
  }

  // Update HUD & Dynamic toast
  updateHud(q);
  els.hudProgressFill.style.width = `${(session.currentIndex / session.config.length) * 100}%`;
  if (record.dynamicShift) {
    showDynamicToast(record.dynamicShift);
  }

  els.submitAnswerBtn.classList.add('hidden');
  els.nextQuestionBtn.classList.remove('hidden');
  els.nextQuestionBtn.textContent =
    session.currentIndex >= session.config.length ? 'View Results →' : 'Next Question →';
}

function triggerNextWithAnimation() {
  if (isTransitioning || !session) return;

  // If this was the final question, go straight to results
  if (session.currentIndex >= session.config.length) {
    loadNextQuestion();
    return;
  }

  const wasCorrect = Boolean(lastQuestionWasCorrect);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reducedMotion) {
    loadNextQuestion();
    return;
  }

  isTransitioning = true;
  els.nextQuestionBtn.disabled = true;

  const overlay = els.questionTransition;
  overlay.className = `q-transition ${wasCorrect ? 'is-correct' : 'is-wrong'}`;
  if (wasCorrect) {
    els.qTransIcon.textContent = '⚡';
    els.qTransText.textContent =
      session.streak >= 2
        ? `STREAK ×${session.streak} · CIRCUIT SURGE`
        : 'CIRCUIT LOCKED · NEXT NODE';
  } else {
    els.qTransIcon.textContent = '⚠';
    els.qTransText.textContent = 'SIGNAL MISS · RECALIBRATING';
  }

  // Force animation restart
  void overlay.offsetWidth;

  setTimeout(() => {
    loadNextQuestion();
    els.questionCard.classList.remove('enter-correct', 'enter-wrong');
    void els.questionCard.offsetWidth;
    els.questionCard.classList.add(wasCorrect ? 'enter-correct' : 'enter-wrong');
  }, 680);

  setTimeout(() => {
    overlay.className = 'q-transition hidden';
    els.questionCard.classList.remove('enter-correct', 'enter-wrong');
    els.nextQuestionBtn.disabled = false;
    isTransitioning = false;
  }, 1420);
}

function initQuizListeners() {
  els.quitQuizBtn.addEventListener('click', () => switchView('setup'));

  els.hintBtn.addEventListener('click', () => {
    const isHidden = els.hintBox.classList.contains('hidden');
    els.hintBox.classList.toggle('hidden', !isHidden);
    els.hintBtn.textContent = isHidden ? 'Hide Hint' : 'Show Hint';
  });

  els.resetCodeBtn.addEventListener('click', () => {
    if (currentSubmitted || !session || !session.currentQuestion) return;
    const textarea = document.getElementById('code-textarea');
    if (textarea) {
      textarea.value = session.currentQuestion.starterCode;
      textarea.dispatchEvent(new Event('input'));
    }
  });

  els.toggleRemoveModeBtn.addEventListener('click', () => {
    if (currentSubmitted || !session || !session.currentQuestion) return;
    removeTextMode = !removeTextMode;
    removedLineIndices = new Set();
    els.toggleRemoveModeBtn.textContent = removeTextMode
      ? 'Switch to Click-to-Remove Lines'
      : 'Switch to Text Editor';
    renderQuestionInteractive(session.currentQuestion);
  });

  els.submitAnswerBtn.addEventListener('click', handleSubmitAnswer);
  els.nextQuestionBtn.addEventListener('click', triggerNextWithAnimation);

  // Keyboard shortcuts for MCQ
  document.addEventListener('keydown', (e) => {
    if (!views.quiz.classList.contains('active') || !session || !session.currentQuestion) return;
    if (document.activeElement && document.activeElement.tagName === 'TEXTAREA') return;

    const q = session.currentQuestion;
    if (q.type === 'mcq' && !currentSubmitted && ['1', '2', '3', '4'].includes(e.key)) {
      const idx = Number(e.key) - 1;
      const btn = els.qInteractive.querySelector(`.mcq-option[data-index="${idx}"]`);
      if (btn) btn.click();
    } else if (e.key === 'Enter' && currentSubmitted && !isTransitioning) {
      e.preventDefault();
      triggerNextWithAnimation();
    }
  });
}

// ==================== RESULTS SCREEN ====================
function renderResults() {
  const summary = session.getSummary();
  lastSummary = summary;
  showWrongOnly = false;
  els.filterWrongBtn.textContent = 'Show Missed Only';
  els.copySummaryBtn.textContent = 'Copy Summary';

  // Launch Results KO Finale Animation (>= 50%: Good Robot KOs Evil Robot; < 50%: Opposite!)
  if (battleArenas && battleArenas.results) {
    battleArenas.results.resetCombat();
    const won = summary.accuracy >= 50;
    battleArenas.results.setHp(won ? 75 : 22, won ? 22 : 75);
    setTimeout(() => {
      if (views.results.classList.contains('active')) {
        battleArenas.results.triggerKO(won ? 'good' : 'evil');
      }
    }, 220);
  }

  // Gauge animation (circumference = 2 * pi * 66 = 414.69)
  const circumference = 414.69;
  const offset = circumference - (summary.accuracy / 100) * circumference;
  els.resultsGaugeCircle.style.transition = 'none';
  els.resultsGaugeCircle.style.strokeDashoffset = `${circumference}`;
  void els.resultsGaugeCircle.getBoundingClientRect();
  els.resultsGaugeCircle.style.transition = '';
  requestAnimationFrame(() => {
    els.resultsGaugeCircle.style.strokeDashoffset = `${offset}`;
  });

  els.resAccuracy.textContent = `${summary.accuracy}%`;
  els.resRank.textContent = summary.rank.toUpperCase();
  const namePrefix = summary.studentName ? `${summary.studentName} · ` : '';
  els.resStatsLine.textContent = `${namePrefix}You answered ${summary.score} out of ${summary.total} correctly · Best Streak: ${summary.bestStreak} · Mode: ${capitalize(session.config.difficultyMode)}`;
  els.resSupplementNote.classList.toggle('hidden', !summary.supplementedNote);

  // Dynamic / Mixed Trajectory Chart
  const showTraj =
    session.config.difficultyMode === 'dynamic' || session.config.difficultyMode === 'mixed';
  els.trajectoryPanel.classList.toggle('hidden', !showTraj);
  if (showTraj) {
    els.trajectoryChart.innerHTML = '';
    summary.results.forEach((r, i) => {
      const wrap = document.createElement('div');
      wrap.className = 'traj-bar-wrap';
      wrap.title = `Q${i + 1}: ${capitalize(r.question.difficulty)} (${r.isCorrect ? 'Correct' : 'Missed'})`;
      wrap.innerHTML = `
        <div class="traj-bar ${r.question.difficulty} ${r.isCorrect ? '' : 'wrong'}"></div>
        <span class="traj-label">Q${i + 1}</span>
      `;
      els.trajectoryChart.appendChild(wrap);
    });
  }

  // Session Skill Mastery Matrix (0 - 1000)
  const skills = getActiveSkills();
  const prog = evaluateStageProgress(setupState.stage, skills);
  els.resStageBadge.textContent = prog.stageCompleted
    ? `${prog.stage.name} · Year ${prog.activeYear} (MASTERED)`
    : `${prog.stage.name} · Year ${prog.activeYear}${prog.promoted ? ' (Promoted)' : ''}`;

  if (sessionPromotionMessage) {
    els.resPromotionCallout.textContent = sessionPromotionMessage;
    els.resPromotionCallout.classList.remove('hidden');
  } else {
    els.resPromotionCallout.classList.add('hidden');
  }

  renderMasteryMatrix(els.resRadarWrap, els.resSkillsList, setupState.stage, skills, sessionSkillDeltas);
  els.resSkillsPanel.classList.remove('hidden');

  // Topic Breakdown
  els.resTopicBreakdown.innerHTML = '';
  Object.entries(summary.byTopic).forEach(([topicId, stats]) => {
    const pct = Math.round((stats.correct / stats.total) * 100);
    const row = document.createElement('div');
    row.className = 'breakdown-row';
    row.innerHTML = `
      <div class="breakdown-meta">
        <span class="breakdown-name">${escapeHtml(getTopicById(topicId).shortName)}</span>
        <span class="breakdown-val">${stats.correct}/${stats.total} (${pct}%)</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill" style="width: ${pct}%"></div>
      </div>
    `;
    els.resTopicBreakdown.appendChild(row);
  });

  // Format Breakdown
  els.resTypeBreakdown.innerHTML = '';
  Object.entries(summary.byType).forEach(([typeKey, stats]) => {
    if (stats.total === 0) return;
    const pct = Math.round((stats.correct / stats.total) * 100);
    const row = document.createElement('div');
    row.className = 'breakdown-row';
    row.innerHTML = `
      <div class="breakdown-meta">
        <span class="breakdown-name">${escapeHtml(formatTypeLabel(typeKey))}</span>
        <span class="breakdown-val">${stats.correct}/${stats.total} (${pct}%)</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill" style="width: ${pct}%"></div>
      </div>
    `;
    els.resTypeBreakdown.appendChild(row);
  });

  renderReviewList(summary.results);
}

function renderReviewList(results) {
  els.resReviewList.innerHTML = '';
  const filtered = showWrongOnly ? results.filter((r) => !r.isCorrect) : results;

  if (filtered.length === 0) {
    els.resReviewList.innerHTML =
      '<p class="review-exp">Flawless run! There are no missed questions to review.</p>';
    return;
  }

  filtered.forEach((r, idx) => {
    const q = r.question;
    const item = document.createElement('div');
    item.className = `review-item ${r.isCorrect ? 'correct' : 'wrong'}`;

    let solutionSnippet = '';
    if (q.type === 'add-code') {
      solutionSnippet = `<pre class="solution-code"><code>${escapeHtml(q.solutionCode)}</code></pre>`;
    } else if (q.type === 'remove-code') {
      const removed = q.removeIndices.map((i) => `Line ${i + 1}: ${q.codeLines[i]}`).join('\n');
      solutionSnippet = `<pre class="solution-code"><code>Line(s) to remove:\n${escapeHtml(removed)}</code></pre>`;
    } else {
      solutionSnippet = `<p class="review-exp"><strong>Correct Answer:</strong> ${formatRichText(q.options[q.correctIndex])}</p>`;
    }

    item.innerHTML = `
      <div class="review-top">
        <span class="review-status">${r.isCorrect ? '✓ CORRECT' : '✕ MISSED'}</span>
        <span>${escapeHtml(getTopicById(q.topic).shortName)} · ${formatTypeLabel(q.type)} · ${capitalize(q.difficulty)}</span>
      </div>
      <p class="review-prompt"><strong>#${idx + 1}:</strong> ${formatRichText(q.prompt)}</p>
      ${solutionSnippet}
      <p class="review-exp" style="margin-top:6px;">${formatRichText(q.explanation)}</p>
    `;
    els.resReviewList.appendChild(item);
  });
}

function initResultsListeners() {
  els.copySummaryBtn.addEventListener('click', async () => {
    if (!lastSummary) return;
    const text = buildTextSummary(lastSummary, (id) => getTopicById(id).shortName);
    try {
      await navigator.clipboard.writeText(text);
      els.copySummaryBtn.textContent = 'Copied Summary!';
      setTimeout(() => {
        els.copySummaryBtn.textContent = 'Copy Summary';
      }, 2200);
    } catch {
      window.prompt('Copy your quiz summary:', text);
    }
  });

  els.downloadCsvBtn.addEventListener('click', () => {
    if (!lastSummary) return;
    const csv = buildTeacherCsv(lastSummary, (id) => getTopicById(id).name);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const safeName = (lastSummary.studentName || 'student')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'student';
    const dateSlug = new Date().toISOString().slice(0, 10);
    const a = document.createElement('a');
    a.href = url;
    a.download = `coding-chaos-${safeName}-${dateSlug}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });

  els.retrySameBtn.addEventListener('click', startQuiz);
  els.backToSetupBtn.addEventListener('click', () => switchView('setup'));
  els.filterWrongBtn.addEventListener('click', () => {
    if (!session) return;
    showWrongOnly = !showWrongOnly;
    els.filterWrongBtn.textContent = showWrongOnly ? 'Show All Questions' : 'Show Missed Only';
    renderReviewList(session.results);
  });
}

// ==================== AMBIENT CIRCUIT VORTEX CANVAS ====================
function initCircuitCanvas() {
  const canvas = document.getElementById('circuit-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let width = 0;
  let height = 0;
  let angle = 0;

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const rings = [
    { r: 120, segments: 18, speed: 0.0022, dash: [14, 18] },
    { r: 190, segments: 24, speed: -0.0016, dash: [24, 14] },
    { r: 270, segments: 32, speed: 0.0011, dash: [10, 22] },
    { r: 360, segments: 36, speed: -0.0008, dash: [30, 20] }
  ];

  function draw() {
    ctx.clearRect(0, 0, width, height);
    const cx = width * 0.72;
    const cy = height * 0.34;

    rings.forEach((ring, idx) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle * (idx % 2 === 0 ? 1 : -1) * (1 + idx * 0.25));
      ctx.beginPath();
      ctx.setLineDash(ring.dash);
      ctx.arc(0, 0, ring.r, 0, Math.PI * 2);
      ctx.strokeStyle = idx % 2 === 0 ? 'rgba(0, 229, 255, 0.22)' : 'rgba(0, 119, 255, 0.24)';
      ctx.lineWidth = idx === 0 ? 2 : 1.3;
      ctx.stroke();

      // Circuit nodes along the ring
      ctx.setLineDash([]);
      for (let i = 0; i < 6; i++) {
        const theta = (Math.PI * 2 * i) / 6;
        const nx = Math.cos(theta) * ring.r;
        const ny = Math.sin(theta) * ring.r;
        ctx.beginPath();
        ctx.arc(nx, ny, 2.4, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 229, 255, 0.65)';
        ctx.fill();
      }
      ctx.restore();
    });

    if (!reducedMotion) {
      angle += 0.0018;
      requestAnimationFrame(draw);
    }
  }

  draw();
}

// ==================== BOOT ====================
initAuthListeners();
applyStageSelection(setupState.stage);
initSetupListeners();
initQuizListeners();
initResultsListeners();
initBattleArenas();
initCircuitCanvas();
