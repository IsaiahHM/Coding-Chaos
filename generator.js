/**
 * Coding Chaos — 100% Procedural Random Syllabus Question Generator
 * Dynamically synthesizes unique, syllabus-aligned, mathematically & syntactically verified
 * questions on the fly across all 6 focus areas, Years 7–10 (Stages 4 & 5),
 * Simple / Standard / Advanced tiers, and all 3 formats (mcq, add-code, remove-code).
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
// 1. MODELLING NETWORKS & SOCIAL CONNECTIONS
// ============================================================================
const NETWORK_GENERATORS = [
  // MCQ: Dynamic Graph Theory Node Degree
  {
    type: 'mcq',
    difficulties: ['simple', 'standard', 'advanced'],
    generate: ({ difficulty }) => {
      const scenarios = [
        { kind: 'computer network', nodes: ['Router-A', 'Switch-B', 'Server-C', 'Printer-D', 'Laptop-E', 'Tablet-F', 'NAS-G'] },
        { kind: 'social network sociogram', nodes: ['Mia', 'Liam', 'Zoe', 'Noah', 'Ava', 'Ethan', 'Chloe'] },
        { kind: 'IoT smart-campus network', nodes: ['Gateway', 'SolarHub', 'WeatherNode', 'DoorLock', 'AirSensor', 'BellCtrl', 'Camera-1'] }
      ];
      const sc = pick(scenarios);
      const shuffled = shuffleArr(sc.nodes);
      const target = shuffled[0];
      const deg = difficulty === 'simple' ? randInt(2, 3) : difficulty === 'standard' ? randInt(3, 4) : randInt(4, 5);
      const neighbours = shuffled.slice(1, 1 + deg);
      const extraNode = shuffled[shuffled.length - 1];
      const edges = neighbours.map((n) => `${target}–${n}`);
      if (!neighbours.includes(extraNode)) edges.push(`${neighbours[0]}–${extraNode}`);

      const { options, correctIndex } = makeMcqOptions(`${deg}`, [
        `${deg + 1}`,
        `${Math.max(1, deg - 1)}`,
        `${edges.length + 1}`
      ]);

      return {
        fingerprint: `net-deg-${target}-${deg}-${neighbours.slice(0, 3).join('_')}`,
        topic: 'networks',
        years: [8, 9, 10],
        difficulty,
        type: 'mcq',
        outcome: 'CT5-DAT-01',
        prompt: `In a ${sc.kind} graph with edges ${edges.join(', ')}, what is the **degree** of node \`${target}\`?`,
        options,
        correctIndex,
        hint: `Count how many edges directly connect to \`${target}\`.`,
        explanation: `Node \`${target}\` has ${deg} direct connections (${neighbours.join(', ')}), so its degree is ${deg}.`
      };
    }
  },

  // MCQ: Dynamic Shortest Path in a Network Graph
  {
    type: 'mcq',
    difficulties: ['standard', 'advanced'],
    generate: ({ difficulty }) => {
      const sets = [
        ['Node-A', 'Node-B', 'Node-C', 'Node-D', 'Node-E'],
        ['Router-1', 'Switch-2', 'Bridge-3', 'Hub-4', 'Server-5'],
        ['Alex', 'Sam', 'Kai', 'Tia', 'Leo']
      ];
      const [n1, n2, n3, n4, n5] = shuffleArr(pick(sets));
      const directHops = pick([2, 3]);
      let edges;
      let pathDesc;
      if (directHops === 2) {
        edges = [`${n1}–${n2}`, `${n2}–${n4}`, `${n1}–${n3}`, `${n3}–${n5}`, `${n5}–${n4}`];
        pathDesc = `${n1} → ${n2} → ${n4}`;
      } else {
        edges = [`${n1}–${n2}`, `${n2}–${n3}`, `${n3}–${n4}`, `${n1}–${n5}`, `${n5}–${n2}`];
        pathDesc = `${n1} → ${n2} → ${n3} → ${n4}`;
      }

      const { options, correctIndex } = makeMcqOptions(
        `${directHops} edges (${pathDesc})`,
        [
          `${directHops - 1} edge${directHops - 1 === 1 ? '' : 's'}`,
          `${directHops + 1} edges`,
          `${edges.length} edges`
        ]
      );

      return {
        fingerprint: `net-path-${n1}-${n4}-${directHops}`,
        topic: 'networks',
        years: [8, 9, 10],
        difficulty,
        type: 'mcq',
        outcome: 'CT5-DAT-01',
        prompt: `A network graph has connections: ${edges.join(', ')}. What is the **shortest path length** from \`${n1}\` to \`${n4}\`?`,
        options,
        correctIndex,
        hint: `Trace the fewest number of edges needed to travel from \`${n1}\` to \`${n4}\`.`,
        explanation: `The shortest path from \`${n1}\` to \`${n4}\` is ${pathDesc}, which uses ${directHops} edges.`
      };
    }
  },

  // MCQ: Network Hardware, Compression & Security Scenarios
  {
    type: 'mcq',
    difficulties: ['simple', 'standard', 'advanced'],
    generate: ({ difficulty }) => {
      const bank = [
        {
          key: 'router-role',
          diff: 'simple',
          q: `A ${pick(['school', 'library', 'science lab', 'home office'])} wants to connect its local wired & Wi-Fi devices to the Internet and forward packets between networks. Which device is required?`,
          correct: 'Router',
          wrong: ['Touchscreen monitor', 'Mechanical keyboard', 'Barcode scanner'],
          hint: 'Its name comes from finding the best route for data packets between networks.',
          exp: 'A router directs data packets between a local area network (LAN) and external networks like the Internet.'
        },
        {
          key: 'compression-bw',
          diff: 'standard',
          q: `Before transmitting ${randInt(20, 90)} high-resolution camera frames across a limited-bandwidth link, the system applies data compression. Why?`,
          correct: 'It reduces the number of bits sent, lowering bandwidth usage and speeding up transmission',
          wrong: [
            'It doubles the packet size so routers can see them more easily',
            'It replaces Ethernet cables with Bluetooth automatically',
            'It removes the need for any network authentication'
          ],
          hint: 'Think about how smaller files travel over a network connection.',
          exp: 'Compression shrinks file sizes so fewer bits traverse the link, saving bandwidth and reducing latency.'
        },
        {
          key: 'nonfunc-sec',
          diff: 'advanced',
          q: `Which pair correctly matches a **non-functional requirement** with an appropriate **network security mitigation** for an enterprise IoT platform?`,
          correct: '99.9% uptime under load + Rate limiting and DDoS mitigation',
          wrong: [
            'Users can click Export + Brighter cyan button border',
            'Store sensor IDs in SQL + Lossy JPEG compression on text',
            'Display a weekly graph + Removing all user passwords'
          ],
          hint: 'Non-functional requirements describe system qualities like availability, performance, and security.',
          exp: 'Availability (uptime) is a non-functional requirement, and rate limiting/DDoS protection defends against availability attacks.'
        }
      ];
      const item = bank.find((b) => b.diff === difficulty) || pick(bank);
      const { options, correctIndex } = makeMcqOptions(item.correct, item.wrong);
      return {
        fingerprint: `net-mcq-${item.key}-${item.q.slice(0, 28)}`,
        topic: 'networks',
        years: [8, 9, 10],
        difficulty,
        type: 'mcq',
        outcome: 'CT5-SAF-01',
        prompt: item.q,
        options,
        correctIndex,
        hint: item.hint,
        explanation: item.exp
      };
    }
  },

  // Add-Code: Dynamic SQL SELECT / WHERE / ORDER BY / LIMIT
  {
    type: 'add-code',
    difficulties: ['simple', 'standard', 'advanced'],
    generate: ({ difficulty }) => {
      const tables = [
        { table: 'iot_sensors', cols: 'sensor_id, location', sortCol: 'battery_pct', field: 'status', val: pick(['offline', 'active', 'standby']) },
        { table: 'network_nodes', cols: 'node_name, ip_address', sortCol: 'bandwidth_mbps', field: 'zone', val: pick(['library', 'lab_1', 'admin', 'stem_wing']) },
        { table: 'router_logs', cols: 'node_id, latency_ms', sortCol: 'latency_ms', field: 'protocol', val: pick(['HTTPS', 'DNS', 'SSH', 'TLS']) }
      ];
      const t = pick(tables);

      if (difficulty === 'simple') {
        return {
          fingerprint: `net-sql-s-${t.table}`,
          topic: 'networks',
          years: [8, 9, 10],
          difficulty: 'simple',
          type: 'add-code',
          language: 'SQL',
          outcome: 'CT5-DAT-02',
          prompt: `Complete the SQL query to retrieve all columns from the \`${t.table}\` table.`,
          starterCode: `-- Retrieve every column from ${t.table}\nSELECT *\n-- TODO: add the FROM clause for ${t.table}`,
          solutionCode: `SELECT *\nFROM ${t.table};`,
          requiredPatterns: [
            /SELECT\s+\*/i,
            new RegExp(`FROM\\s+${t.table}\\b`, 'i')
          ],
          hint: `Add \`FROM ${t.table};\` on the next line.`,
          explanation: `\`SELECT * FROM ${t.table};\` returns all columns and rows from the \`${t.table}\` table.`
        };
      }

      if (difficulty === 'standard') {
        return {
          fingerprint: `net-sql-m-${t.table}-${t.val}`,
          topic: 'networks',
          years: [8, 9, 10],
          difficulty: 'standard',
          type: 'add-code',
          language: 'SQL',
          outcome: 'CT5-DAT-02',
          prompt: `Add a \`WHERE\` clause to return rows from \`${t.table}\` where \`${t.field}\` equals \`'${t.val}'\`.`,
          starterCode: `SELECT ${t.cols}\nFROM ${t.table}\n-- TODO: filter where ${t.field} equals '${t.val}'`,
          solutionCode: `SELECT ${t.cols}\nFROM ${t.table}\nWHERE ${t.field} = '${t.val}';`,
          requiredPatterns: [
            new RegExp(`WHERE\\s+${t.field}\\s*=\\s*['"]${t.val}['"]`, 'i')
          ],
          hint: `Add \`WHERE ${t.field} = '${t.val}'\`.`,
          explanation: `The \`WHERE\` clause filters records so only rows matching \`${t.field} = '${t.val}'\` are returned.`
        };
      }

      const limitN = randInt(3, 10);
      return {
        fingerprint: `net-sql-a-${t.table}-${t.val}-${limitN}`,
        topic: 'networks',
        years: [9, 10],
        difficulty: 'advanced',
        type: 'add-code',
        language: 'SQL',
        outcome: 'CT5-DAT-02',
        prompt: `Complete the SQL query on \`${t.table}\` to filter where \`${t.field} = '${t.val}'\`, sort by \`${t.sortCol}\` descending (\`ORDER BY ... DESC\`), and limit output to \`${limitN}\` rows.`,
        starterCode: `SELECT ${t.cols}, ${t.sortCol}\nFROM ${t.table}\n-- TODO: add WHERE, ORDER BY ${t.sortCol} DESC, and LIMIT ${limitN}`,
        solutionCode: `SELECT ${t.cols}, ${t.sortCol}\nFROM ${t.table}\nWHERE ${t.field} = '${t.val}'\nORDER BY ${t.sortCol} DESC\nLIMIT ${limitN};`,
        requiredPatterns: [
          new RegExp(`WHERE\\s+${t.field}\\s*=\\s*['"]${t.val}['"]`, 'i'),
          new RegExp(`ORDER\\s+BY\\s+${t.sortCol}\\s+DESC`, 'i'),
          new RegExp(`LIMIT\\s+${limitN}\\b`, 'i')
        ],
        hint: `Combine \`WHERE ${t.field} = '${t.val}'\`, \`ORDER BY ${t.sortCol} DESC\`, and \`LIMIT ${limitN}\`.`,
        explanation: `Using \`WHERE\`, \`ORDER BY ... DESC\`, and \`LIMIT ${limitN}\` extracts the top ${limitN} matching network records.`
      };
    }
  },

  // Add-Code: Python Network Hub Counter
  {
    type: 'add-code',
    difficulties: ['advanced'],
    generate: () => {
      const thresh = pick([2, 3, 4]);
      const counter = pick(['hub_count', 'major_nodes', 'high_degree']);
      return {
        fingerprint: `net-hubs-${counter}-${thresh}`,
        topic: 'networks',
        years: [9, 10],
        difficulty: 'advanced',
        type: 'add-code',
        language: 'Python',
        outcome: 'CT5-DAT-01',
        prompt: `Inside the loop, check if \`len(links) >= ${thresh}\` and increment \`${counter}\` by 1 to count high-degree hub nodes.`,
        starterCode: `network = {\n    "Core": ["A", "B", "C", "D"],\n    "A": ["Core"],\n    "Switch": ["Core", "E", "F"]\n}\n${counter} = 0\nfor node, links in network.items():\n    # TODO: if len(links) >= ${thresh}, increment ${counter}\nprint(${counter})`,
        solutionCode: `network = {\n    "Core": ["A", "B", "C", "D"],\n    "A": ["Core"],\n    "Switch": ["Core", "E", "F"]\n}\n${counter} = 0\nfor node, links in network.items():\n    if len(links) >= ${thresh}:\n        ${counter} += 1\nprint(${counter})`,
        requiredPatterns: [
          new RegExp(`if\\s+len\\(\\s*links\\s*\\)\\s*>=\\s*${thresh}\\s*:`),
          new RegExp(`${counter}\\s*(\\+=\\s*1|=\\s*${counter}\\s*\\+\\s*1)`)
        ],
        hint: `Write \`if len(links) >= ${thresh}:\` followed by indented \`${counter} += 1\`.`,
        explanation: `Checking \`len(links) >= ${thresh}\` identifies every hub node with degree ${thresh} or higher.`
      };
    }
  },

  // Remove-Code: PII Leak or SSL Bypass or Degree Double-Count
  {
    type: 'remove-code',
    difficulties: ['simple', 'standard', 'advanced'],
    generate: ({ difficulty }) => {
      if (difficulty === 'advanced') {
        const fn = pick(['get_degree', 'node_degree', 'count_links']);
        return {
          fingerprint: `net-rem-deg-${fn}`,
          topic: 'networks',
          years: [9, 10],
          difficulty: 'advanced',
          type: 'remove-code',
          language: 'Python',
          outcome: 'CT5-DAT-02',
          prompt: `This graph function \`${fn}\` mistakenly doubles every node's degree. Remove the buggy line.`,
          codeLines: [
            `def ${fn}(graph, node):`,
            '    if node not in graph:',
            '        return 0',
            '    edges = graph[node]',
            '    edges = edges + edges',
            '    return len(edges)'
          ],
          removeIndices: [4],
          hint: 'Look at how `edges` is modified right before `return len(edges)`.',
          explanation: '`edges = edges + edges` duplicates the adjacency list, returning double the real node degree.'
        };
      }

      if (difficulty === 'standard') {
        const endpoint = pick(['readings', 'metrics', 'alerts', 'telemetry']);
        return {
          fingerprint: `net-rem-ssl-${endpoint}`,
          topic: 'networks',
          years: [8, 9, 10],
          difficulty: 'standard',
          type: 'remove-code',
          language: 'Python',
          outcome: 'CT5-SAF-01',
          prompt: `This HTTPS client for \`/${endpoint}\` contains a line that disables SSL/TLS certificate verification. Remove the insecure line.`,
          codeLines: [
            'import requests',
            `url = "https://iot.school.edu.au/${endpoint}"`,
            'verify_ssl = False  # bypass certificate check',
            'headers = {"Authorization": "Bearer " + token}',
            'res = requests.get(url, headers=headers, verify=True)'
          ],
          removeIndices: [2],
          hint: 'Look for a variable setting SSL verification to `False`.',
          explanation: 'Disabling SSL/TLS verification exposes encrypted traffic to Man-in-the-Middle (MitM) attacks.'
        };
      }

      const sensor = pick(['SOLAR-04', 'WEATHER-09', 'LIBRARY-02', 'GYM-07', 'GARDEN-11', 'ROOF-03']);
      const pii = pick([
        { line: 'student_home_address = "18 Harbour St, Sydney"', desc: 'home address' },
        { line: 'parent_mobile = "0412 345 678"', desc: 'personal mobile number' },
        { line: 'student_dob = "2012-05-14"', desc: 'date of birth' },
        { line: 'admin_wifi_pass = "CampusWiFi!2026"', desc: 'plain-text Wi-Fi password' }
      ]);
      const val = randInt(16, 36);
      return {
        fingerprint: `net-rem-pii-${sensor}-${pii.desc}`,
        topic: 'networks',
        years: [8, 9, 10],
        difficulty: 'simple',
        type: 'remove-code',
        language: 'Python',
        outcome: 'CT5-SAF-01',
        prompt: `This public IoT script for sensor \`${sensor}\` accidentally includes sensitive data (${pii.desc}). Remove the line that should not be there.`,
        codeLines: [
          `sensor_id = "${sensor}"`,
          `reading = ${val}`,
          pii.line,
          'payload = {"sensor": sensor_id, "value": reading}',
          'send_public(payload)'
        ],
        removeIndices: [2],
        hint: `Find the line storing unnecessary PII or credentials (${pii.desc}).`,
        explanation: `Keeping ${pii.desc} out of public IoT scripts protects user privacy and prevents data leaks.`
      };
    }
  }
];

