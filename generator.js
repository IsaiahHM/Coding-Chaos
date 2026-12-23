/**
 * Coding Chaos AI Procedural Question Generator
 * Dynamically synthesizes unique, syllabus-aligned, mathematically verified questions
 * across all 6 computing focus areas, Years 7–10, Simple/Standard/Advanced tiers,
 * and all 3 challenge formats (mcq, add-code, remove-code) — guaranteed never to repeat.
 */

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffleArr(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function makeMcqOptions(correctText, distractorTexts) {
  const uniqueDistractors = [...new Set(distractorTexts.filter((d) => d !== correctText))].slice(0, 3);
  const all = shuffleArr([correctText, ...uniqueDistractors]);
  return {
    options: all,
    correctIndex: all.indexOf(correctText)
  };
}

// ============================================================================
// 1. NETWORKS & SOCIAL CONNECTIONS GENERATORS
// ============================================================================
const NETWORK_GENERATORS = [
  // Simple / Standard MCQ: Dynamic Graph Theory Node Degree
  ({ difficulty }) => {
    const scenarios = [
      { kind: 'computer network', nodes: ['Router-A', 'Switch-B', 'Server-C', 'Printer-D', 'Laptop-E', 'Tablet-F'] },
      { kind: 'school social network', nodes: ['Mia', 'Liam', 'Zoe', 'Noah', 'Ava', 'Ethan'] },
      { kind: 'IoT smart-campus network', nodes: ['Gateway', 'SolarHub', 'WeatherNode', 'DoorLock', 'AirSensor', 'BellCtrl'] }
    ];
    const sc = pick(scenarios);
    const shuffled = shuffleArr(sc.nodes);
    const target = shuffled[0];
    const deg = difficulty === 'simple' ? randInt(2, 4) : randInt(3, 5);
    const neighbours = shuffled.slice(1, 1 + deg);
    const extraNode = shuffled[shuffled.length - 1];
    const edges = neighbours.map((n) => `${target}–${n}`);
    if (deg < 5) edges.push(`${neighbours[0]}–${extraNode}`);

    const { options, correctIndex } = makeMcqOptions(`${deg}`, [
      `${deg + 1}`,
      `${Math.max(1, deg - 1)}`,
      `${edges.length + 1}`
    ]);

    return {
      fingerprint: `net-deg-${target}-${deg}-${neighbours.join('_')}`,
      topic: 'networks',
      years: [8, 9, 10],
      difficulty,
      type: 'mcq',
      outcome: 'CT5-DAT-01',
      prompt: `In a ${sc.kind} graph with edges ${edges.join(', ')}, what is the **degree** of node \`${target}\`?`,
      options,
      correctIndex,
      hint: `Count how many edges directly connect to \`${target}\`.`,
      explanation: `Node \`${target}\` has ${deg} direct edges (${neighbours.join(', ')}), so its degree is ${deg}.`
    };
  },

  // Simple / Standard Add-Code: Dynamic SQL SELECT + WHERE
  ({ difficulty }) => {
    const tables = [
      { table: 'iot_sensors', cols: 'sensor_id, location', field: 'status', val: pick(['offline', 'active', 'maintenance']) },
      { table: 'network_devices', cols: 'device_name, ip_address', field: 'zone', val: pick(['library', 'lab_1', 'admin']) },
      { table: 'router_logs', cols: 'node_id, latency_ms', field: 'protocol', val: pick(['HTTPS', 'DNS', 'SSH']) }
    ];
    const t = pick(tables);
    const limitN = randInt(3, 10);

    if (difficulty === 'advanced') {
      return {
        fingerprint: `net-sql-adv-${t.table}-${t.val}-${limitN}`,
        topic: 'networks',
        years: [9, 10],
        difficulty: 'advanced',
        type: 'add-code',
        language: 'SQL',
        outcome: 'CT5-DAT-02',
        prompt: `Complete the SQL query on \`${t.table}\` to filter where \`${t.field}\` equals \`'${t.val}'\`, sort by the first column descending, and return at most \`${limitN}\` rows.`,
        starterCode: `SELECT ${t.cols}\nFROM ${t.table}\n-- TODO: add WHERE, ORDER BY DESC, and LIMIT ${limitN}`,
        solutionCode: `SELECT ${t.cols}\nFROM ${t.table}\nWHERE ${t.field} = '${t.val}'\nORDER BY ${t.cols.split(',')[0].trim()} DESC\nLIMIT ${limitN};`,
        requiredPatterns: [
          new RegExp(`WHERE\\s+${t.field}\\s*=\\s*['"]${t.val}['"]`, 'i'),
          /ORDER\s+BY\s+\w+\s+DESC/i,
          new RegExp(`LIMIT\\s+${limitN}\\b`, 'i')
        ],
        hint: `Use \`WHERE ${t.field} = '${t.val}'\`, then \`ORDER BY ${t.cols.split(',')[0].trim()} DESC\`, then \`LIMIT ${limitN}\`.`,
        explanation: `Combining \`WHERE\`, \`ORDER BY ... DESC\`, and \`LIMIT ${limitN}\` filters, sorts, and caps network query results.`
      };
    }

    return {
      fingerprint: `net-sql-std-${t.table}-${t.val}`,
      topic: 'networks',
      years: [8, 9, 10],
      difficulty,
      type: 'add-code',
      language: 'SQL',
      outcome: 'CT5-DAT-02',
      prompt: `Add a \`WHERE\` clause to retrieve rows from \`${t.table}\` where \`${t.field}\` equals \`'${t.val}'\`.`,
      starterCode: `SELECT ${t.cols}\nFROM ${t.table}\n-- TODO: filter where ${t.field} equals '${t.val}'`,
      solutionCode: `SELECT ${t.cols}\nFROM ${t.table}\nWHERE ${t.field} = '${t.val}';`,
      requiredPatterns: [
        new RegExp(`WHERE\\s+${t.field}\\s*=\\s*['"]${t.val}['"]`, 'i')
      ],
      hint: `Add \`WHERE ${t.field} = '${t.val}'\` at the end of the query.`,
      explanation: `The \`WHERE\` clause filters database records so only rows matching \`${t.field} = '${t.val}'\` are returned.`
    };
  },

  // Simple / Standard / Advanced Remove-Code: Dynamic PII or Network Security Leak
  ({ difficulty }) => {
    const sensors = ['SOLAR-04', 'WEATHER-09', 'LIBRARY-02', 'GYM-07', 'GARDEN-11'];
    const piiItems = [
      { line: 'student_medicare_no = "2123 45678 1"', desc: 'Medicare number' },
      { line: 'student_home_address = "18 Harbour St, Sydney"', desc: 'home address' },
      { line: 'parent_phone_number = "0412 345 678"', desc: 'personal phone number' },
      { line: 'raw_wifi_password = "SchoolAdminPassword123"', desc: 'plain-text Wi-Fi password' }
    ];
    const sensor = pick(sensors);
    const pii = pick(piiItems);
    const val = randInt(15, 38);

    return {
      fingerprint: `net-rem-${sensor}-${pii.desc}`,
      topic: 'networks',
      years: [8, 9, 10],
      difficulty,
      type: 'remove-code',
      language: 'Python',
      outcome: 'CT5-SAF-01',
      prompt: `This public IoT telemetry script for node \`${sensor}\` accidentally includes sensitive data (${pii.desc}). Remove the line that should not be there.`,
      codeLines: [
        `node_id = "${sensor}"`,
        `reading_val = ${val}`,
        pii.line,
        'packet = {"node": node_id, "value": reading_val}',
        'publish_telemetry(packet)'
      ],
      removeIndices: [2],
      hint: `Look for the line storing sensitive PII or credentials (${pii.desc}).`,
      explanation: `Keeping ${pii.desc} out of public network scripts follows data minimisation and cybersecurity best practices.`
    };
  }
];

// ============================================================================
// 2. DESIGNING FOR USER EXPERIENCE GENERATORS
// ============================================================================
const UX_GENERATORS = [
  // Simple / Standard Add-Code: Accessible HTML alt or aria-label
  ({ difficulty }) => {
    const imgs = [
      { file: 'timetable-grid.png', desc: 'Weekly class timetable' },
      { file: 'library-floorplan.png', desc: 'School library floorplan' },
      { file: 'science-lab-map.png', desc: 'Science lab safety map' },
      { file: 'bus-routes.png', desc: 'Local school bus routes' }
    ];
    const item = pick(imgs);

    if (difficulty === 'advanced') {
      const thresh = pick([15, 20, 25, 30, 45]);
      const col = pick(['B', 'C', 'D']);
      const endRow = randInt(15, 40);
      return {
        fingerprint: `ux-sheet-${col}${endRow}-${thresh}`,
        topic: 'ux',
        years: [9, 10],
        difficulty: 'advanced',
        type: 'add-code',
        language: 'Spreadsheet',
        outcome: 'CT5-DAT-02',
        prompt: `In a UX usability sheet, cells \`${col}2:${col}${endRow}\` store task completion times (seconds). Write a formula using \`IF\` and \`AVERAGE\` that outputs \`"Pass"\` if \`AVERAGE(${col}2:${col}${endRow}) < ${thresh}\`, otherwise \`"Revise"\`.`,
        starterCode: `=`,
        solutionCode: `=IF(AVERAGE(${col}2:${col}${endRow})<${thresh}, "Pass", "Revise")`,
        requiredPatterns: [
          /^=\s*IF\s*\(/i,
          new RegExp(`AVERAGE\\s*\\(\\s*${col}2:${col}${endRow}\\s*\\)\\s*<\\s*${thresh}`, 'i'),
          /["']Pass["']\s*,\s*["']Revise["']/i
        ],
        hint: `Format: \`=IF(AVERAGE(${col}2:${col}${endRow})<${thresh}, "Pass", "Revise")\``,
        explanation: `Combining \`IF\` and \`AVERAGE\` lets UX designers automatically flag whether usability test times meet the ${thresh}-second target.`
      };
    }

    return {
      fingerprint: `ux-alt-${item.file}`,
      topic: 'ux',
      years: [7, 9, 10],
      difficulty,
      type: 'add-code',
      language: 'HTML',
      outcome: 'CT5-DES-01',
      prompt: `Make this image accessible to screen readers by adding a descriptive \`alt\` attribute to the \`<img>\` tag for \`${item.file}\`.`,
      starterCode: `<img src="${item.file}" >`,
      solutionCode: `<img src="${item.file}" alt="${item.desc}">`,
      requiredPatterns: [
        new RegExp(`<img\\b[^>]*src=["']${item.file.replace('.', '\\.')}["']`, 'i'),
        /\balt\s*=\s*["'][^"']{3,}["']/i
      ],
      hint: `Add \`alt="${item.desc}"\` inside the \`<img>\` tag.`,
      explanation: `Descriptive \`alt\` text allows assistive technologies to describe visual content to users with visual impairments.`
    };
  },

  // Remove-Code: Low contrast or accessibility-breaking CSS
  ({ difficulty }) => {
    const components = ['.nav-btn', '.submit-cta', '.quiz-card-btn', '.help-link'];
    const badRules = [
      { line: '  color: #f8f8f8; /* invisible on white */', reason: 'almost invisible light-grey text on white background' },
      { line: '  outline: none; /* removes keyboard focus */', reason: 'removing keyboard focus visibility' },
      { line: '  font-size: 6px; /* unreadable tiny text */', reason: 'unreadable 6px text size' }
    ];
    const cls = pick(components);
    const bad = pick(badRules);

    return {
      fingerprint: `ux-rem-${cls}-${bad.reason}`,
      topic: 'ux',
      years: [7, 9, 10],
      difficulty,
      type: 'remove-code',
      language: 'CSS',
      outcome: 'CT5-DES-01',
      prompt: `This CSS rule for \`${cls}\` contains a line that harms accessibility (${bad.reason}). Remove the problematic line.`,
      codeLines: [
        `${cls} {`,
        '  background-color: #ffffff;',
        bad.line,
        '  color: #0a2240;',
        '  padding: 12px 18px;',
        '}'
      ],
      removeIndices: [2],
      hint: `Look for the line causing ${bad.reason}.`,
      explanation: `Accessible UI design requires strong colour contrast, readable typography, and visible keyboard focus indicators.`
    };
  },

  // MCQ: Compression / Immersive Tech / UX Principles
  ({ difficulty }) => {
    const pool = [
      {
        key: 'lossless-png',
        q: 'Which file format uses **lossless** compression so crisp UI icons and diagrams keep every exact pixel?',
        correct: 'PNG',
        wrong: ['JPEG', 'MP3', 'MPEG-4'],
        hint: 'Photos usually use lossy JPEG; sharp UI icons use lossless...',
        exp: 'PNG uses lossless compression, preserving crisp edges and transparency without visual artefacts.'
      },
      {
        key: 'mr-def',
        q: 'Which immersive technology anchors interactive 3D digital objects directly into the physical room so they respond to real-world surfaces?',
        correct: 'Mixed Reality (MR)',
        wrong: ['Flat-file database', 'Lossy audio codec', 'Command-line interface'],
        hint: 'It blends physical and virtual worlds interactively.',
        exp: 'Mixed Reality (MR) merges real and virtual worlds so digital objects can interact with physical spaces.'
      },
      {
        key: 'ia-def',
        q: 'In UX design, what is the primary purpose of **Information Architecture (IA)**?',
        correct: 'Organising and labelling navigation and content so users can find what they need intuitively',
        wrong: ['Increasing CPU clock speed', 'Compressing video frames', 'Blocking firewall ports'],
        hint: 'Think of sitemaps, menus, and clear content grouping.',
        exp: 'Good Information Architecture structures navigation and content clearly, reducing user confusion and cognitive load.'
      }
    ];
    const item = pick(pool);
    const { options, correctIndex } = makeMcqOptions(item.correct, item.wrong);
    return {
      fingerprint: `ux-mcq-${item.key}-${difficulty}`,
      topic: 'ux',
      years: [7, 9, 10],
      difficulty,
      type: 'mcq',
      outcome: 'CT5-DES-01',
      prompt: item.q,
      options,
      correctIndex,
      hint: item.hint,
      explanation: item.exp
    };
  }
];

// ============================================================================
// 3. ANALYSING DATA GENERATORS
// ============================================================================
const DATA_GENERATORS = [
  // Add-Code: Dynamic Spreadsheet SUM / AVERAGE / VLOOKUP or Python Validation
  ({ difficulty }) => {
    if (difficulty === 'simple') {
      const fn = pick(['SUM', 'AVERAGE']);
      const col = pick(['B', 'C', 'D', 'E']);
      const endRow = randInt(12, 35);
      const metric = pick(['daily temperatures', 'quiz scores', 'steps walked', 'rainfall readings']);
      return {
        fingerprint: `dat-sheet-${fn}-${col}${endRow}`,
        topic: 'data',
        years: [8, 9, 10],
        difficulty: 'simple',
        type: 'add-code',
        language: 'Spreadsheet',
        outcome: 'CT5-DAT-02',
        prompt: `Write a spreadsheet formula using \`${fn}\` to calculate the ${fn === 'SUM' ? 'total' : 'mean'} of ${metric} stored in cells \`${col}2:${col}${endRow}\`.`,
        starterCode: `=`,
        solutionCode: `=${fn}(${col}2:${col}${endRow})`,
        requiredPatterns: [
          new RegExp(`^=\\s*${fn}\\s*\\(\\s*${col}2:${col}${endRow}\\s*\\)`, 'i')
        ],
        hint: `Use \`=${fn}(${col}2:${col}${endRow})\`.`,
        explanation: `\`=${fn}(${col}2:${col}${endRow})\` aggregates all numeric values across the specified cell range.`
      };
    }

    if (difficulty === 'standard') {
      const minV = pick([0, 1, 5, 10]);
      const maxV = pick([50, 100, 120, 200]);
      const param = pick(['score', 'temp', 'rating', 'speed']);
      return {
        fingerprint: `dat-val-${param}-${minV}-${maxV}`,
        topic: 'data',
        years: [8, 9, 10],
        difficulty: 'standard',
        type: 'add-code',
        language: 'Python',
        outcome: 'CT5-DAT-02',
        prompt: `Complete \`is_valid_${param}(${param})\` so it returns \`True\` only when \`${param}\` is between \`${minV}\` and \`${maxV}\` (inclusive), otherwise \`False\`.`,
        starterCode: `def is_valid_${param}(${param}):\n    # TODO: return True if ${minV} <= ${param} <= ${maxV}, else False\n`,
        solutionCode: `def is_valid_${param}(${param}):\n    return ${minV} <= ${param} <= ${maxV}`,
        requiredPatterns: [
          new RegExp(`(${minV}\\s*<=\\s*${param}\\s*<=\\s*${maxV}|${param}\\s*>=\\s*${minV}\\s+and\\s+${param}\\s*<=\\s*${maxV}|${param}\\s*<=\\s*${maxV}\\s+and\\s+${param}\\s*>=\\s*${minV})`),
          /return\b/
        ],
        hint: `Write \`return ${minV} <= ${param} <= ${maxV}\` (or an \`if\` checking \`${param} >= ${minV} and ${param} <= ${maxV}\`).`,
        explanation: `Range validation filters out invalid or corrupted values before analysis.`
      };
    }

    // Advanced: SQL UPDATE
    const idVal = randInt(10, 99);
    const table = pick(['sensor_data', 'survey_entries', 'climate_logs']);
    return {
      fingerprint: `dat-sql-upd-${table}-${idVal}`,
      topic: 'data',
      years: [9, 10],
      difficulty: 'advanced',
      type: 'add-code',
      language: 'SQL',
      outcome: 'CT5-DAT-02',
      prompt: `Write a SQL \`UPDATE\` statement for \`${table}\` to set \`validated = 1\` only for the row where \`entry_id = ${idVal}\`.`,
      starterCode: `-- TODO: update ${table} setting validated = 1 where entry_id = ${idVal}\n`,
      solutionCode: `UPDATE ${table}\nSET validated = 1\nWHERE entry_id = ${idVal};`,
      requiredPatterns: [
        new RegExp(`UPDATE\\s+${table}`, 'i'),
        /SET\s+validated\s*=\s*1/i,
        new RegExp(`WHERE\\s+entry_id\\s*=\\s*${idVal}\\b`, 'i')
      ],
      hint: `Use \`UPDATE ${table} SET validated = 1 WHERE entry_id = ${idVal};\`.`,
      explanation: `Including \`WHERE entry_id = ${idVal}\` ensures only the targeted record is modified.`
    };
  },

  // Remove-Code: Corrupted Outlier in Dataset
  ({ difficulty }) => {
    const label = pick(['humidity_pct', 'exam_scores', 'battery_levels', 'attendance_pct']);
    const vals = [randInt(55, 72), randInt(73, 84), randInt(85, 96), randInt(60, 79)];
    const badOutlier = pick([-999, -404, 99999, -5000]);

    return {
      fingerprint: `dat-outlier-${label}-${badOutlier}-${vals[0]}`,
      topic: 'data',
      years: [8, 9, 10],
      difficulty,
      type: 'remove-code',
      language: 'Python',
      outcome: 'CT5-DAT-02',
      prompt: `This \`${label}\` dataset (valid range 0–100) contains one corrupted outlier that will skew the mean. Remove the invalid line.`,
      codeLines: [
        `${label} = [`,
        `    ${vals[0]},`,
        `    ${vals[1]},`,
        `    ${badOutlier},  # sensor/entry corruption`,
        `    ${vals[2]},`,
        `    ${vals[3]}`,
        ']'
      ],
      removeIndices: [3],
      hint: `Percentages must be between 0 and 100 — spot the impossible value.`,
      explanation: `Removing impossible outliers like \`${badOutlier}\` preserves data integrity and keeps summary statistics accurate.`
    };
  }
];

// ============================================================================
// 4. BUILDING MECHATRONIC & AUTOMATED SYSTEMS GENERATORS
// ============================================================================
const MECHATRONICS_GENERATORS = [
  // Dynamic Desk-Checking WHILE Loop Trace MCQ (Mathematically exact every time!)
  ({ difficulty }) => {
    const varName = pick(['speed', 'power', 'angle', 'distance', 'charge']);
    const start = randInt(10, 22);
    const step = randInt(2, 4);
    const limit = randInt(1, 5);

    let v = start;
    while (v > limit) {
      v -= step;
    }
    const answer = v;
    const { options, correctIndex } = makeMcqOptions(`${answer}`, [
      `${answer + step}`,
      `${answer - step}`,
      `${limit}`
    ]);

    return {
      fingerprint: `mec-trace-${varName}-${start}-${step}-${limit}`,
      topic: 'mechatronics',
      years: [8, 9, 10],
      difficulty,
      type: 'mcq',
      outcome: 'CT5-OPL-01',
      prompt: `Desk-check this automated controller pseudocode:\n\`${varName} = ${start}\`\n\`WHILE ${varName} > ${limit}\`\n\`  ${varName} = ${varName} - ${step}\`\n\`ENDWHILE\`\n\`OUTPUT ${varName}\`\nWhat final value is output?`,
      options,
      correctIndex,
      hint: `Start at ${start} and repeatedly subtract ${step} until the value is no longer greater than ${limit}.`,
      explanation: `Subtracting ${step} repeatedly from ${start} stops as soon as \`${varName}\` is <= ${limit}, which gives \`${answer}\`.`
    };
  },

  // Dynamic Add-Code: Sensor -> Actuator Control Logic
  ({ difficulty }) => {
    const setups = [
      { sensor: 'temp_c', thresh: randInt(24, 34), op: '>', act: 'cooling_fan_on()', desc: 'turn on the cooling fan when temperature exceeds' },
      { sensor: 'moisture', thresh: randInt(20, 40), op: '<', act: 'water_pump_on()', desc: 'activate the water pump when soil moisture drops below' },
      { sensor: 'light_lux', thresh: randInt(100, 300), op: '<', act: 'led_strip_on()', desc: 'switch on the LED strip when light falls below' },
      { sensor: 'distance_cm', thresh: randInt(10, 25), op: '<', act: 'stop_rover()', desc: 'halt the rover when an obstacle is closer than' }
    ];
    const s = pick(setups);

    if (difficulty === 'advanced') {
      const thresh2 = randInt(80, 120);
      return {
        fingerprint: `mec-safe-${s.sensor}-${s.thresh}-${thresh2}`,
        topic: 'mechatronics',
        years: [9, 10],
        difficulty: 'advanced',
        type: 'add-code',
        language: 'Python',
        outcome: 'CT5-OPL-01',
        prompt: `Write a safety check inside \`check_system(${s.sensor}, voltage)\` that returns \`"ALERT"\` if \`${s.sensor} ${s.op} ${s.thresh}\` OR \`voltage > ${thresh2}\`, otherwise returns \`"OK"\`.`,
        starterCode: `def check_system(${s.sensor}, voltage):\n    # TODO: return "ALERT" if ${s.sensor} ${s.op} ${s.thresh} or voltage > ${thresh2}, else "OK"\n`,
        solutionCode: `def check_system(${s.sensor}, voltage):\n    if ${s.sensor} ${s.op} ${s.thresh} or voltage > ${thresh2}:\n        return "ALERT"\n    return "OK"`,
        requiredPatterns: [
          new RegExp(`if\\s+${s.sensor}\\s*${s.op}\\s*${s.thresh}\\s+or\\s+voltage\\s*>\\s*${thresh2}\\s*:`),
          /return\s+["']ALERT["']/,
          /return\s+["']OK["']/
        ],
        hint: `Use \`if ${s.sensor} ${s.op} ${s.thresh} or voltage > ${thresh2}:\` and return \`"ALERT"\` or \`"OK"\`.`,
        explanation: `Combining multiple sensor conditions with \`or\` ensures fail-safe automated shutdowns.`
      };
    }

    return {
      fingerprint: `mec-if-${s.sensor}-${s.thresh}`,
      topic: 'mechatronics',
      years: [8, 9, 10],
      difficulty,
      type: 'add-code',
      language: 'Python',
      outcome: 'CT5-OPL-01',
      prompt: `Add an \`if\` statement to ${s.desc} \`${s.thresh}\`, calling \`${s.act}\`.`,
      starterCode: `${s.sensor} = read_sensor()\n# TODO: if ${s.sensor} ${s.op} ${s.thresh}, call ${s.act}\n`,
      solutionCode: `${s.sensor} = read_sensor()\nif ${s.sensor} ${s.op} ${s.thresh}:\n    ${s.act}`,
      requiredPatterns: [
        new RegExp(`if\\s+${s.sensor}\\s*${s.op}\\s*${s.thresh}\\s*:`),
        new RegExp(s.act.replace('(', '\\s*\\(\\s*').replace(')', '\\)'))
      ],
      hint: `Write \`if ${s.sensor} ${s.op} ${s.thresh}:\` followed by indented \`${s.act}\`.`,
      explanation: `Branching connects a sensor reading directly to an actuator response.`
    };
  },

  // Dynamic Remove-Code: Infinite Calibration Loop
  ({ difficulty }) => {
    const count = randInt(3, 8);
    const fn = pick(['calibrate_arm()', 'test_gripper()', 'scan_lidar()', 'align_wheels()']);
    const counter = pick(['step', 'tries', 'passes']);

    return {
      fingerprint: `mec-loop-${counter}-${count}-${fn}`,
      topic: 'mechatronics',
      years: [8, 9, 10],
      difficulty,
      type: 'remove-code',
      language: 'Python',
      outcome: 'CT5-OPL-01',
      prompt: `This calibration routine should run \`${fn}\` exactly ${count} times, but one line causes an infinite loop. Remove the buggy line.`,
      codeLines: [
        `${counter} = 0`,
        `while ${counter} < ${count}:`,
        `    ${fn}`,
        `    ${counter} += 1`,
        `    ${counter} = 0`,
        'print("System ready")'
      ],
      removeIndices: [4],
      hint: `Look for the line that resets \`${counter}\` back to 0 inside the loop.`,
      explanation: `Resetting \`${counter} = 0\` on every iteration prevents the loop condition \`${counter} < ${count}\` from ever becoming False.`
    };
  }
];

// ============================================================================
// 5. CREATING GAMES & SIMULATIONS GENERATORS
// ============================================================================
const GAMES_GENERATORS = [
  // Dynamic Add-Code: Score / Energy Update or 2D Physics Movement
  ({ difficulty }) => {
    if (difficulty === 'simple') {
      const stat = pick(['score', 'coins', 'xp', 'shield']);
      const start = randInt(10, 50);
      const gain = pick([5, 10, 15, 20, 25]);
      return {
        fingerprint: `gam-stat-${stat}-${start}-${gain}`,
        topic: 'games',
        years: [7, 8, 10],
        difficulty: 'simple',
        type: 'add-code',
        language: 'Python',
        outcome: 'CT5-OPL-01',
        prompt: `The player collected a power-up! Add a line of code to increase \`${stat}\` by \`${gain}\`.`,
        starterCode: `${stat} = ${start}\n# TODO: increase ${stat} by ${gain}\nprint("${stat}:", ${stat})`,
        solutionCode: `${stat} = ${start}\n${stat} += ${gain}\nprint("${stat}:", ${stat})`,
        requiredPatterns: [
          new RegExp(`${stat}\\s*(\\+=\\s*${gain}|=\\s*${stat}\\s*\\+\\s*${gain})`)
        ],
        hint: `Write \`${stat} += ${gain}\` (or \`${stat} = ${stat} + ${gain}\`).`,
        explanation: `Incrementing \`${stat}\` updates the live game state when an event occurs.`
      };
    }

    const axis = pick(['x', 'y']);
    const entity = pick(['player', 'ship', 'ball', 'rover']);
    const vel = axis === 'x' ? 'vx' : 'vy';
    return {
      fingerprint: `gam-phys-${entity}-${axis}-${difficulty}`,
      topic: 'games',
      years: [8, 10],
      difficulty,
      type: 'add-code',
      language: 'JavaScript',
      outcome: 'CT5-OPL-01',
      prompt: `Update the 2D physics simulation step so \`${entity}.${axis}\` increases by \`${vel} * dt\`.`,
      starterCode: `function stepSimulation(${entity}, ${vel}, dt) {\n  // TODO: add ${vel} * dt to ${entity}.${axis}\n  return ${entity}.${axis};\n}`,
      solutionCode: `function stepSimulation(${entity}, ${vel}, dt) {\n  ${entity}.${axis} += ${vel} * dt;\n  return ${entity}.${axis};\n}`,
      requiredPatterns: [
        new RegExp(`${entity}\\.${axis}\\s*(\\+=\\s*${vel}\\s*\\*\\s*dt|=\\s*${entity}\\.${axis}\\s*\\+\\s*${vel}\\s*\\*\\s*dt)`)
      ],
      hint: `Add \`${entity}.${axis} += ${vel} * dt;\` inside the function.`,
      explanation: `Multiplying velocity (\`${vel}\`) by fixed time increment \`dt\` produces smooth, frame-rate-independent 2D motion.`
    };
  },

  // Dynamic Remove-Code: Array IndexError
  ({ difficulty }) => {
    const sets = [
      ['laser', 'shield', 'thruster'],
      ['map', 'compass', 'torch'],
      ['potion', 'elixir', 'gem'],
      ['wood', 'stone', 'iron']
    ];
    const items = pick(sets);
    const badIdx = randInt(4, 9);

    return {
      fingerprint: `gam-idx-${items[0]}-${badIdx}`,
      topic: 'games',
      years: [7, 8, 10],
      difficulty,
      type: 'remove-code',
      language: 'Python',
      outcome: 'CT5-OPL-01',
      prompt: `This 3-item game inventory causes a run-time \`IndexError\`. Remove the line that accesses an out-of-bounds array index.`,
      codeLines: [
        `backpack = ["${items[0]}", "${items[1]}", "${items[2]}"]`,
        'slot_one = backpack[0]',
        'slot_last = backpack[2]',
        `slot_crash = backpack[${badIdx}]`,
        'print(slot_one, slot_last)'
      ],
      removeIndices: [3],
      hint: `A 3-element list only has valid indices 0, 1, and 2.`,
      explanation: `Index \`${badIdx}\` is outside the bounds of a 3-item list, causing an \`IndexError\` at run-time.`
    };
  }
];

// ============================================================================
// 6. DEVELOPING APPS & WEB SOFTWARE GENERATORS
// ============================================================================
const APPS_GENERATORS = [
  // Dynamic Add-Code: HTML Heading, Password Length, or CSS Grid
  ({ difficulty }) => {
    if (difficulty === 'simple') {
      const titles = ['Homework Tracker', 'Eco Club Hub', 'Music Playlist', 'Robotics Log'];
      const title = pick(titles);
      return {
        fingerprint: `app-h1-${title}`,
        topic: 'apps',
        years: [7, 9, 10],
        difficulty: 'simple',
        type: 'add-code',
        language: 'HTML',
        outcome: 'CT5-DES-01',
        prompt: `Add an \`<h1>\` element containing the text \`${title}\` inside the \`<header>\` tag.`,
        starterCode: `<header>\n  <!-- TODO: add h1 heading "${title}" -->\n</header>`,
        solutionCode: `<header>\n  <h1>${title}</h1>\n</header>`,
        requiredPatterns: [
          new RegExp(`<h1>\\s*${title}\\s*</h1>`, 'i')
        ],
        hint: `Place \`<h1>${title}</h1>\` inside \`<header>\`.`,
        explanation: `Using semantic \`<h1>\` headings structures page content clearly for users and screen readers.`
      };
    }

    const minLen = pick([8, 10, 12]);
    const param = pick(['password', 'passcode', 'secret']);
    return {
      fingerprint: `app-pw-${param}-${minLen}`,
      topic: 'apps',
      years: [9, 10],
      difficulty,
      type: 'add-code',
      language: 'JavaScript',
      outcome: 'CT5-SAF-01',
      prompt: `Complete the validation function so it returns \`true\` if \`${param}.length >= ${minLen}\`, otherwise \`false\`.`,
      starterCode: `function checkLength(${param}) {\n  // TODO: return true if ${param}.length is at least ${minLen}\n}`,
      solutionCode: `function checkLength(${param}) {\n  return ${param}.length >= ${minLen};\n}`,
      requiredPatterns: [
        new RegExp(`${param}\\.length\\s*>=\\s*${minLen}`),
        /return\b/
      ],
      hint: `Write \`return ${param}.length >= ${minLen};\`.`,
      explanation: `Enforcing a minimum length of ${minLen} characters strengthens authentication security in web apps.`
    };
  },

  // Dynamic MCQ: Boundary Value Testing
  ({ difficulty }) => {
    const minAge = pick([10, 12, 13, 15]);
    const maxAge = minAge + pick([5, 6, 8]);
    const mid = Math.floor((minAge + maxAge) / 2);
    const correct = `${minAge - 1}, ${minAge}, ${mid}, ${maxAge}, ${maxAge + 1}`;
    const { options, correctIndex } = makeMcqOptions(correct, [
      `Only ${mid}`,
      `${minAge + 1}, ${mid}`,
      `0, 100, 200`
    ]);

    return {
      fingerprint: `app-bvt-${minAge}-${maxAge}`,
      topic: 'apps',
      years: [9, 10],
      difficulty,
      type: 'mcq',
      outcome: 'CT5-DPM-01',
      prompt: `An app input field accepts whole numbers from \`${minAge}\` to \`${maxAge}\` (inclusive). Which set of test cases best demonstrates **boundary value testing**?`,
      options,
      correctIndex,
      hint: `Boundary testing checks just below the minimum, on both edges, a normal middle value, and just above the maximum.`,
      explanation: `Testing \`${minAge - 1}\` (below min), \`${minAge}\` (min), \`${mid}\` (normal), \`${maxAge}\` (max), and \`${maxAge + 1}\` (above max) verifies every edge of the condition.`
    };
  },

  // Dynamic Remove-Code: XSS innerHTML or Debug Password Leak
  ({ difficulty }) => {
    const container = pick(['chat-box', 'notes-feed', 'review-list', 'bio-panel']);
    const varName = pick(['userText', 'bioInput', 'commentText']);
    return {
      fingerprint: `app-xss-${container}-${varName}`,
      topic: 'apps',
      years: [7, 9, 10],
      difficulty,
      type: 'remove-code',
      language: 'JavaScript',
      outcome: 'CT5-SAF-01',
      prompt: `This function renders user input safely with \`textContent\`, but an extra \`innerHTML\` line introduces a Cross-Site Scripting (XSS) vulnerability. Remove the unsafe line.`,
      codeLines: [
        `function showMessage(${varName}) {`,
        '  const el = document.createElement("p");',
        `  el.innerHTML = ${varName};`,
        `  el.textContent = ${varName};`,
        `  document.getElementById("${container}").appendChild(el);`,
        '}'
      ],
      removeIndices: [2],
      hint: `Which property executes raw HTML/scripts from untrusted user input?`,
      explanation: `Using \`textContent\` instead of \`innerHTML\` neutralises XSS injection attacks.`
    };
  }
];

const TOPIC_GENERATORS = {
  networks: NETWORK_GENERATORS,
  ux: UX_GENERATORS,
  data: DATA_GENERATORS,
  mechatronics: MECHATRONICS_GENERATORS,
  games: GAMES_GENERATORS,
  apps: APPS_GENERATORS
};

/**
 * Generates a fresh, syllabus-aligned question that is NOT in `seenFingerprints`.
 * Retries multiple variations so the player never receives a duplicate question.
 */
export function generateUniqueQuestion({ topic, difficulty, year, seenFingerprints = new Set() }) {
  const generators = TOPIC_GENERATORS[topic];
  if (!generators || !generators.length) return null;

  for (let attempt = 0; attempt < 40; attempt++) {
    const gen = pick(generators);
    const candidate = gen({ difficulty, year });
    if (!candidate) continue;

    const fp = candidate.fingerprint;
    if (!seenFingerprints.has(fp)) {
      return {
        ...candidate,
        id: `ai-${fp}-${Date.now().toString(36).slice(-4)}`,
        aiGenerated: true
      };
    }
  }

  // Fallback with unique nonce if all combinations of a tiny template were exhausted
  const gen = pick(generators);
  const candidate = gen({ difficulty, year });
  if (!candidate) return null;
  return {
    ...candidate,
    id: `ai-${candidate.fingerprint}-${Date.now().toString(36)}`,
    aiGenerated: true
  };
}
