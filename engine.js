import { QUESTIONS, getTopicsForYear } from './questions.js';
import { generateUniqueQuestion } from './generator.js';

const SEEN_STORAGE_KEY = 'circuitcore_seen_questions_v1';

export function loadSeenRegistry() {
  try {
    const raw = localStorage.getItem(SEEN_STORAGE_KEY);
    return new Set(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
}

export function saveSeenRegistry(seenSet) {
  try {
    // Keep up to 2,500 unique question fingerprints in browser storage
    const arr = [...seenSet].slice(-2500);
    localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify(arr));
  } catch {
    // Ignore storage errors
  }
}

export function clearSeenRegistry() {
  try {
    localStorage.removeItem(SEEN_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export const DIFFICULTY_LEVELS = ['simple', 'standard', 'advanced'];

export function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Strips single-line comments so TODO comments cannot accidentally satisfy regex checks.
 */
function stripComments(code, language = '') {
  const lang = language.toLowerCase();
  let cleaned = code;
  if (lang === 'html') {
    cleaned = cleaned.replace(/<!--[\s\S]*?-->/g, '');
  } else if (lang === 'css') {
    cleaned = cleaned.replace(/\/\*[\s\S]*?\*\//g, '');
  } else if (lang === 'sql') {
    cleaned = cleaned.replace(/--.*$/gm, '');
  } else if (lang === 'python') {
    cleaned = cleaned.replace(/#.*$/gm, '');
  } else if (lang === 'javascript') {
    cleaned = cleaned.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
  }
  return cleaned;
}

/**
 * Evaluates a student's submission for mcq, add-code, or remove-code.
 */
export function evaluateAnswer(question, submission) {
  if (question.type === 'mcq') {
    const isCorrect = submission.selectedIndex === question.correctIndex;
    return {
      isCorrect,
      feedback: isCorrect
        ? 'Spot on! You selected the correct answer.'
        : `Not quite. The correct answer is: "${question.options[question.correctIndex]}"`
    };
  }

  if (question.type === 'add-code') {
    const rawCode = (submission.code || '').trim();
    const starterTrimmed = (question.starterCode || '').trim();

    if (!rawCode || rawCode === starterTrimmed) {
      return {
        isCorrect: false,
        feedback: 'It looks like you haven\'t added any new code yet. Check the TODO comment and try adding the required code.'
      };
    }

    const codeWithoutComments = stripComments(rawCode, question.language);
    const allMatched = (question.requiredPatterns || []).every((pattern) =>
      pattern.test(codeWithoutComments)
    );
    const anyForbidden = (question.forbiddenPatterns || []).some((pattern) =>
      pattern.test(codeWithoutComments)
    );

    const isCorrect = allMatched && !anyForbidden;
    return {
      isCorrect,
      feedback: isCorrect
        ? 'Awesome code! Your implementation meets all syllabus requirements for this prompt.'
        : 'Your code is missing one or more required elements or has a syntax mismatch. Compare your code with the model solution below.'
    };
  }

  if (question.type === 'remove-code') {
    const expectedRemoveSet = new Set(question.removeIndices);

    if (submission.mode === 'text') {
      const expectedLines = question.codeLines
        .filter((_, idx) => !expectedRemoveSet.has(idx))
        .map((l) => l.trim())
        .filter(Boolean);
      const studentLines = (submission.code || '')
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);

      const isCorrect =
        expectedLines.length === studentLines.length &&
        expectedLines.every((line, i) => line === studentLines[i]);

      return {
        isCorrect,
        feedback: isCorrect
          ? 'Clean fix! You removed the exact problematic code while keeping the rest intact.'
          : 'Not quite — make sure you remove only the line(s) that shouldn\'t be there and keep the valid code unchanged.'
      };
    }

    // Default interactive line-selection mode
    const selected = new Set(submission.removedIndices || []);
    if (selected.size === 0) {
      return {
        isCorrect: false,
        feedback: 'Click on the line(s) of code that should be removed before checking your answer.'
      };
    }

    const isCorrect =
      selected.size === expectedRemoveSet.size &&
      [...expectedRemoveSet].every((idx) => selected.has(idx));

    const lineNums = [...expectedRemoveSet].map((i) => `Line ${i + 1}`).join(', ');
    return {
      isCorrect,
      feedback: isCorrect
        ? `Clean debug! You accurately identified and removed ${lineNums}.`
        : `Not quite. The code that needed to be removed was ${lineNums}.`
    };
  }

  return { isCorrect: false, feedback: 'Unsupported question type.' };
}

/**
 * QuizSession manages question selection, Dynamic Adaptive Difficulty, streaks, and history.
 */
export class QuizSession {
  constructor(config) {
    this.config = {
      studentName: (config.studentName || '').trim(),
      year: config.year || '7',
      topics: config.topics && config.topics.length ? config.topics : ['all'],
      difficultyMode: config.difficultyMode || 'dynamic', // simple | standard | advanced | mixed | dynamic
      questionType: config.questionType || 'all', // all | mcq | add-code | remove-code
      length: Number(config.length) || 10
    };

    this.usedIds = new Set();
    this.seenRegistry = loadSeenRegistry();
    this.aiGeneratedCount = 0;
    this.results = [];
    this.currentIndex = 0;
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;

    // Dynamic difficulty tracking
    this.consecutiveCorrect = 0;
    this.consecutiveWrong = 0;
    this.currentDifficulty = this.getInitialDifficulty();
    this.difficultyHistory = [];
    this.supplementedNote = false;

    this.pool = this.buildPool();
    this.currentQuestion = null;
    this.currentAttempts = 0;
  }

  getInitialDifficulty() {
    const mode = this.config.difficultyMode;
    if (mode === 'simple' || mode === 'standard' || mode === 'advanced') {
      return mode;
    }
    if (mode === 'dynamic') {
      return this.config.year === '7' ? 'simple' : 'standard';
    }
    return 'mixed';
  }

  buildPool() {
    const { year, topics, questionType } = this.config;
    const isAllTopics = topics.includes('all');
    const yearNum = year === 'all' ? null : Number(year);
    const allowedTopicIds = yearNum
      ? new Set(getTopicsForYear(yearNum).map((t) => t.id))
      : null;

    const matchesTopic = (q) => {
      if (isAllTopics) {
        return !allowedTopicIds || allowedTopicIds.has(q.topic);
      }
      return topics.includes(q.topic);
    };
    const matchesType = (q) => questionType === 'all' || q.type === questionType;
    const matchesYear = (q) => !yearNum || q.years.includes(yearNum);

    // Tier 1: exact match on topic + type + year
    const exact = QUESTIONS.filter((q) => matchesTopic(q) && matchesType(q) && matchesYear(q));
    // Tier 2: same topic + type, adjacent year (within the year's allowed topics)
    const sameTopicType = QUESTIONS.filter(
      (q) => matchesTopic(q) && matchesType(q) && !matchesYear(q)
    );
    // Tier 3: same topic, any type/year
    const sameTopicAny = QUESTIONS.filter((q) => matchesTopic(q) && !matchesType(q));

    return {
      exact: shuffle(exact),
      sameTopicType: shuffle(sameTopicType),
      sameTopicAny: shuffle(sameTopicAny),
      all: shuffle(
        allowedTopicIds
          ? QUESTIONS.filter((q) => allowedTopicIds.has(q.topic))
          : QUESTIONS
      )
    };
  }

  pickFromList(list, targetDifficulty) {
    const isUnseen = (q) => !this.usedIds.has(q.id) && !this.seenRegistry.has(q.id);
    if (targetDifficulty && targetDifficulty !== 'mixed') {
      const match = list.find((q) => isUnseen(q) && q.difficulty === targetDifficulty);
      if (match) return match;
    } else {
      const match = list.find((q) => isUnseen(q));
      if (match) return match;
    }
    return null;
  }

  getAllowedTopicIds() {
    const { year, topics } = this.config;
    const isAllTopics = topics.includes('all');
    const yearNum = year === 'all' ? null : Number(year);
    const yearTopicIds = yearNum
      ? getTopicsForYear(yearNum).map((t) => t.id)
      : ['networks', 'ux', 'data', 'mechatronics', 'games', 'apps'];

    if (isAllTopics) return yearTopicIds;
    const filtered = topics.filter((id) => yearTopicIds.includes(id));
    return filtered.length ? filtered : yearTopicIds;
  }

  nextQuestion() {
    if (this.currentIndex >= this.config.length) {
      this.currentQuestion = null;
      return null;
    }

    const mode = this.config.difficultyMode;
    let targetDiff = mode === 'mixed' ? null : this.currentDifficulty;

    // For mixed mode, cycle across simple / standard / advanced evenly
    if (mode === 'mixed') {
      targetDiff = DIFFICULTY_LEVELS[this.currentIndex % 3];
    }

    const allowedTopics = this.getAllowedTopicIds();
    const randomTopic = allowedTopics[Math.floor(Math.random() * allowedTopics.length)];
    const effectiveDiff = targetDiff || 'standard';

    let picked = null;

    // Blend live AI-synthesized unique questions (~55%) with unseen curated questions,
    // and automatically synthesize a brand-new unique question whenever curated items are exhausted.
    const preferAiNow = Math.random() < 0.55;

    if (preferAiNow) {
      picked = generateUniqueQuestion({
        topic: randomTopic,
        difficulty: effectiveDiff,
        year: Number(this.config.year) || 7,
        seenFingerprints: this.seenRegistry
      });
    }

    if (!picked) {
      // Try unseen curated questions matching exact year + topic + difficulty
      picked = this.pickFromList(this.pool.exact, targetDiff);
      if (!picked) {
        picked = this.pickFromList(this.pool.sameTopicType, targetDiff);
        if (picked) this.supplementedNote = true;
      }
      if (!picked) {
        picked = this.pickFromList(this.pool.exact, null);
      }
    }

    // Guaranteed unique AI fallback — never repeats a previously seen question!
    if (!picked) {
      picked = generateUniqueQuestion({
        topic: randomTopic,
        difficulty: effectiveDiff,
        year: Number(this.config.year) || 7,
        seenFingerprints: this.seenRegistry
      });
    }

    if (!picked) {
      this.currentQuestion = null;
      return null;
    }

    this.usedIds.add(picked.id);
    this.seenRegistry.add(picked.fingerprint || picked.id);
    saveSeenRegistry(this.seenRegistry);
    if (picked.aiGenerated) {
      this.aiGeneratedCount += 1;
    }

    this.currentQuestion = picked;
    this.currentAttempts = 0;
    this.difficultyHistory.push(picked.difficulty);
    return picked;
  }

  getMaxAttempts(question = this.currentQuestion) {
    if (!question) return 1;
    return question.type === 'mcq' ? 1 : 2;
  }

  submitCurrentAnswer(submission) {
    const q = this.currentQuestion;
    const evaluation = evaluateAnswer(q, submission);
    this.currentAttempts += 1;
    const maxAttempts = this.getMaxAttempts(q);

    // If it's a coding question and they missed on attempt 1 of 2, allow a retry!
    if (!evaluation.isCorrect && this.currentAttempts < maxAttempts) {
      return {
        finalized: false,
        attemptsUsed: this.currentAttempts,
        attemptsRemaining: maxAttempts - this.currentAttempts,
        question: q,
        submission,
        isCorrect: false,
        feedback:
          'Not quite yet — you have 1 more attempt! Check your syntax or click "Show Hint" for a nudge.',
        dynamicShift: null
      };
    }

    if (evaluation.isCorrect) {
      this.score += 1;
      this.streak += 1;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      this.consecutiveCorrect += 1;
      this.consecutiveWrong = 0;
    } else {
      this.streak = 0;
      this.consecutiveWrong += 1;
      this.consecutiveCorrect = 0;
    }

    let dynamicShift = null;
    if (this.config.difficultyMode === 'dynamic') {
      const idx = DIFFICULTY_LEVELS.indexOf(this.currentDifficulty);
      if (this.consecutiveCorrect >= 2 && idx < DIFFICULTY_LEVELS.length - 1) {
        this.currentDifficulty = DIFFICULTY_LEVELS[idx + 1];
        this.consecutiveCorrect = 0;
        dynamicShift = { direction: 'up', newLevel: this.currentDifficulty };
      } else if (this.consecutiveWrong >= 2 && idx > 0) {
        this.currentDifficulty = DIFFICULTY_LEVELS[idx - 1];
        this.consecutiveWrong = 0;
        dynamicShift = { direction: 'down', newLevel: this.currentDifficulty };
      }
    }

    const record = {
      finalized: true,
      attemptsUsed: this.currentAttempts,
      attemptsRemaining: 0,
      question: q,
      submission,
      isCorrect: evaluation.isCorrect,
      feedback: evaluation.feedback,
      dynamicShift
    };
    this.results.push(record);
    this.currentIndex += 1;

    return record;
  }

  getSummary() {
    const total = this.results.length;
    const accuracy = total ? Math.round((this.score / total) * 100) : 0;

    const byTopic = {};
    const byType = {
      mcq: { correct: 0, total: 0 },
      'add-code': { correct: 0, total: 0 },
      'remove-code': { correct: 0, total: 0 }
    };

    for (const r of this.results) {
      const t = r.question.topic;
      if (!byTopic[t]) byTopic[t] = { correct: 0, total: 0 };
      byTopic[t].total += 1;
      if (r.isCorrect) byTopic[t].correct += 1;

      const qt = r.question.type;
      if (byType[qt]) {
        byType[qt].total += 1;
        if (r.isCorrect) byType[qt].correct += 1;
      }
    }

    let rank = 'Circuit Initiate';
    if (accuracy >= 90) rank = 'Quantum Architect';
    else if (accuracy >= 75) rank = 'Systems Engineer';
    else if (accuracy >= 55) rank = 'Code Navigator';

    return {
      studentName: this.config.studentName,
      year: this.config.year,
      difficultyMode: this.config.difficultyMode,
      score: this.score,
      total,
      accuracy,
      bestStreak: this.bestStreak,
      rank,
      byTopic,
      byType,
      difficultyHistory: this.difficultyHistory,
      results: this.results,
      supplementedNote: this.supplementedNote
    };
  }
}

function csvEscape(val) {
  const str = String(val ?? '');
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export const STAGES = {
  '4': {
    id: '4',
    name: 'Stage 4',
    subtitle: 'Years 7–8',
    baseYear: 7,
    upperYear: 8
  },
  '5': {
    id: '5',
    name: 'Stage 5',
    subtitle: 'Years 9–10',
    baseYear: 9,
    upperYear: 10
  }
};

/**
 * Computes a player's active year and promotion status within their chosen Stage.
 * Players start at the lower year (7 for Stage 4, 9 for Stage 5), are promoted
 * to the upper year (8 or 10) once all lower-year topics reach 1000/1000, and
 * cannot progress beyond the upper year of their Stage.
 */
export function evaluateStageProgress(stageId, skills = {}) {
  const stage = STAGES[String(stageId)] || STAGES['4'];
  const baseTopics = getTopicsForYear(stage.baseYear);
  const upperTopics = getTopicsForYear(stage.upperYear);

  const baseMasteredCount = baseTopics.filter((t) => (skills[t.id] || 0) >= 1000).length;
  const promoted = baseTopics.length > 0 && baseMasteredCount === baseTopics.length;
  const activeYear = promoted ? stage.upperYear : stage.baseYear;

  const upperMasteredCount = upperTopics.filter((t) => (skills[t.id] || 0) >= 1000).length;
  const stageCompleted = promoted && upperTopics.length > 0 && upperMasteredCount === upperTopics.length;

  return {
    stage,
    activeYear,
    promoted,
    stageCompleted,
    baseTopics,
    upperTopics,
    baseMasteredCount,
    upperMasteredCount
  };
}

export function calculateSkillDelta(question, isCorrect, attemptsUsed = 1, streak = 0) {
  if (!isCorrect) return -10;
  const baseByDiff = {
    simple: attemptsUsed === 1 ? 25 : 18,
    standard: attemptsUsed === 1 ? 40 : 28,
    advanced: attemptsUsed === 1 ? 60 : 42
  };
  const base = baseByDiff[question.difficulty] ?? 30;
  const streakBonus = streak >= 3 ? 5 : 0;
  return base + streakBonus;
}

export function getSkillRank(score) {
  if (score >= 1000) return { label: 'MASTERED', mastered: true };
  if (score >= 800) return { label: 'Expert', mastered: false };
  if (score >= 600) return { label: 'Specialist', mastered: false };
  if (score >= 400) return { label: 'Practitioner', mastered: false };
  if (score >= 200) return { label: 'Apprentice', mastered: false };
  return { label: 'Novice', mastered: false };
}

export function buildTeacherCsv(summary, getTopicName) {
  const dateStr = new Date().toLocaleString();
  const student = summary.studentName || 'Anonymous';
  const stageLabel = Number(summary.year) <= 8 ? 'Stage 4' : 'Stage 5';
  const rows = [
    ['Coding Chaos Quiz Report'],
    ['Student Name', student],
    ['Completed At', dateStr],
    ['Stage / Year', `${stageLabel} — Year ${summary.year}`],
    ['Difficulty Mode', summary.difficultyMode],
    ['Score', `${summary.score}/${summary.total}`],
    ['Accuracy', `${summary.accuracy}%`],
    ['Best Streak', summary.bestStreak],
    [],
    ['Q#', 'Topic', 'Format', 'Difficulty', 'Syllabus Outcome', 'Attempts', 'Result', 'Prompt']
  ];

  summary.results.forEach((r, idx) => {
    const q = r.question;
    rows.push([
      idx + 1,
      getTopicName(q.topic),
      q.type,
      q.difficulty,
      q.outcome || '',
      r.attemptsUsed || 1,
      r.isCorrect ? 'Correct' : 'Missed',
      q.prompt.replace(/\s+/g, ' ').trim()
    ]);
  });

  return rows.map((row) => row.map(csvEscape).join(',')).join('\n');
}

export function buildTextSummary(summary, getTopicName) {
  const student = summary.studentName ? `Student: ${summary.studentName}\n` : '';
  const dateStr = new Date().toLocaleString();
  const topicLines = Object.entries(summary.byTopic)
    .map(([id, st]) => `  - ${getTopicName(id)}: ${st.correct}/${st.total}`)
    .join('\n');

  return [
    'Coding Chaos Quiz Summary',
    `${student}Date: ${dateStr}`,
    `Year: Year ${summary.year} | Mode: ${summary.difficultyMode}`,
    `Score: ${summary.score}/${summary.total} (${summary.accuracy}%) | Best Streak: ${summary.bestStreak}`,
    'By Topic:',
    topicLines
  ].join('\n');
}