// ============================================================================
// 2. DESIGNING FOR USER EXPERIENCE (UX)
// ============================================================================
const UX_GENERATORS = [
  // MCQ: Dynamic Usability Metric & UX Principles
  {
    type: 'mcq',
    difficulties: ['simple', 'standard', 'advanced'],
    generate: ({ difficulty }) => {
      if (difficulty === 'standard') {
        const total = pick([10, 20, 25, 50]);
        const passed = randInt(Math.floor(total * 0.4), total - 2);
        const pct = Math.round((passed / total) * 100);
        const { options, correctIndex } = makeMcqOptions(`${pct}%`, [
          `${Math.min(100, pct + 10)}%`,
          `${Math.max(0, pct - 10)}%`,
          `${100 - pct}%`
        ]);
        return {
          fingerprint: `ux-rate-${passed}-${total}`,
          topic: 'ux',
          years: [7, 9, 10],
          difficulty: 'standard',
          type: 'mcq',
          outcome: 'CT5-DES-01',
          prompt: `During usability testing of a new school app prototype, **${passed} out of ${total}** testers completed the checkout task without assistance. What is the task completion rate?`,
          options,
          correctIndex,
          hint: `Calculate (${passed} ÷ ${total}) × 100.`,
          explanation: `${passed} ÷ ${total} × 100 = ${pct}%, a key quantitative UX efficiency metric.`
        };
      }

      const pool = [
        {
          key: 'ui-vs-ux',
          diff: 'simple',
          q: 'Which statement accurately distinguishes **UI (User Interface)** from **UX (User Experience)**?',
          correct: 'UI covers visual controls and layout; UX is the overall ease, accessibility, and feeling of using the product',
          wrong: [
            'UI is for mobile apps and UX is only for desktop spreadsheets',
            'UI is written in SQL while UX is written in Python',
            'UI and UX are both names for physical computer cables'
          ],
          hint: 'Think of the buttons/screens (UI) versus how smooth and intuitive the whole journey feels (UX).',
          exp: 'UI focuses on interactive visual elements, while UX covers the complete end-to-end user experience.'
        },
        {
          key: 'lossy-vs-lossless',
          diff: 'simple',
          q: 'Which image compression type permanently discards minor visual detail to create much smaller photo files (such as JPEG)?',
          correct: 'Lossy compression',
          wrong: ['Lossless compression', 'Data validation', 'Two-factor authentication'],
          hint: 'Some original pixel data is "lost" to save space.',
          exp: 'Lossy compression reduces file size significantly by permanently discarding less noticeable detail.'
        },
        {
          key: 'inclusive-wcag',
          diff: 'advanced',
          q: 'When designing a public community portal for diverse audiences—including Aboriginal and Torres Strait Islander Peoples, culturally diverse users, and people with disability—which approach best demonstrates inclusive UX?',
          correct: 'Co-design with diverse users, follow WCAG accessibility standards, use plain language, and respect ICIP protocols',
          wrong: [
            'Use 9px light-grey text and technical jargon to save vertical space',
            'Support only one flagship phone model in English',
            'Remove all keyboard navigation and alt text to load faster'
          ],
          hint: 'Look for WCAG accessibility, co-design, and Indigenous Cultural and Intellectual Property (ICIP) respect.',
          exp: 'Inclusive UX combines co-design, WCAG accessibility, clear communication, and respect for ICIP protocols.'
        }
      ];
      const item = pool.find((p) => p.diff === difficulty) || pick(pool);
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
  },

  // Add-Code: Accessible HTML alt, Semantic <nav>, Reduced Motion CSS, or UX Spreadsheet IF
  {
    type: 'add-code',
    difficulties: ['simple', 'standard', 'advanced'],
    generate: ({ difficulty }) => {
      if (difficulty === 'simple') {
        const imgs = [
          { file: 'campus-map.png', desc: 'School campus map' },
          { file: 'timetable-grid.png', desc: 'Weekly class timetable' },
          { file: 'library-floorplan.png', desc: 'Library floorplan' },
          { file: 'bus-routes.png', desc: 'School bus routes' },
          { file: 'lab-safety.png', desc: 'Science lab safety poster' }
        ];
        const item = pick(imgs);
        return {
          fingerprint: `ux-alt-${item.file}`,
          topic: 'ux',
          years: [7, 9, 10],
          difficulty: 'simple',
          type: 'add-code',
          language: 'HTML',
          outcome: 'CT5-DES-01',
          prompt: `Improve accessibility for screen readers by adding a descriptive \`alt\` attribute to the \`<img>\` tag for \`${item.file}\`.`,
          starterCode: `<img src="${item.file}" >`,
          solutionCode: `<img src="${item.file}" alt="${item.desc}">`,
          requiredPatterns: [
            new RegExp(`<img\\b[^>]*src=["']${item.file.replace('.', '\\.')}["']`, 'i'),
            /\balt\s*=\s*["'][^"']{3,}["']/i
          ],
          hint: `Add \`alt="${item.desc}"\` inside the \`<img>\` tag.`,
          explanation: `Descriptive \`alt\` text lets assistive technologies convey visual information to visually impaired users.`
        };
      }

      if (difficulty === 'standard') {
        const navName = pick(['Main Navigation', 'Site Menu', 'Course Links', 'Footer Navigation']);
        return {
          fingerprint: `ux-nav-${navName}`,
          topic: 'ux',
          years: [7, 9, 10],
          difficulty: 'standard',
          type: 'add-code',
          language: 'HTML',
          outcome: 'CT5-DES-01',
          prompt: `Apply semantic Information Architecture by wrapping these links in a \`<nav aria-label="${navName}">\` element.`,
          starterCode: `<!-- TODO: wrap links inside <nav aria-label="${navName}"> ... </nav> -->\n  <a href="#home">Home</a>\n  <a href="#topics">Topics</a>\n  <a href="#help">Help</a>`,
          solutionCode: `<nav aria-label="${navName}">\n  <a href="#home">Home</a>\n  <a href="#topics">Topics</a>\n  <a href="#help">Help</a>\n</nav>`,
          requiredPatterns: [
            new RegExp(`<nav\\b[^>]*aria-label=["']${navName}["'][^>]*>`, 'i'),
            /<\/nav>/i
          ],
          hint: `Place \`<nav aria-label="${navName}">\` above the links and \`</nav>\` below them.`,
          explanation: `Semantic \`<nav>\` landmarks with \`aria-label\` help keyboard and screen-reader users jump straight to navigation.`
        };
      }

      // Advanced: UX Spreadsheet IF(AVERAGE) or prefers-reduced-motion CSS
      if (Math.random() < 0.5) {
        const thresh = pick([15, 20, 25, 30, 40]);
        const col = pick(['B', 'C', 'D']);
        const endRow = randInt(12, 35);
        return {
          fingerprint: `ux-sheet-${col}${endRow}-${thresh}`,
          topic: 'ux',
          years: [9, 10],
          difficulty: 'advanced',
          type: 'add-code',
          language: 'Spreadsheet',
          outcome: 'CT5-DAT-02',
          prompt: `In a UX usability spreadsheet, cells \`${col}2:${col}${endRow}\` store task completion times (seconds). Write a formula using \`IF\` and \`AVERAGE\` that returns \`"Pass"\` if \`AVERAGE(${col}2:${col}${endRow}) < ${thresh}\`, otherwise \`"Redesign"\`.`,
          starterCode: `=`,
          solutionCode: `=IF(AVERAGE(${col}2:${col}${endRow})<${thresh}, "Pass", "Redesign")`,
          requiredPatterns: [
            /^=\s*IF\s*\(/i,
            new RegExp(`AVERAGE\\s*\\(\\s*${col}2:${col}${endRow}\\s*\\)\\s*<\\s*${thresh}`, 'i'),
            /["']Pass["']\s*,\s*["']Redesign["']/i
          ],
          hint: `Format: \`=IF(AVERAGE(${col}2:${col}${endRow})<${thresh}, "Pass", "Redesign")\``,
          explanation: `Decision formulas combining \`IF\` and \`AVERAGE\` automate UX benchmark evaluation.`
        };
      }

      const cls = pick(['.vortex-bg', '.pulse-ring', '.hero-orbit', '.banner-glow']);
      return {
        fingerprint: `ux-motion-${cls}`,
        topic: 'ux',
        years: [9, 10],
        difficulty: 'advanced',
        type: 'add-code',
        language: 'CSS',
        outcome: 'CT5-DES-01',
        prompt: `Add a \`@media (prefers-reduced-motion: reduce)\` query that sets \`animation: none;\` on \`${cls}\` to support motion-sensitive users.`,
        starterCode: `${cls} {\n  animation: spin 10s linear infinite;\n}\n/* TODO: add prefers-reduced-motion media query */`,
        solutionCode: `${cls} {\n  animation: spin 10s linear infinite;\n}\n@media (prefers-reduced-motion: reduce) {\n  ${cls} {\n    animation: none;\n  }\n}`,
        requiredPatterns: [
          /@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/i,
          /animation\s*:\s*none/i
        ],
        hint: `Write \`@media (prefers-reduced-motion: reduce) { ${cls} { animation: none; } }\`.`,
        explanation: `Honouring \`prefers-reduced-motion\` prevents discomfort for users with vestibular sensitivities.`
      };
    }
  },

  // Remove-Code: Contrast / Focus Outline / Disabled Trap
  {
    type: 'remove-code',
    difficulties: ['simple', 'standard', 'advanced'],
    generate: ({ difficulty }) => {
      const cls = pick(['.primary-btn', '.nav-cta', '.quiz-submit', '.action-pill', '.card-btn']);
      const bugs = [
        { line: '  color: #f5f5f5; /* poor contrast on white */', reason: 'almost invisible text contrast on a white background' },
        { line: '  outline: none; /* hides keyboard focus */', reason: 'removing keyboard focus visibility' },
        { line: '  font-size: 6px; /* unreadable size */', reason: 'unreadable 6px font size' },
        { line: '  pointer-events: none; /* blocks all clicks */', reason: 'blocking users from clicking the button' }
      ];
      const bad = pick(bugs);
      return {
        fingerprint: `ux-rem-${cls}-${bad.reason}`,
        topic: 'ux',
        years: [7, 9, 10],
        difficulty,
        type: 'remove-code',
        language: 'CSS',
        outcome: 'CT5-DES-01',
        prompt: `This CSS rule for \`${cls}\` has one line that breaks accessibility/usability (${bad.reason}). Remove the bad line.`,
        codeLines: [
          `${cls} {`,
          '  background-color: #ffffff;',
          bad.line,
          '  color: #0b2545;',
          '  padding: 12px 20px;',
          '}'
        ],
        removeIndices: [2],
        hint: `Look for the line causing ${bad.reason}.`,
        explanation: `Removing that line restores accessible contrast, readability, and interactive usability.`
      };
    }
  }
];

// ============================================================================
// 3. ANALYSING DATA
// ============================================================================
const DATA_GENERATORS = [
  // MCQ: Dynamic Data Summary / 3Vs / Data Types / Relational DB / ML Classifier
  {
    type: 'mcq',
    difficulties: ['simple', 'standard', 'advanced'],
    generate: ({ difficulty }) => {
      if (difficulty === 'simple') {
        const scenarios = [
          {
            key: 'bool',
            q: `A survey form records whether a student consented to share anonymous results (\`True\` or \`False\`). Which data type fits best?`,
            correct: 'Boolean',
            wrong: ['Float', 'String', 'Image'],
            hint: 'Only two possible states: True or False.',
            exp: 'Booleans represent binary True/False states cleanly and efficiently.'
          },
          {
            key: 'data-info',
            q: `A weather sensor outputs raw numbers: \`${randInt(18, 22)}, ${randInt(23, 27)}, ${randInt(28, 32)}\`. When processed into "Weekly average temperature was 25°C", what has the raw data become?`,
            correct: 'Information',
            wrong: ['Hardware', 'Lossy compression', 'A syntax error'],
            hint: 'Data given context and meaning becomes...',
            exp: 'Raw facts (data) become information once organised, processed, and interpreted in context.'
          }
        ];
        const s = pick(scenarios);
        const { options, correctIndex } = makeMcqOptions(s.correct, s.wrong);
        return {
          fingerprint: `dat-mcq-s-${s.key}-${s.q.slice(25, 45)}`,
          topic: 'data',
          years: [8, 9, 10],
          difficulty: 'simple',
          type: 'mcq',
          outcome: 'CT5-DAT-01',
          prompt: s.q,
          options,
          correctIndex,
          hint: s.hint,
          explanation: s.exp
        };
      }

      if (difficulty === 'standard') {
        const vCases = [
          { v: 'Velocity', desc: `millions of live traffic-camera readings streaming in every second` },
          { v: 'Volume', desc: `petabytes of historical satellite imagery stored over 20 years` },
          { v: 'Variety', desc: `combining CSV tables, JSON sensor feeds, audio clips, and satellite photos` }
        ];
        const picked = pick(vCases);
        const { options, correctIndex } = makeMcqOptions(picked.v, ['Volume', 'Variety', 'Velocity', 'Validation'].filter((x) => x !== picked.v));
        return {
          fingerprint: `dat-3v-${picked.v}`,
          topic: 'data',
          years: [8, 9, 10],
          difficulty: 'standard',
          type: 'mcq',
          outcome: 'CT5-DAT-02',
          prompt: `A data scientist is handling **${picked.desc}**. Which of the **3Vs of Big Data** does this primarily describe?`,
          options,
          correctIndex,
          hint: 'The 3Vs are Volume (amount), Variety (formats), and Velocity (speed).',
          explanation: `${picked.v} describes ${picked.desc}.`
        };
      }

      const { options, correctIndex } = makeMcqOptions(
        'It learns patterns from labelled training examples and predicts categories for unseen inputs',
        [
          'It picks a random label without inspecting any features',
          'It converts every database table into a JPEG photo',
          'It deletes all rows and outputs zero'
        ]
      );
      const useCase = pick(['spam email detection', 'plant species recognition', 'fraud alert flagging', 'handwriting recognition']);
      return {
        fingerprint: `dat-ml-${useCase}`,
        topic: 'data',
        years: [9, 10],
        difficulty: 'advanced',
        type: 'mcq',
        outcome: 'CT5-DAT-02',
        prompt: `How does a supervised **machine learning classifier** work when used for **${useCase}**?`,
        options,
        correctIndex,
        hint: 'Think about how training examples with known labels teach the model.',
        explanation: `A supervised classifier learns decision patterns from labelled training data to categorise new, unseen inputs.`
      };
    }
  },

  // Add-Code: Spreadsheet Formula / Python Range Validation / SQL UPDATE
  {
    type: 'add-code',
    difficulties: ['simple', 'standard', 'advanced'],
    generate: ({ difficulty }) => {
      if (difficulty === 'simple') {
        const fn = pick(['SUM', 'AVERAGE', 'MAX', 'MIN']);
        const col = pick(['B', 'C', 'D', 'E']);
        const endRow = randInt(10, 40);
        const desc = { SUM: 'total', AVERAGE: 'mean', MAX: 'highest value', MIN: 'lowest value' }[fn];
        return {
          fingerprint: `dat-sheet-${fn}-${col}${endRow}`,
          topic: 'data',
          years: [8, 9, 10],
          difficulty: 'simple',
          type: 'add-code',
          language: 'Spreadsheet',
          outcome: 'CT5-DAT-02',
          prompt: `Write a spreadsheet formula using \`${fn}\` to find the **${desc}** of values in cells \`${col}2:${col}${endRow}\`.`,
          starterCode: `=`,
          solutionCode: `=${fn}(${col}2:${col}${endRow})`,
          requiredPatterns: [
            new RegExp(`^=\\s*${fn}\\s*\\(\\s*${col}2:${col}${endRow}\\s*\\)`, 'i')
          ],
          hint: `Use \`=${fn}(${col}2:${col}${endRow})\`.`,
          explanation: `\`=${fn}(${col}2:${col}${endRow})\` computes the ${desc} across that range.`
        };
      }

      if (difficulty === 'standard') {
        const minV = pick([0, 1, 5, 10]);
        const maxV = pick([50, 100, 120, 200]);
        const param = pick(['age', 'score', 'temp', 'rating', 'humidity']);
        return {
          fingerprint: `dat-val-${param}-${minV}-${maxV}`,
          topic: 'data',
          years: [8, 9, 10],
          difficulty: 'standard',
          type: 'add-code',
          language: 'Python',
          outcome: 'CT5-DAT-02',
          prompt: `Complete \`validate_${param}(${param})\` to return \`True\` only when \`${param}\` is between \`${minV}\` and \`${maxV}\` (inclusive), else \`False\`.`,
          starterCode: `def validate_${param}(${param}):\n    # TODO: return True if ${minV} <= ${param} <= ${maxV}, else False\n`,
          solutionCode: `def validate_${param}(${param}):\n    return ${minV} <= ${param} <= ${maxV}`,
          requiredPatterns: [
            new RegExp(`(${minV}\\s*<=\\s*${param}\\s*<=\\s*${maxV}|${param}\\s*>=\\s*${minV}\\s+and\\s+${param}\\s*<=\\s*${maxV}|${param}\\s*<=\\s*${maxV}\\s+and\\s+${param}\\s*>=\\s*${minV})`),
            /return\b/
          ],
          hint: `Write \`return ${minV} <= ${param} <= ${maxV}\`.`,
          explanation: `Range validation rejects out-of-bounds inputs before they corrupt a dataset.`
        };
      }

      if (Math.random() < 0.5) {
        const sheet = pick(['Catalog', 'Inventory', 'Prices']);
        const colIdx = pick([2, 3, 4]);
        const endRow = randInt(25, 80);
        return {
          fingerprint: `dat-vlookup-${sheet}-${colIdx}-${endRow}`,
          topic: 'data',
          years: [9, 10],
          difficulty: 'advanced',
          type: 'add-code',
          language: 'Spreadsheet',
          outcome: 'CT5-DAT-02',
          prompt: `Write a \`VLOOKUP\` formula that looks up cell \`A2\` in \`${sheet}!A2:D${endRow}\`, returns column \`${colIdx}\`, and requires an exact match (\`FALSE\`).`,
          starterCode: `=`,
          solutionCode: `=VLOOKUP(A2, ${sheet}!A2:D${endRow}, ${colIdx}, FALSE)`,
          requiredPatterns: [
            /^=\s*VLOOKUP\s*\(/i,
            new RegExp(`A2\\s*,\\s*${sheet}!A2:D${endRow}`, 'i'),
            new RegExp(`,\\s*${colIdx}\\s*,\\s*(FALSE|0)\\s*\\)`, 'i')
          ],
          hint: `Syntax: \`=VLOOKUP(A2, ${sheet}!A2:D${endRow}, ${colIdx}, FALSE)\``,
          explanation: `\`VLOOKUP\` joins structured data across sheets; \`FALSE\` enforces an exact match.`
        };
      }

      const table = pick(['survey_records', 'air_quality', 'climate_logs', 'student_stats']);
      const idVal = randInt(12, 98);
      return {
        fingerprint: `dat-upd-${table}-${idVal}`,
        topic: 'data',
        years: [9, 10],
        difficulty: 'advanced',
        type: 'add-code',
        language: 'SQL',
        outcome: 'CT5-DAT-02',
        prompt: `Write a SQL \`UPDATE\` statement on \`${table}\` to set \`verified = 1\` where \`record_id = ${idVal}\`.`,
        starterCode: `-- TODO: update ${table} setting verified = 1 where record_id = ${idVal}\n`,
        solutionCode: `UPDATE ${table}\nSET verified = 1\nWHERE record_id = ${idVal};`,
        requiredPatterns: [
          new RegExp(`UPDATE\\s+${table}`, 'i'),
          /SET\s+verified\s*=\s*1/i,
          new RegExp(`WHERE\\s+record_id\\s*=\\s*${idVal}\\b`, 'i')
        ],
        hint: `Use \`UPDATE ${table} SET verified = 1 WHERE record_id = ${idVal};\`.`,
        explanation: `Always include a \`WHERE\` clause on \`UPDATE\` statements so only the targeted row changes.`
      };
    }
  },

  // Remove-Code: Corrupted Outlier / Accidental DELETE / Classifier Overwrite
  {
    type: 'remove-code',
    difficulties: ['simple', 'standard', 'advanced'],
    generate: ({ difficulty }) => {
      if (difficulty === 'standard') {
        const table = pick(['air_quality', 'rainfall_data', 'energy_usage', 'water_samples']);
        const station = pick(['Parramatta', 'Newcastle', 'Wollongong', 'Penrith']);
        const val = (randInt(80, 250) / 10).toFixed(1);
        return {
          fingerprint: `dat-rem-del-${table}-${station}`,
          topic: 'data',
          years: [8, 9, 10],
          difficulty: 'standard',
          type: 'remove-code',
          language: 'SQL',
          outcome: 'CT5-DAT-02',
          prompt: `This SQL script inserts a new measurement into \`${table}\`, but a dangerous line would wipe the entire table! Remove the destructive line.`,
          codeLines: [
            `INSERT INTO ${table} (station, reading)`,
            `VALUES ('${station}', ${val});`,
            `DELETE FROM ${table};`,
            `SELECT * FROM ${table} WHERE station = '${station}';`
          ],
          removeIndices: [2],
          hint: 'Look for a `DELETE` statement with no `WHERE` clause.',
          explanation: `\`DELETE FROM ${table};\` without a \`WHERE\` clause erases every record in the table.`
        };
      }

      if (difficulty === 'advanced') {
        const label = pick(['spam', 'fraud', 'urgent']);
        return {
          fingerprint: `dat-rem-clf-${label}`,
          topic: 'data',
          years: [9, 10],
          difficulty: 'advanced',
          type: 'remove-code',
          language: 'Python',
          outcome: 'CT5-DAT-02',
          prompt: `This simple classifier should tag suspicious items as \`"${label}"\`, but one line always overwrites the prediction back to \`"normal"\`. Remove the buggy line.`,
          codeLines: [
            'def classify(flag_a, flag_b):',
            '    result = "normal"',
            '    if flag_a and flag_b:',
            `        result = "${label}"`,
            '    result = "normal"',
            '    return result'
          ],
          removeIndices: [4],
          hint: 'Check what happens to `result` immediately after the `if` block.',
          explanation: `Reassigning \`result = "normal"\` overrides every \`"${label}"\` prediction.`
        };
      }

      const name = pick(['quiz_scores', 'humidity_pct', 'battery_pct', 'attendance_pct']);
      const bad = pick([-9999, -404, 99999, -250]);
      const v1 = randInt(60, 75);
      const v2 = randInt(76, 88);
      const v3 = randInt(89, 98);
      return {
        fingerprint: `dat-rem-out-${name}-${bad}-${v1}`,
        topic: 'data',
        years: [8, 9, 10],
        difficulty: 'simple',
        type: 'remove-code',
        language: 'Python',
        outcome: 'CT5-DAT-02',
        prompt: `This \`${name}\` dataset (valid range 0–100) has one corrupted outlier that will distort the average. Remove the invalid line.`,
        codeLines: [
          `${name} = [`,
          `    ${v1},`,
          `    ${v2},`,
          `    ${bad},  # corrupted input`,
          `    ${v3}`,
          ']'
        ],
        removeIndices: [3],
        hint: 'Valid values must be between 0 and 100.',
        explanation: `Removing impossible values like \`${bad}\` keeps averages and charts accurate.`
      };
    }
  }
];

// ============================================================================
// 4. BUILDING MECHATRONIC & AUTOMATED SYSTEMS
// ============================================================================
const MECHATRONICS_GENERATORS = [
  // MCQ: Dynamic Desk-Checking WHILE Loop (Mathematically computed live!)
  {
    type: 'mcq',
    difficulties: ['standard', 'advanced'],
    generate: ({ difficulty }) => {
      const varName = pick(['speed', 'power', 'angle', 'distance', 'pressure', 'charge']);
      const start = difficulty === 'standard' ? randInt(8, 16) : randInt(14, 28);
      const step = randInt(2, 5);
      const limit = randInt(1, 5);

      let v = start;
      while (v > limit) {
        v -= step;
      }
      const { options, correctIndex } = makeMcqOptions(`${v}`, [
        `${v + step}`,
        `${v - step}`,
        `${limit + 1}`
      ]);

      return {
        fingerprint: `mec-trace-${varName}-${start}-${step}-${limit}`,
        topic: 'mechatronics',
        years: [8, 9, 10],
        difficulty,
        type: 'mcq',
        outcome: 'CT5-OPL-01',
        prompt: `Desk-check this automated controller pseudocode:\n\`${varName} = ${start}\`\n\`WHILE ${varName} > ${limit}\`\n\`  ${varName} = ${varName} - ${step}\`\n\`ENDWHILE\`\n\`OUTPUT ${varName}\`\nWhat value is output?`,
        options,
        correctIndex,
        hint: `Start at ${start} and subtract ${step} repeatedly until the number is <= ${limit}.`,
        explanation: `Tracing \`${varName}\` from ${start} down by ${step} stops once \`${varName} <= ${limit}\`, outputting \`${v}\`.`
      };
    }
  },

  // MCQ: Sensors, Actuators, Microcontrollers & End Effectors
  {
    type: 'mcq',
    difficulties: ['simple', 'standard'],
    generate: ({ difficulty }) => {
      const pairs = [
        { sys: 'automated greenhouse', sensor: 'Soil moisture probe', actuator: 'Water pump' },
        { sys: 'smart streetlamp', sensor: 'Light-dependent resistor (LDR)', actuator: 'LED lamp array' },
        { sys: 'autonomous rover', sensor: 'Ultrasonic distance sensor', actuator: 'DC wheel motors' },
        { sys: 'automatic sliding door', sensor: 'Infrared motion sensor', actuator: 'Linear drive motor' }
      ];
      const p = pick(pairs);
      const { options, correctIndex } = makeMcqOptions(
        `Sensor: ${p.sensor}; Actuator: ${p.actuator}`,
        [
          `Sensor: ${p.actuator}; Actuator: ${p.sensor}`,
          `Sensor: Battery pack; Actuator: Plastic chassis`,
          `Sensor: Flowchart; Actuator: Pseudocode`
        ]
      );
      return {
        fingerprint: `mec-hw-${p.sys}`,
        topic: 'mechatronics',
        years: [8, 9, 10],
        difficulty,
        type: 'mcq',
        outcome: 'CT5-THI-01',
        prompt: `In an **${p.sys}**, which component is the **sensor** (input) and which is the **actuator** (physical output)?`,
        options,
        correctIndex,
        hint: 'Sensors measure the environment; actuators produce physical movement or action.',
        explanation: `The ${p.sensor} detects environmental input and the ${p.actuator} performs the physical output action.`
      };
    }
  },

  // Add-Code: Sensor Branching / Safety Function / Servo Waypoint Loop
  {
    type: 'add-code',
    difficulties: ['simple', 'standard', 'advanced'],
    generate: ({ difficulty }) => {
      const setups = [
        { sensor: 'temp_c', thresh: randInt(24, 34), op: '>', act: 'fan_on()', alt: 'fan_off()' },
        { sensor: 'moisture', thresh: randInt(20, 40), op: '<', act: 'pump_on()', alt: 'pump_off()' },
        { sensor: 'light_lux', thresh: randInt(100, 280), op: '<', act: 'lights_on()', alt: 'lights_off()' },
        { sensor: 'distance_cm', thresh: randInt(10, 25), op: '<', act: 'turn_right()', alt: 'move_forward()' }
      ];
      const s = pick(setups);

      if (difficulty === 'simple') {
        return {
          fingerprint: `mec-if-${s.sensor}-${s.thresh}`,
          topic: 'mechatronics',
          years: [8, 9, 10],
          difficulty: 'simple',
          type: 'add-code',
          language: 'Python',
          outcome: 'CT5-OPL-01',
          prompt: `Add an \`if\` statement so that when \`${s.sensor} ${s.op} ${s.thresh}\`, the microcontroller calls \`${s.act}\`.`,
          starterCode: `${s.sensor} = read_sensor()\n# TODO: if ${s.sensor} ${s.op} ${s.thresh}, call ${s.act}\n`,
          solutionCode: `${s.sensor} = read_sensor()\nif ${s.sensor} ${s.op} ${s.thresh}:\n    ${s.act}`,
          requiredPatterns: [
            new RegExp(`if\\s+${s.sensor}\\s*${s.op}\\s*${s.thresh}\\s*:`),
            new RegExp(s.act.replace('(', '\\s*\\(\\s*').replace(')', '\\)'))
          ],
          hint: `Write \`if ${s.sensor} ${s.op} ${s.thresh}:\` and indented \`${s.act}\`.`,
          explanation: `Branching triggers an actuator only when a sensor crosses its threshold.`
        };
      }

      if (difficulty === 'standard') {
        return {
          fingerprint: `mec-else-${s.sensor}-${s.thresh}`,
          topic: 'mechatronics',
          years: [8, 9, 10],
          difficulty: 'standard',
          type: 'add-code',
          language: 'Python',
          outcome: 'CT5-OPL-01',
          prompt: `Add an \`else:\` branch so that when the condition is False, the system calls \`${s.alt}\`.`,
          starterCode: `def control(${s.sensor}):\n    if ${s.sensor} ${s.op} ${s.thresh}:\n        ${s.act}\n    # TODO: add else branch calling ${s.alt}\n`,
          solutionCode: `def control(${s.sensor}):\n    if ${s.sensor} ${s.op} ${s.thresh}:\n        ${s.act}\n    else:\n        ${s.alt}`,
          requiredPatterns: [
            /else\s*:/,
            new RegExp(s.alt.replace('(', '\\s*\\(\\s*').replace(')', '\\)'))
          ],
          hint: `Align \`else:\` with \`if\`, then indent \`${s.alt}\`.`,
          explanation: `An \`if / else\` block guarantees predictable actuator behaviour in both states.`
        };
      }

      const thresh2 = randInt(80, 130);
      return {
        fingerprint: `mec-safe-${s.sensor}-${s.thresh}-${thresh2}`,
        topic: 'mechatronics',
        years: [9, 10],
        difficulty: 'advanced',
        type: 'add-code',
        language: 'Python',
        outcome: 'CT5-OPL-01',
        prompt: `Write a modular safety function \`check_safety(${s.sensor}, pressure)\` returning \`"SHUTDOWN"\` if \`${s.sensor} ${s.op} ${s.thresh}\` OR \`pressure > ${thresh2}\`, otherwise \`"NORMAL"\`.`,
        starterCode: `def check_safety(${s.sensor}, pressure):\n    # TODO: return "SHUTDOWN" if ${s.sensor} ${s.op} ${s.thresh} or pressure > ${thresh2}, else "NORMAL"\n`,
        solutionCode: `def check_safety(${s.sensor}, pressure):\n    if ${s.sensor} ${s.op} ${s.thresh} or pressure > ${thresh2}:\n        return "SHUTDOWN"\n    return "NORMAL"`,
        requiredPatterns: [
          new RegExp(`if\\s+${s.sensor}\\s*${s.op}\\s*${s.thresh}\\s+or\\s+pressure\\s*>\\s*${thresh2}\\s*:`),
          /return\s+["']SHUTDOWN["']/,
          /return\s+["']NORMAL["']/
        ],
        hint: `Use \`if ${s.sensor} ${s.op} ${s.thresh} or pressure > ${thresh2}:\` and return \`"SHUTDOWN"\` or \`"NORMAL"\`.`,
        explanation: `Compound \`or\` conditions ensure an automated system shuts down safely if any critical limit is breached.`
      };
    }
  },

  // Remove-Code: Infinite Loop / Contradictory Rover Command
  {
    type: 'remove-code',
    difficulties: ['simple', 'standard', 'advanced'],
    generate: ({ difficulty }) => {
      if (difficulty === 'simple') {
        const limit = randInt(12, 30);
        return {
          fingerprint: `mec-rem-stop-${limit}`,
          topic: 'mechatronics',
          years: [8, 9, 10],
          difficulty: 'simple',
          type: 'remove-code',
          language: 'Python',
          outcome: 'CT5-OPL-01',
          prompt: `This autonomous rover must stop when an obstacle is closer than ${limit} cm. Remove the contradictory line that makes it keep driving forward.`,
          codeLines: [
            'dist = read_ultrasonic()',
            `if dist < ${limit}:`,
            '    stop_motors()',
            '    drive_forward(100)',
            '    flash_warning_led()'
          ],
          removeIndices: [3],
          hint: 'Look inside the `if` block for a command that overrides `stop_motors()`.',
          explanation: 'Calling `drive_forward(100)` after `stop_motors()` causes the rover to hit the obstacle.'
        };
      }

      const cycles = randInt(3, 9);
      const fn = pick(['calibrate_servo()', 'test_gripper()', 'align_wheels()', 'scan_lidar()']);
      const counter = pick(['cycles', 'steps', 'passes', 'checks']);
      return {
        fingerprint: `mec-rem-loop-${counter}-${cycles}-${fn}`,
        topic: 'mechatronics',
        years: [8, 9, 10],
        difficulty,
        type: 'remove-code',
        language: 'Python',
        outcome: 'CT5-OPL-01',
        prompt: `This calibration loop should call \`${fn}\` exactly ${cycles} times, but one line creates an infinite loop. Remove the buggy line.`,
        codeLines: [
          `${counter} = 0`,
          `while ${counter} < ${cycles}:`,
          `    ${fn}`,
          `    ${counter} += 1`,
          `    ${counter} = 0`,
          'print("Calibration complete")'
        ],
        removeIndices: [4],
        hint: `Look for the line resetting \`${counter}\` to 0 on every loop pass.`,
        explanation: `Resetting \`${counter} = 0\` inside the loop prevents \`${counter} < ${cycles}\` from ever becoming False.`
      };
    }
  }
];

// ============================================================================
// 5. CREATING GAMES & SIMULATIONS
// ============================================================================
const GAMES_GENERATORS = [
  // MCQ: Dynamic Error Type / Boolean Unlock / Event Loop / OOP
  {
    type: 'mcq',
    difficulties: ['simple', 'standard', 'advanced'],
    generate: ({ difficulty }) => {
      if (difficulty === 'advanced') {
        const item = pick(['has_key', 'has_card', 'has_crystal']);
        const minLvl = randInt(5, 20);
        const override = pick(['admin_mode', 'dev_mode', 'sandbox_mode']);
        const correct = `(${item} and level >= ${minLvl}) or ${override}`;
        const { options, correctIndex } = makeMcqOptions(correct, [
          `${item} or level < ${minLvl} and ${override}`,
          `not ${item} and level <= ${minLvl}`,
          `${item} and level < ${minLvl} and ${override}`
        ]);
        return {
          fingerprint: `gam-bool-${item}-${minLvl}-${override}`,
          topic: 'games',
          years: [8, 10],
          difficulty: 'advanced',
          type: 'mcq',
          outcome: 'CT5-OPL-01',
          prompt: `A secret door should unlock only if the player has \`${item}\` AND \`level >= ${minLvl}\`, OR if \`${override}\` is True. Which Boolean expression is correct?`,
          options,
          correctIndex,
          hint: `Group the \`and\` condition in parentheses, then combine with \`or ${override}\`.`,
          explanation: `\`(${item} and level >= ${minLvl}) or ${override}\` accurately encodes the compound logic.`
        };
      }

      if (difficulty === 'simple') {
        const varName = pick(['score', 'coins', 'health', 'level']);
        const val = randInt(10, 100);
        const { options, correctIndex } = makeMcqOptions('Syntax error', [
          'Run-time error',
          'Hardware error',
          'Network latency'
        ]);
        return {
          fingerprint: `gam-err-${varName}-${val}`,
          topic: 'games',
          years: [7, 8, 10],
          difficulty: 'simple',
          type: 'mcq',
          outcome: 'CT5-OPL-01',
          prompt: `A student writes \`if ${varName} = ${val}:\` in Python instead of \`if ${varName} == ${val}:\`, so the game refuses to start. What kind of error is this?`,
          options,
          correctIndex,
          hint: 'Breaking the grammar rules of a language before the program runs is a...',
          explanation: 'Using `=` instead of `==` in a Python `if` condition violates language grammar, causing a syntax error.'
        };
      }

      const cls = pick(['Enemy', 'Spaceship', 'Vehicle', 'NPC']);
      const inst = pick(['drone1', 'boss1', 'rover1', 'bot1']);
      const { options, correctIndex } = makeMcqOptions(`An object (instance) of the ${cls} class`, [
        'A syntax error',
        'A SQL database query',
        'A flowchart symbol'
      ]);
      return {
        fingerprint: `gam-oop-${cls}-${inst}`,
        topic: 'games',
        years: [7, 8, 10],
        difficulty: 'standard',
        type: 'mcq',
        outcome: 'CT5-OPL-01',
        prompt: `In Object-Oriented Programming (OOP) for a game, if \`${cls}\` is a **class**, what is \`${inst}\` created from it?`,
        options,
        correctIndex,
        hint: 'A class is the blueprint; each individual entity created from it is an...',
        explanation: `A class is the blueprint defining attributes and methods, while \`${inst}\` is an object (instance) with its own state.`
      };
    }
  },

  // Add-Code: Score Update / 2D Physics dt / OOP take_damage / Keydown Listener
  {
    type: 'add-code',
    difficulties: ['simple', 'standard', 'advanced'],
    generate: ({ difficulty }) => {
      if (difficulty === 'simple') {
        const stat = pick(['score', 'coins', 'xp', 'energy', 'shield']);
        const start = randInt(10, 60);
        const gain = pick([5, 10, 15, 20, 25]);
        return {
          fingerprint: `gam-stat-${stat}-${start}-${gain}`,
          topic: 'games',
          years: [7, 8, 10],
          difficulty: 'simple',
          type: 'add-code',
          language: 'Python',
          outcome: 'CT5-OPL-01',
          prompt: `The player picked up a bonus item! Add a line of code to increase \`${stat}\` by \`${gain}\`.`,
          starterCode: `${stat} = ${start}\n# TODO: add ${gain} to ${stat}\nprint("${stat}:", ${stat})`,
          solutionCode: `${stat} = ${start}\n${stat} += ${gain}\nprint("${stat}:", ${stat})`,
          requiredPatterns: [
            new RegExp(`${stat}\\s*(\\+=\\s*${gain}|=\\s*${stat}\\s*\\+\\s*${gain})`)
          ],
          hint: `Use \`${stat} += ${gain}\` (or \`${stat} = ${stat} + ${gain}\`).`,
          explanation: `Updating \`${stat}\` tracks live game state changes.`
        };
      }

      if (difficulty === 'standard') {
        const entity = pick(['player', 'ship', 'ball', 'rover', 'sprite']);
        const axis = pick(['x', 'y']);
        const vel = axis === 'x' ? 'vx' : 'vy';
        return {
          fingerprint: `gam-phys-${entity}-${axis}`,
          topic: 'games',
          years: [7, 8, 10],
          difficulty: 'standard',
          type: 'add-code',
          language: 'JavaScript',
          outcome: 'CT5-OPL-01',
          prompt: `Update the 2D physics function so \`${entity}.${axis}\` increases by \`${vel} * dt\` (fixed time-increment movement).`,
          starterCode: `function update(${entity}, ${vel}, dt) {\n  // TODO: add ${vel} * dt to ${entity}.${axis}\n  return ${entity}.${axis};\n}`,
          solutionCode: `function update(${entity}, ${vel}, dt) {\n  ${entity}.${axis} += ${vel} * dt;\n  return ${entity}.${axis};\n}`,
          requiredPatterns: [
            new RegExp(`${entity}\\.${axis}\\s*(\\+=\\s*${vel}\\s*\\*\\s*dt|=\\s*${entity}\\.${axis}\\s*\\+\\s*${vel}\\s*\\*\\s*dt)`)
          ],
          hint: `Add \`${entity}.${axis} += ${vel} * dt;\`.`,
          explanation: `Multiplying velocity (\`${vel}\`) by \`dt\` keeps 2D simulation physics smooth and consistent.`
        };
      }

      const cls = pick(['Hero', 'Player', 'Pilot', 'Mech']);
      return {
        fingerprint: `gam-oop-dmg-${cls}`,
        topic: 'games',
        years: [8, 10],
        difficulty: 'advanced',
        type: 'add-code',
        language: 'Python',
        outcome: 'CT5-OPL-01',
        prompt: `Extend the \`${cls}\` class by adding \`take_damage(self, amount)\` to subtract \`amount\` from \`self.hp\` and clamp \`self.hp\` to \`0\` if it falls below \`0\`.`,
        starterCode: `class ${cls}:\n    def __init__(self, hp):\n        self.hp = hp\n\n    # TODO: define take_damage(self, amount)\n`,
        solutionCode: `class ${cls}:\n    def __init__(self, hp):\n        self.hp = hp\n\n    def take_damage(self, amount):\n        self.hp -= amount\n        if self.hp < 0:\n            self.hp = 0`,
        requiredPatterns: [
          /def\s+take_damage\s*\(\s*self\s*,\s*amount\s*\)\s*:/,
          /self\.hp\s*(-=\s*amount|=\s*self\.hp\s*-\s*amount|=\s*max\s*\(\s*0\s*,\s*self\.hp\s*-\s*amount\s*\))/,
          /(if\s+self\.hp\s*<\s*0|max\s*\(\s*0)/
        ],
        hint: 'Subtract `amount` from `self.hp`, then clamp with `if self.hp < 0: self.hp = 0`.',
        explanation: 'Encapsulating health clamping inside a class method prevents invalid negative HP values.'
      };
    }
  },

  // Remove-Code: Accidental Lives Reset / Out-of-Bounds Array / Cellular Sim Bug
  {
    type: 'remove-code',
    difficulties: ['simple', 'standard', 'advanced'],
    generate: ({ difficulty }) => {
      if (difficulty === 'simple') {
        const startLives = randInt(3, 5);
        return {
          fingerprint: `gam-rem-lives-${startLives}`,
          topic: 'games',
          years: [7, 8, 10],
          difficulty: 'simple',
          type: 'remove-code',
          language: 'Python',
          outcome: 'CT5-OPL-01',
          prompt: `The player starts with ${startLives} lives, but one line causes an instant Game Over! Remove the logical bug.`,
          codeLines: [
            `lives = ${startLives}`,
            'lives = 0',
            'if lives <= 0:',
            '    state = "GAME_OVER"',
            'else:',
            '    state = "PLAYING"'
          ],
          removeIndices: [1],
          hint: 'Look directly below the initial `lives` assignment.',
          explanation: 'Setting `lives = 0` immediately overwrites the starting lives and triggers Game Over.'
        };
      }

      const sets = [
        ['laser', 'shield', 'thruster'],
        ['map', 'compass', 'torch'],
        ['potion', 'elixir', 'gem'],
        ['wood', 'stone', 'iron']
      ];
      const items = pick(sets);
      const badIdx = randInt(4, 9);
      return {
        fingerprint: `gam-rem-idx-${items[0]}-${badIdx}`,
        topic: 'games',
        years: [7, 8, 10],
        difficulty,
        type: 'remove-code',
        language: 'Python',
        outcome: 'CT5-OPL-01',
        prompt: `This 3-item game inventory throws a run-time \`IndexError\`. Remove the line accessing an out-of-bounds index.`,
        codeLines: [
          `inventory = ["${items[0]}", "${items[1]}", "${items[2]}"]`,
          'first = inventory[0]',
          'last = inventory[2]',
          `broken = inventory[${badIdx}]`,
          'print(first, last)'
        ],
        removeIndices: [3],
        hint: 'A 3-element list only has valid indices 0, 1, and 2.',
        explanation: `Index \`${badIdx}\` is out of bounds for a 3-element array, causing an \`IndexError\`.`
      };
    }
  }
];

// ============================================================================
// 6. DEVELOPING APPS & WEB SOFTWARE
// ============================================================================
const APPS_GENERATORS = [
  // MCQ: Dynamic Boundary Value Testing / HTML-CSS Separation / Agile
  {
    type: 'mcq',
    difficulties: ['simple', 'standard', 'advanced'],
    generate: ({ difficulty }) => {
      if (difficulty === 'advanced') {
        const minV = pick([10, 12, 13, 15, 18]);
        const maxV = minV + pick([5, 6, 8, 10]);
        const mid = Math.floor((minV + maxV) / 2);
        const correct = `${minV - 1}, ${minV}, ${mid}, ${maxV}, ${maxV + 1}`;
        const { options, correctIndex } = makeMcqOptions(correct, [
          `Only ${mid}`,
          `${minV + 1}, ${mid}`,
          `0, 100, 200`
        ]);
        return {
          fingerprint: `app-bvt-${minV}-${maxV}`,
          topic: 'apps',
          years: [9, 10],
          difficulty: 'advanced',
          type: 'mcq',
          outcome: 'CT5-DPM-01',
          prompt: `An app form accepts whole numbers from \`${minV}\` to \`${maxV}\` (inclusive). Which test suite best demonstrates **boundary value testing**?`,
          options,
          correctIndex,
          hint: 'Check just below min, min, a normal value, max, and just above max.',
          explanation: `Testing \`${minV - 1}\`, \`${minV}\`, \`${mid}\`, \`${maxV}\`, and \`${maxV + 1}\` verifies every edge of the rule.`
        };
      }

      const pool = [
        {
          key: 'html-css',
          diff: 'simple',
          q: 'Why do web developers separate **HTML** and **CSS** into distinct concerns?',
          correct: 'HTML defines content and structure, while CSS controls visual presentation and layout',
          wrong: [
            'HTML runs on robots and CSS runs SQL databases',
            'CSS writes the text content while HTML deletes styles',
            'Browsers refuse to render HTML unless CSS is empty'
          ],
          hint: 'Structure/content vs visual appearance.',
          exp: 'Separating content (HTML) from presentation (CSS) improves maintainability, accessibility, and styling reuse.'
        },
        {
          key: 'modular',
          diff: 'standard',
          q: 'What is the main benefit of organising an app into smaller **functions** and **code modules**?',
          correct: 'Improved readability, code reuse, easier debugging/testing, and smoother team collaboration',
          wrong: [
            'It prevents anyone else from reading the program',
            'It slows down CPU execution deliberately',
            'Web browsers only allow 5 lines per file'
          ],
          hint: 'Think of modular design where each function performs one clear job.',
          exp: 'Modular programs are far easier to test, reuse, maintain, and split across a team.'
        }
      ];
      const item = pool.find((p) => p.diff === difficulty) || pick(pool);
      const { options, correctIndex } = makeMcqOptions(item.correct, item.wrong);
      return {
        fingerprint: `app-mcq-${item.key}-${difficulty}`,
        topic: 'apps',
        years: [7, 9, 10],
        difficulty,
        type: 'mcq',
        outcome: 'CT5-OPL-01',
        prompt: item.q,
        options,
        correctIndex,
        hint: item.hint,
        explanation: item.exp
      };
    }
  },

  // Add-Code: HTML Heading / CSS Grid / JS Password Length / OOP Class
  {
    type: 'add-code',
    difficulties: ['simple', 'standard', 'advanced'],
    generate: ({ difficulty }) => {
      if (difficulty === 'simple') {
        const title = pick(['Study Planner', 'Homework Tracker', 'Eco Club Hub', 'Robotics Log', 'Music Queue']);
        return {
          fingerprint: `app-h1-${title}`,
          topic: 'apps',
          years: [7, 9, 10],
          difficulty: 'simple',
          type: 'add-code',
          language: 'HTML',
          outcome: 'CT5-DES-01',
          prompt: `Add an \`<h1>\` heading containing \`${title}\` inside the \`<header>\` tag.`,
          starterCode: `<header>\n  <!-- TODO: add h1 heading "${title}" -->\n</header>`,
          solutionCode: `<header>\n  <h1>${title}</h1>\n</header>`,
          requiredPatterns: [
            new RegExp(`<h1>\\s*${title}\\s*</h1>`, 'i')
          ],
          hint: `Place \`<h1>${title}</h1>\` between \`<header>\` and \`</header>\`.`,
          explanation: `\`<h1>\` defines the primary page heading for both visual hierarchy and assistive technologies.`
        };
      }

      if (difficulty === 'standard') {
        if (Math.random() < 0.5) {
          const gap = pick([12, 16, 20, 24]);
          const cls = pick(['.card-grid', '.app-grid', '.tile-grid']);
          return {
            fingerprint: `app-grid-${cls}-${gap}`,
            topic: 'apps',
            years: [7, 9, 10],
            difficulty: 'standard',
            type: 'add-code',
            language: 'CSS',
            outcome: 'CT5-DES-01',
            prompt: `Enable a responsive CSS Grid inside \`${cls}\` by adding \`display: grid;\` and \`gap: ${gap}px;\`.`,
            starterCode: `${cls} {\n  /* TODO: add display: grid; and gap: ${gap}px; */\n  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));\n}`,
            solutionCode: `${cls} {\n  display: grid;\n  gap: ${gap}px;\n  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));\n}`,
            requiredPatterns: [
              /display\s*:\s*grid\s*;/i,
              new RegExp(`gap\\s*:\\s*${gap}px\\s*;`, 'i')
            ],
            hint: `Add \`display: grid;\` and \`gap: ${gap}px;\` inside \`${cls}\`.`,
            explanation: `CSS Grid with \`gap\` creates clean, responsive multi-column app layouts.`
          };
        }

        const minLen = pick([8, 10, 12]);
        const param = pick(['password', 'passcode', 'secret']);
        return {
          fingerprint: `app-pw-${param}-${minLen}`,
          topic: 'apps',
          years: [9, 10],
          difficulty: 'standard',
          type: 'add-code',
          language: 'JavaScript',
          outcome: 'CT5-SAF-01',
          prompt: `Complete the function so it returns \`true\` if \`${param}.length >= ${minLen}\`, otherwise \`false\`.`,
          starterCode: `function isValid(${param}) {\n  // TODO: return true if ${param}.length >= ${minLen}\n}`,
          solutionCode: `function isValid(${param}) {\n  return ${param}.length >= ${minLen};\n}`,
          requiredPatterns: [
            new RegExp(`${param}\\.length\\s*>=\\s*${minLen}`),
            /return\b/
          ],
          hint: `Write \`return ${param}.length >= ${minLen};\`.`,
          explanation: `Enforcing a minimum length of ${minLen} characters is a core authentication security rule.`
        };
      }

      const cls = pick(['Task', 'Note', 'Ticket', 'Goal']);
      const method = pick(['complete', 'finish', 'archive']);
      const prop = method === 'archive' ? 'archived' : 'done';
      return {
        fingerprint: `app-cls-${cls}-${method}`,
        topic: 'apps',
        years: [9, 10],
        difficulty: 'advanced',
        type: 'add-code',
        language: 'JavaScript',
        outcome: 'CT5-OPL-01',
        prompt: `Add a \`${method}()\` method to the \`${cls}\` class that sets \`this.${prop} = true;\`.`,
        starterCode: `class ${cls} {\n  constructor(title) {\n    this.title = title;\n    this.${prop} = false;\n  }\n  // TODO: add ${method}() method\n}`,
        solutionCode: `class ${cls} {\n  constructor(title) {\n    this.title = title;\n    this.${prop} = false;\n  }\n  ${method}() {\n    this.${prop} = true;\n  }\n}`,
        requiredPatterns: [
          new RegExp(`${method}\\s*\\(\\s*\\)\\s*\\{`),
          new RegExp(`this\\.${prop}\\s*=\\s*true`)
        ],
        hint: `Write \`${method}() { this.${prop} = true; }\` inside the class.`,
        explanation: `Class methods let OOP app objects cleanly encapsulate and update their internal state.`
      };
    }
  },

  // Remove-Code: Stray HTML Tag / Password Console Leak / XSS innerHTML
  {
    type: 'remove-code',
    difficulties: ['simple', 'standard', 'advanced'],
    generate: ({ difficulty }) => {
      if (difficulty === 'simple') {
        const stray = pick(['</table>', '</div>', '</form>', '</ul>']);
        const heading = pick(['Dashboard', 'Daily Goals', 'Project Hub', 'Study Notes']);
        return {
          fingerprint: `app-rem-html-${stray}-${heading}`,
          topic: 'apps',
          years: [7, 9, 10],
          difficulty: 'simple',
          type: 'remove-code',
          language: 'HTML',
          outcome: 'CT5-OPL-01',
          prompt: `This HTML snippet has a stray closing \`${stray}\` tag that was never opened. Remove the invalid line.`,
          codeLines: [
            '<main>',
            `  <h2>${heading}</h2>`,
            '  <p>Stay on top of your coding tasks.</p>',
            `  ${stray}`,
            '</main>'
          ],
          removeIndices: [3],
          hint: 'Find the closing tag that has no matching opening tag.',
          explanation: `Removing unmatched closing tags like \`${stray}\` keeps HTML structure valid.`
        };
      }

      if (difficulty === 'standard') {
        const fn = pick(['handleLogin', 'signInUser', 'verifyAccount']);
        return {
          fingerprint: `app-rem-pwlog-${fn}`,
          topic: 'apps',
          years: [7, 9, 10],
          difficulty: 'standard',
          type: 'remove-code',
          language: 'JavaScript',
          outcome: 'CT5-SAF-01',
          prompt: `A developer left a debug line inside \`${fn}\` that logs the user's plain-text password to the console! Remove the security leak.`,
          codeLines: [
            `function ${fn}(username, password) {`,
            '  console.log("Login attempt:", username);',
            '  console.log("DEBUG raw password:", password);',
            '  const hash = hashPassword(password);',
            '  return authenticate(username, hash);',
            '}'
          ],
          removeIndices: [2],
          hint: 'Never log plain-text passwords to the console.',
          explanation: 'Logging raw passwords exposes credentials and breaks cybersecurity best practices.'
        };
      }

      const container = pick(['chat-box', 'notes-feed', 'review-list', 'bio-panel', 'comment-stream']);
      const varName = pick(['userText', 'bioInput', 'commentText', 'postBody']);
      return {
        fingerprint: `app-rem-xss-${container}-${varName}`,
        topic: 'apps',
        years: [9, 10],
        difficulty: 'advanced',
        type: 'remove-code',
        language: 'JavaScript',
        outcome: 'CT5-SAF-01',
        prompt: `This renderer safely uses \`textContent\`, but an extra \`innerHTML\` line creates a Cross-Site Scripting (XSS) vulnerability. Remove the unsafe line.`,
        codeLines: [
          `function renderItem(${varName}) {`,
          '  const p = document.createElement("p");',
          `  p.innerHTML = ${varName};`,
          `  p.textContent = ${varName};`,
          `  document.getElementById("${container}").appendChild(p);`,
          '}'
        ],
        removeIndices: [2],
        hint: 'Which DOM property interprets untrusted HTML/script tags?',
        explanation: 'Removing `innerHTML` and keeping `textContent` prevents XSS script injection.'
      };
    }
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
 * Dynamically generates a fresh, syllabus-aligned question that is NOT in `seenFingerprints`.
 * Optionally prefers a target `preferredType` ('mcq' | 'add-code' | 'remove-code') for balanced variety.
 */
export function generateUniqueQuestion({
  topic,
  difficulty = 'standard',
  year = 7,
  preferredType = null,
  seenFingerprints = new Set()
}) {
  const allForTopic = TOPIC_GENERATORS[topic];
  if (!allForTopic || !allForTopic.length) return null;

  const matchingDiff = allForTopic.filter((g) => g.difficulties.includes(difficulty));
  const candidates = matchingDiff.length ? matchingDiff : allForTopic;

  const typePreferred = preferredType
    ? candidates.filter((g) => g.type === preferredType)
    : candidates;
  const primaryPool = typePreferred.length ? typePreferred : candidates;

  // Try preferred type + difficulty first for fresh unseen fingerprint
  for (let attempt = 0; attempt < 35; attempt++) {
    const gen = pick(primaryPool);
    const q = gen.generate({ difficulty, year });
    if (q && !seenFingerprints.has(q.fingerprint)) {
      return {
        ...q,
        id: `proc-${q.fingerprint}-${Date.now().toString(36).slice(-4)}`,
        aiGenerated: true
      };
    }
  }

  // Try any generator for this topic
  for (let attempt = 0; attempt < 35; attempt++) {
    const gen = pick(allForTopic);
    const q = gen.generate({ difficulty, year });
    if (q && !seenFingerprints.has(q.fingerprint)) {
      return {
        ...q,
        id: `proc-${q.fingerprint}-${Date.now().toString(36).slice(-4)}`,
        aiGenerated: true
      };
    }
  }

  // Final fallback with unique instance ID
  const gen = pick(primaryPool);
  const q = gen.generate({ difficulty, year });
  if (!q) return null;
  return {
    ...q,
    id: `proc-${q.fingerprint}-${Date.now().toString(36)}`,
    aiGenerated: true
  };
}
