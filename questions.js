export const TOPICS = [
  {
    id: 'networks',
    name: 'Modelling Networks & Social Connections',
    shortName: 'Networks & Connections',
    strand: 'Enterprise Information Systems',
    years: [8, 9, 10],
    outcomes: ['CT5-SAF-01', 'CT5-DAT-01', 'CT5-DAT-02', 'CT5-EVL-01', 'CT4-ADJ-01'],
    icon: 'network'
  },
  {
    id: 'ux',
    name: 'Designing for User Experience',
    shortName: 'User Experience (UX)',
    strand: 'Enterprise Information Systems',
    years: [7, 9, 10],
    outcomes: ['CT5-DES-01', 'CT5-COM-01', 'CT5-THI-01', 'CT5-SAF-01', 'CT4-ADJ-01'],
    icon: 'ux'
  },
  {
    id: 'data',
    name: 'Analysing Data',
    shortName: 'Analysing Data',
    strand: 'Enterprise Information Systems',
    years: [8, 9, 10],
    outcomes: ['CT5-DAT-01', 'CT5-DAT-02', 'CT5-THI-01', 'CT5-DPM-01', 'CT4-ADJ-01'],
    icon: 'data'
  },
  {
    id: 'mechatronics',
    name: 'Building Mechatronic & Automated Systems',
    shortName: 'Mechatronics & Automation',
    strand: 'Software Development',
    years: [8, 9, 10],
    outcomes: ['CT5-OPL-01', 'CT5-THI-01', 'CT5-DPM-01', 'CT5-EVL-01', 'CT4-ADJ-01'],
    icon: 'mechatronics'
  },
  {
    id: 'games',
    name: 'Creating Games & Simulations',
    shortName: 'Games & Simulations',
    strand: 'Software Development',
    years: [7, 8, 10],
    outcomes: ['CT5-OPL-01', 'CT5-DES-01', 'CT5-THI-01', 'CT5-SAF-01', 'CT4-ADJ-01'],
    icon: 'games'
  },
  {
    id: 'apps',
    name: 'Developing Apps & Web Software',
    shortName: 'Apps & Web Software',
    strand: 'Software Development',
    years: [7, 9, 10],
    outcomes: ['CT5-OPL-01', 'CT5-DES-01', 'CT5-DAT-01', 'CT5-SAF-01', 'CT4-ADJ-01'],
    icon: 'apps'
  }
];

export function getTopicsForYear(year) {
  const yr = Number(year);
  if (!yr) return TOPICS;
  return TOPICS.filter((t) => t.years.includes(yr));
}

export const QUESTIONS = [
  // =========================================================================
  // 1. MODELLING NETWORKS & SOCIAL CONNECTIONS (12 questions)
  // =========================================================================
  {
    id: 'net-s-1',
    topic: 'networks',
    years: [7, 8],
    difficulty: 'simple',
    type: 'mcq',
    outcome: 'CT4-ADJ-01 / CT5-DAT-01',
    prompt: 'In Graph Theory for modelling a computer or social network, what does the "degree" of a node represent?',
    options: [
      'The physical temperature of the router or device',
      'The number of direct connections (edges) linked to that node',
      'The total number of files stored on the network',
      'The download speed measured in megabits per second'
    ],
    correctIndex: 1,
    hint: 'Think of a friendship graph: if Mia is directly connected to 4 friends, her degree is 4.',
    explanation: 'A node\'s degree is the count of edges (direct connections) attached to it. In social or computer networks, high-degree nodes often act as hubs.'
  },
  {
    id: 'net-s-2',
    topic: 'networks',
    years: [7, 8],
    difficulty: 'simple',
    type: 'mcq',
    outcome: 'CT4-ADJ-01 / CT5-SAF-01',
    prompt: 'Which piece of network hardware connects a local home or school network to the wider Internet and directs data packets between networks?',
    options: [
      'Router',
      'Monitor',
      'Keyboard',
      'Power supply'
    ],
    correctIndex: 0,
    hint: 'Its name comes from finding the right "route" for data packets.',
    explanation: 'A router forwards data packets between different networks (such as your local LAN and your ISP on the Internet).'
  },
  {
    id: 'net-s-3',
    topic: 'networks',
    years: [7, 8, 9],
    difficulty: 'simple',
    type: 'add-code',
    outcome: 'CT5-DAT-02',
    language: 'SQL',
    prompt: 'Complete the SQL query to select all columns from the `devices` table so we can inspect every node on the school network.',
    starterCode: `-- Retrieve all columns from the devices table\nSELECT *\n-- TODO: add the FROM clause for devices`,
    solutionCode: `SELECT *\nFROM devices;`,
    requiredPatterns: [
      /SELECT\s+\*/i,
      /FROM\s+devices\b/i
    ],
    hint: 'Use the SQL keyword `FROM` followed by the table name `devices`.',
    explanation: 'In SQL, `SELECT * FROM devices;` retrieves every column and row from the `devices` table.'
  },
  {
    id: 'net-s-4',
    topic: 'networks',
    years: [7, 8],
    difficulty: 'simple',
    type: 'remove-code',
    outcome: 'CT5-SAF-01',
    language: 'Python',
    prompt: 'This IoT weather station script sends public temperature readings to a school dashboard. Remove the line that accidentally transmits sensitive Personally Identifying Information (PII).',
    codeLines: [
      'sensor_id = "YARD-01"',
      'temperature_c = 24.5',
      'student_home_address = "42 Wallaby Way, Sydney"',
      'payload = {"sensor": sensor_id, "temp": temperature_c}',
      'send_to_dashboard(payload)'
    ],
    removeIndices: [2],
    hint: 'Look for personal data about a student that is unnecessary and poses a privacy risk.',
    explanation: 'Storing or transmitting a student\'s home address is unnecessary PII. The syllabus emphasises minimising PII collection to protect user privacy.'
  },
  {
    id: 'net-m-1',
    topic: 'networks',
    years: [8, 9],
    difficulty: 'standard',
    type: 'mcq',
    outcome: 'CT5-DAT-01',
    prompt: 'Why is data compression often used before transmitting large media files across a network?',
    options: [
      'It increases the file size to make packets harder to lose',
      'It reduces the number of bits transmitted, saving bandwidth and speeding up transfer',
      'It automatically encrypts passwords using a firewall',
      'It converts wireless signals into Ethernet cables'
    ],
    correctIndex: 1,
    hint: 'Think about what happens to bandwidth usage when files are smaller.',
    explanation: 'Compression reduces file size (fewer bits), which lowers bandwidth consumption and reduces transmission time over a network.'
  },
  {
    id: 'net-m-2',
    topic: 'networks',
    years: [8, 9, 10],
    difficulty: 'standard',
    type: 'add-code',
    outcome: 'CT5-DAT-02',
    language: 'SQL',
    prompt: 'Add a `WHERE` clause to filter the `network_nodes` table so it only returns nodes where `status` is `\'offline\'`.',
    starterCode: `SELECT node_name, ip_address\nFROM network_nodes\n-- TODO: filter where status equals 'offline'`,
    solutionCode: `SELECT node_name, ip_address\nFROM network_nodes\nWHERE status = 'offline';`,
    requiredPatterns: [
      /SELECT\s+node_name\s*,\s*ip_address/i,
      /FROM\s+network_nodes/i,
      /WHERE\s+status\s*=\s*['"]offline['"]/i
    ],
    hint: 'Use `WHERE status = \'offline\'` on the last line.',
    explanation: 'The `WHERE` clause filters rows based on a condition. Putting `\'offline\'` in quotes matches the text value in the `status` column.'
  },
  {
    id: 'net-m-3',
    topic: 'networks',
    years: [9, 10],
    difficulty: 'standard',
    type: 'remove-code',
    outcome: 'CT5-SAF-01',
    language: 'Python',
    prompt: 'This network connection script has a major cybersecurity vulnerability: it disables SSL/TLS certificate verification. Remove the insecure line.',
    codeLines: [
      'import requests',
      'url = "https://api.school-iot.edu.au/readings"',
      'verify_ssl = False  # bypass certificate check',
      'headers = {"Authorization": "Bearer " + token}',
      'response = requests.get(url, headers=headers, verify=True)'
    ],
    removeIndices: [2],
    hint: 'Look for a variable setting SSL verification to False.',
    explanation: 'Disabling SSL/TLS certificate verification exposes network traffic to Man-in-the-Middle (MitM) attacks.'
  },
  {
    id: 'net-m-4',
    topic: 'networks',
    years: [8, 9],
    difficulty: 'standard',
    type: 'mcq',
    outcome: 'CT5-DAT-01',
    prompt: 'In a sociogram (social network graph), A connects to B, B connects to C and D, and C connects to D. What is the shortest path length from A to D?',
    options: [
      '1 edge',
      '2 edges (A → B → D)',
      '3 edges (A → B → C → D)',
      '4 edges'
    ],
    correctIndex: 1,
    hint: 'Count the minimum number of edges needed to travel from A to D.',
    explanation: 'Going directly from A to B to D takes only 2 edges, whereas A → B → C → D takes 3 edges.'
  },
  {
    id: 'net-a-1',
    topic: 'networks',
    years: [9, 10],
    difficulty: 'advanced',
    type: 'add-code',
    outcome: 'CT5-DAT-02',
    language: 'SQL',
    prompt: 'Complete the SQL query to return the top 5 highest-bandwidth nodes: sort by `bandwidth_mbps` in descending order (`ORDER BY ... DESC`) and limit the output to 5 rows (`LIMIT 5`).',
    starterCode: `SELECT node_id, bandwidth_mbps\nFROM network_metrics\nWHERE active = 1\n-- TODO: sort descending by bandwidth_mbps and limit to 5`,
    solutionCode: `SELECT node_id, bandwidth_mbps\nFROM network_metrics\nWHERE active = 1\nORDER BY bandwidth_mbps DESC\nLIMIT 5;`,
    requiredPatterns: [
      /ORDER\s+BY\s+bandwidth_mbps\s+DESC/i,
      /LIMIT\s+5\b/i
    ],
    hint: 'Add `ORDER BY bandwidth_mbps DESC` followed by `LIMIT 5`.',
    explanation: 'SQL supports filtering, sorting, and limiting queries with `SELECT`, `WHERE`, `ORDER BY`, and `LIMIT`. `DESC` places the highest values first.'
  },
  {
    id: 'net-a-2',
    topic: 'networks',
    years: [9, 10],
    difficulty: 'advanced',
    type: 'remove-code',
    outcome: 'CT5-DAT-02',
    language: 'Python',
    prompt: 'This Python function calculates the degree of a node in an adjacency-list graph. One line mistakenly doubles the degree count. Remove the buggy line.',
    codeLines: [
      'def node_degree(graph, node):',
      '    if node not in graph:',
      '        return 0',
      '    neighbours = graph[node]',
      '    neighbours = neighbours + neighbours',
      '    return len(neighbours)'
    ],
    removeIndices: [4],
    hint: 'Look at how `neighbours` is modified right before returning its length.',
    explanation: 'Concatenating `neighbours + neighbours` duplicates every connection, returning twice the true node degree.'
  },
  {
    id: 'net-a-3',
    topic: 'networks',
    years: [10],
    difficulty: 'advanced',
    type: 'mcq',
    outcome: 'CT5-SAF-01',
    prompt: 'Which combination best represents a non-functional requirement and a matching security mitigation for an enterprise IoT network?',
    options: [
      'Requirement: 99.9% uptime under peak load; Mitigation: Rate limiting and DDoS protection',
      'Requirement: Users can click "Login"; Mitigation: Using a brighter blue button colour',
      'Requirement: Store names in a table; Mitigation: Using lossy JPEG compression on text',
      'Requirement: Print a weekly graph; Mitigation: Removing all passwords for faster access'
    ],
    correctIndex: 0,
    hint: 'Non-functional requirements describe qualities like reliability, performance, and security rather than specific features.',
    explanation: 'Uptime/reliability is a non-functional requirement, and rate limiting/DDoS protection directly mitigates availability attacks.'
  },
  {
    id: 'net-a-4',
    topic: 'networks',
    years: [9, 10],
    difficulty: 'advanced',
    type: 'add-code',
    outcome: 'CT5-DAT-01',
    language: 'Python',
    prompt: 'Add code inside the loop to count how many devices in `network` have a degree (number of connections) of 3 or more, incrementing `hubs` by 1.',
    starterCode: `network = {\n    "Router": ["PC1", "PC2", "Printer"],\n    "PC1": ["Router"],\n    "Switch": ["PC3", "PC4", "Router", "Server"]\n}\nhubs = 0\nfor device, links in network.items():\n    # TODO: if len(links) is >= 3, increment hubs\nprint(hubs)`,
    solutionCode: `network = {\n    "Router": ["PC1", "PC2", "Printer"],\n    "PC1": ["Router"],\n    "Switch": ["PC3", "PC4", "Router", "Server"]\n}\nhubs = 0\nfor device, links in network.items():\n    if len(links) >= 3:\n        hubs += 1\nprint(hubs)`,
    requiredPatterns: [
      /if\s+len\(\s*links\s*\)\s*>=\s*3\s*:/,
      /hubs\s*(\+=\s*1|=\s*hubs\s*\+\s*1)/
    ],
    hint: 'Check `if len(links) >= 3:` and then run `hubs += 1`.',
    explanation: 'Checking `len(links) >= 3` identifies high-degree hub nodes in an adjacency list representation of a network.'
  },

  // =========================================================================
  // 2. DESIGNING FOR USER EXPERIENCE (12 questions)
  // =========================================================================
  {
    id: 'ux-s-1',
    topic: 'ux',
    years: [7, 8],
    difficulty: 'simple',
    type: 'mcq',
    outcome: 'CT4-ADJ-01 / CT5-DES-01',
    prompt: 'What is the main difference between UI (User Interface) and UX (User Experience)?',
    options: [
      'UI is only for mobile phones, while UX is only for desktop computers',
      'UI refers to the visual controls and layout a user interacts with; UX is the overall feeling, ease, and satisfaction of using the product',
      'UI is written in Python, while UX is written in SQL',
      'There is no difference; they are identical terms for hardware'
    ],
    correctIndex: 1,
    hint: 'Think of a car: the steering wheel and dashboard are the UI; how smooth and enjoyable the drive feels is the UX.',
    explanation: 'UI covers the visual and interactive elements (buttons, menus, typography), whereas UX encompasses the entire user journey, accessibility, and satisfaction.'
  },
  {
    id: 'ux-s-2',
    topic: 'ux',
    years: [7, 8],
    difficulty: 'simple',
    type: 'add-code',
    outcome: 'CT4-ADJ-01 / CT5-DES-01',
    language: 'HTML',
    prompt: 'Improve accessibility for screen-reader users by adding a descriptive `alt` attribute to the `<img>` tag below.',
    starterCode: `<img src="campus-map.png" >`,
    solutionCode: `<img src="campus-map.png" alt="Map of the school campus">`,
    requiredPatterns: [
      /<img\b[^>]*src=["']campus-map\.png["']/i,
      /\balt\s*=\s*["'][^"']{3,}["']/i
    ],
    hint: 'Add `alt="School campus map"` inside the `<img ...>` tag.',
    explanation: 'Alternative text (`alt`) ensures users with visual impairments using screen readers understand what an image conveys.'
  },
  {
    id: 'ux-s-3',
    topic: 'ux',
    years: [7, 8],
    difficulty: 'simple',
    type: 'remove-code',
    outcome: 'CT5-DES-01',
    language: 'CSS',
    prompt: 'A student styled a button, but one CSS rule makes the text almost invisible (poor colour contrast) and harms accessibility. Remove the line causing poor contrast.',
    codeLines: [
      '.primary-btn {',
      '  background-color: #ffffff;',
      '  color: #f4f4f4;',
      '  color: #0b2545;',
      '  padding: 12px 20px;',
      '  font-size: 16px;',
      '}'
    ],
    removeIndices: [2],
    hint: 'Light grey (`#f4f4f4`) on pure white (`#ffffff`) is nearly unreadable.',
    explanation: 'Strong colour contrast between foreground text and background is essential for accessible UI design.'
  },
  {
    id: 'ux-s-4',
    topic: 'ux',
    years: [7, 8],
    difficulty: 'simple',
    type: 'mcq',
    outcome: 'CT5-DAT-01',
    prompt: 'Which type of image compression permanently discards some visual detail to achieve much smaller file sizes (commonly used in JPEG photos)?',
    options: [
      'Lossy compression',
      'Lossless compression',
      'Encryption',
      'Validation'
    ],
    correctIndex: 0,
    hint: 'The name hints that some original data is "lost".',
    explanation: 'Lossy compression (e.g., JPEG, MP3) removes less-noticeable data permanently for smaller files, while lossless (e.g., PNG, ZIP) preserves exact original data.'
  },
  {
    id: 'ux-m-1',
    topic: 'ux',
    years: [8, 9],
    difficulty: 'standard',
    type: 'mcq',
    outcome: 'CT5-SAF-01',
    prompt: 'Why should designers and users carefully review an End User License Agreement (EULA) or Terms of Use policy?',
    options: [
      'It increases the frame rate of VR headsets',
      'It defines legal rights, data ownership, and how personal data may be collected or shared',
      'It automatically fixes broken HTML links on a website',
      'It converts spreadsheets into relational databases'
    ],
    correctIndex: 1,
    hint: 'Think about legal responsibilities and data protection.',
    explanation: 'EULAs and Terms of Use specify legal permissions, ownership, and data protection practices that directly impact user privacy and trust.'
  },
  {
    id: 'ux-m-2',
    topic: 'ux',
    years: [8, 9, 10],
    difficulty: 'standard',
    type: 'add-code',
    outcome: 'CT5-DES-01',
    language: 'HTML',
    prompt: 'Good Information Architecture uses semantic HTML. Wrap the navigation links inside a `<nav>` element with an `aria-label="Main Navigation"`.',
    starterCode: `<!-- TODO: wrap the links in a <nav aria-label="Main Navigation"> element -->\n  <a href="#home">Home</a>\n  <a href="#courses">Courses</a>\n  <a href="#help">Help</a>`,
    solutionCode: `<nav aria-label="Main Navigation">\n  <a href="#home">Home</a>\n  <a href="#courses">Courses</a>\n  <a href="#help">Help</a>\n</nav>`,
    requiredPatterns: [
      /<nav\b[^>]*aria-label=["']Main Navigation["'][^>]*>/i,
      /<\/nav>/i
    ],
    hint: 'Put `<nav aria-label="Main Navigation">` above the links and `</nav>` at the bottom.',
    explanation: 'Semantic landmarks like `<nav>` with `aria-label` help users and assistive technologies navigate information architecture efficiently.'
  },
  {
    id: 'ux-m-3',
    topic: 'ux',
    years: [8, 9, 10],
    difficulty: 'standard',
    type: 'remove-code',
    outcome: 'CT5-DES-01',
    language: 'CSS',
    prompt: 'Removing the keyboard focus outline makes a site unusable for keyboard-only users. Remove the accessibility-breaking line from this stylesheet.',
    codeLines: [
      'button:focus {',
      '  outline: none;',
      '  box-shadow: 0 0 0 3px #00e5ff;',
      '  border-radius: 6px;',
      '}'
    ],
    removeIndices: [1],
    hint: 'Which line hides the default focus indicator?',
    explanation: 'Setting `outline: none;` without care strips away vital visual feedback for keyboard and switch-device users.'
  },
  {
    id: 'ux-m-4',
    topic: 'ux',
    years: [8, 9],
    difficulty: 'standard',
    type: 'mcq',
    outcome: 'CT5-COM-01',
    prompt: 'How does Augmented Reality (AR) differ from Virtual Reality (VR) in interactive media?',
    options: [
      'AR overlays digital objects onto the real world; VR immerses the user in a fully simulated digital environment',
      'AR requires a wired keyboard; VR only works on spreadsheets',
      'VR overlays text on paper; AR removes all sound',
      'AR is lossless while VR is lossy'
    ],
    correctIndex: 0,
    hint: 'Think of Pokémon GO (AR) versus wearing a full VR headset.',
    explanation: 'AR augments the real physical environment with digital overlays, whereas VR replaces the user\'s view with a completely virtual environment.'
  },
  {
    id: 'ux-a-1',
    topic: 'ux',
    years: [9, 10],
    difficulty: 'advanced',
    type: 'add-code',
    outcome: 'CT5-DAT-02',
    language: 'Spreadsheet',
    prompt: 'In a UX usability testing spreadsheet, cells `B2:B20` store user task completion times (in seconds). Write a spreadsheet formula using `AVERAGE` and `IF` (or `AVERAGEIF` / `IF`) that displays `"Pass"` if `AVERAGE(B2:B20)` is less than `30`, otherwise `"Redesign"`.',
    starterCode: `=`,
    solutionCode: `=IF(AVERAGE(B2:B20)<30, "Pass", "Redesign")`,
    requiredPatterns: [
      /^=\s*IF\s*\(/i,
      /AVERAGE\s*\(\s*B2:B20\s*\)\s*<\s*30/i,
      /["']Pass["']\s*,\s*["']Redesign["']/i
    ],
    hint: 'Format: `=IF(AVERAGE(B2:B20)<30, "Pass", "Redesign")`',
    explanation: 'Decision formulas like `IF` combined with aggregate functions like `AVERAGE` let UX teams evaluate usability test metrics automatically.'
  },
  {
    id: 'ux-a-2',
    topic: 'ux',
    years: [9, 10],
    difficulty: 'advanced',
    type: 'remove-code',
    outcome: 'CT5-DES-01',
    language: 'HTML',
    prompt: 'This accessible feedback form has a duplicate/misleading element that traps users in an endless disabled submit state. Remove the line that prevents anyone from submitting the form.',
    codeLines: [
      '<form id="ux-survey">',
      '  <label for="rating">Ease of Use (1–5):</label>',
      '  <input id="rating" type="number" min="1" max="5" required>',
      '  <button type="submit" disabled>Submit Disabled</button>',
      '  <button type="submit">Submit Feedback</button>',
      '</form>'
    ],
    removeIndices: [3],
    hint: 'Look for a redundant button with the `disabled` attribute.',
    explanation: 'Having a permanently disabled duplicate submit button confuses screen-reader and sighted users and breaks form usability.'
  },
  {
    id: 'ux-a-3',
    topic: 'ux',
    years: [10],
    difficulty: 'advanced',
    type: 'mcq',
    outcome: 'CT5-DES-01',
    prompt: 'When designing a public Australian community health portal for diverse audiences—including Aboriginal and Torres Strait Islander Peoples, culturally and linguistically diverse users, and people with disability—which approach best reflects inclusive UX design?',
    options: [
      'Use only technical medical jargon and small 9px grey text to fit more content on one screen',
      'Co-design with diverse community representatives, provide plain language/multilingual support, follow WCAG accessibility standards, and respect ICIP protocols',
      'Design exclusively for the latest flagship smartphone in English only',
      'Remove all navigation menus so users must guess URLs'
    ],
    correctIndex: 1,
    hint: 'Consider inclusive design, WCAG accessibility, and Indigenous Cultural and Intellectual Property (ICIP) protocols.',
    explanation: 'Inclusive UX involves consulting diverse users, adhering to accessibility standards (WCAG), clear communication, and respecting ICIP protocols.'
  },
  {
    id: 'ux-a-4',
    topic: 'ux',
    years: [9, 10],
    difficulty: 'advanced',
    type: 'add-code',
    outcome: 'CT5-DES-01',
    language: 'CSS',
    prompt: 'Add a `@media` query for `prefers-reduced-motion: reduce` that sets `animation: none;` on `.hero-vortex` to protect users sensitive to motion.',
    starterCode: `.hero-vortex {\n  animation: spin 12s linear infinite;\n}\n/* TODO: add prefers-reduced-motion media query */`,
    solutionCode: `.hero-vortex {\n  animation: spin 12s linear infinite;\n}\n@media (prefers-reduced-motion: reduce) {\n  .hero-vortex {\n    animation: none;\n  }\n}`,
    requiredPatterns: [
      /@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/i,
      /animation\s*:\s*none/i
    ],
    hint: 'Use `@media (prefers-reduced-motion: reduce) { .hero-vortex { animation: none; } }`.',
    explanation: 'Respecting `prefers-reduced-motion` is a key modern UX accessibility practice for users with vestibular disorders.'
  },

  // =========================================================================
  // 3. ANALYSING DATA (12 questions)
  // =========================================================================
  {
    id: 'dat-s-1',
    topic: 'data',
    years: [7, 8],
    difficulty: 'simple',
    type: 'mcq',
    outcome: 'CT4-ADJ-01 / CT5-DAT-01',
    prompt: 'What is the difference between raw "data" and "information"?',
    options: [
      'Data is processed meaning; information is unprocessed numbers',
      'Data consists of raw, unprocessed facts/values; information is data that has been organised, processed, or given context to be meaningful',
      'Data can only be text; information can only be images',
      'Data is stored in the cloud; information is stored on USB drives'
    ],
    correctIndex: 1,
    hint: 'Think of "28, 31, 29" (data) vs "The average maximum temperature in Sydney this week was 29.3°C" (information).',
    explanation: 'Raw facts become information when processed, structured, and interpreted in context.'
  },
  {
    id: 'dat-s-2',
    topic: 'data',
    years: [7, 8],
    difficulty: 'simple',
    type: 'add-code',
    outcome: 'CT4-ADJ-01 / CT5-DAT-02',
    language: 'Spreadsheet',
    prompt: 'Write a spreadsheet formula to calculate the total sum of daily rainfall measurements stored in cells `C2` through `C15`.',
    starterCode: `=`,
    solutionCode: `=SUM(C2:C15)`,
    requiredPatterns: [
      /^=\s*SUM\s*\(\s*C2:C15\s*\)/i
    ],
    hint: 'Use the `SUM` aggregate function with the range `C2:C15`.',
    explanation: '`=SUM(C2:C15)` aggregates all numeric values from cell C2 to cell C15.'
  },
  {
    id: 'dat-s-3',
    topic: 'data',
    years: [7, 8],
    difficulty: 'simple',
    type: 'remove-code',
    outcome: 'CT5-DAT-02',
    language: 'Python',
    prompt: 'This dataset of student quiz scores (out of 100) contains one invalid outlier/corrupted entry that will ruin the average. Remove the invalid line.',
    codeLines: [
      'scores = [',
      '    78,',
      '    85,',
      '    -9999,  # corrupted sensor/input error',
      '    92,',
      '    81',
      ']'
    ],
    removeIndices: [3],
    hint: 'A quiz score out of 100 cannot be negative.',
    explanation: 'Data validation catches impossible values like `-9999` before they distort averages and visualisations.'
  },
  {
    id: 'dat-s-4',
    topic: 'data',
    years: [7, 8],
    difficulty: 'simple',
    type: 'mcq',
    outcome: 'CT5-DAT-01',
    prompt: 'Which data type is most appropriate for storing whether a survey participant gave consent (`True` or `False`)?',
    options: [
      'Boolean',
      'Float',
      'String',
      'Array'
    ],
    correctIndex: 0,
    hint: 'This data type has only two possible values.',
    explanation: 'A Boolean data type stores binary logic states (`True` or `False`), making it compact and unambiguous.'
  },
  {
    id: 'dat-m-1',
    topic: 'data',
    years: [8, 9],
    difficulty: 'standard',
    type: 'mcq',
    outcome: 'CT5-DAT-02',
    prompt: 'In Big Data analysis, what do the "3Vs" stand for?',
    options: [
      'Variables, Vectors, Versions',
      'Volume, Variety, Velocity',
      'Visuals, Values, Verification',
      'Virtual, Valid, Verified'
    ],
    correctIndex: 1,
    hint: 'They describe how much data there is, how many types/formats it comes in, and how fast it arrives.',
    explanation: 'Sourced data is commonly evaluated using the 3Vs: Volume (scale), Variety (different formats/sources), and Velocity (speed of generation/processing).'
  },
  {
    id: 'dat-m-2',
    topic: 'data',
    years: [8, 9, 10],
    difficulty: 'standard',
    type: 'add-code',
    outcome: 'CT5-DAT-02',
    language: 'Python',
    prompt: 'Add data validation inside `validate_age(age)` so it returns `True` only when `age` is between `5` and `120` (inclusive), and `False` otherwise.',
    starterCode: `def validate_age(age):\n    # TODO: return True if age is between 5 and 120 inclusive, else False\n`,
    solutionCode: `def validate_age(age):\n    if age >= 5 and age <= 120:\n        return True\n    return False`,
    requiredPatterns: [
      /(5\s*<=\s*age\s*<=\s*120|age\s*>=\s*5\s+and\s+age\s*<=\s*120|age\s*<=\s*120\s+and\s+age\s*>=\s*5)/,
      /return\b/
    ],
    hint: 'You can write `return 5 <= age <= 120` or use an `if age >= 5 and age <= 120:` statement.',
    explanation: 'Range validation ensures incoming dataset values fall within realistic bounds before storage or analysis.'
  },
  {
    id: 'dat-m-3',
    topic: 'data',
    years: [9, 10],
    difficulty: 'standard',
    type: 'remove-code',
    outcome: 'CT5-DAT-02',
    language: 'SQL',
    prompt: 'This SQL query is meant to insert a new reading into `air_quality`, but an accidental `DELETE` statement was left at the end that would wipe the whole table! Remove the dangerous line.',
    codeLines: [
      'INSERT INTO air_quality (station, pm25)',
      'VALUES (\'Parramatta\', 14.2);',
      'DELETE FROM air_quality;',
      'SELECT * FROM air_quality WHERE station = \'Parramatta\';'
    ],
    removeIndices: [2],
    hint: 'Look for a SQL command that deletes all rows without a WHERE clause.',
    explanation: '`DELETE FROM air_quality;` without a `WHERE` clause deletes every record in the table!'
  },
  {
    id: 'dat-m-4',
    topic: 'data',
    years: [8, 9],
    difficulty: 'standard',
    type: 'mcq',
    outcome: 'CT5-DAT-02',
    prompt: 'Why is a relational database often preferred over a single flat-file spreadsheet when managing thousands of students, classes, and teachers?',
    options: [
      'Relational databases reduce data duplication by linking separate tables with primary and foreign keys',
      'Spreadsheets cannot perform addition or averages',
      'Relational databases do not need any data types',
      'Flat-file spreadsheets cannot be saved on a hard drive'
    ],
    correctIndex: 0,
    hint: 'Think about avoiding repeating the same teacher\'s details in 100 rows.',
    explanation: 'Relational databases model entities and relationships across linked tables, preventing redundancy and update anomalies.'
  },
  {
    id: 'dat-a-1',
    topic: 'data',
    years: [9, 10],
    difficulty: 'advanced',
    type: 'add-code',
    outcome: 'CT5-DAT-02',
    language: 'Spreadsheet',
    prompt: 'Write a `VLOOKUP` formula that looks up the product ID in cell `A2` inside the table range `Products!A2:C50`, returns the price from column `3`, and requires an exact match (`FALSE`).',
    starterCode: `=`,
    solutionCode: `=VLOOKUP(A2, Products!A2:C50, 3, FALSE)`,
    requiredPatterns: [
      /^=\s*VLOOKUP\s*\(/i,
      /A2\s*,\s*Products!A2:C50/i,
      /,\s*3\s*,\s*(FALSE|0)\s*\)/i
    ],
    hint: 'Syntax: `=VLOOKUP(lookup_value, table_array, col_index_num, FALSE)`',
    explanation: 'Lookup functions like `VLOOKUP` join data across sheets. Setting the 4th argument to `FALSE` guarantees an exact match.'
  },
  {
    id: 'dat-a-2',
    topic: 'data',
    years: [9, 10],
    difficulty: 'advanced',
    type: 'remove-code',
    outcome: 'CT5-DAT-02',
    language: 'Python',
    prompt: 'This simple machine learning classifier labels emails as `"spam"` or `"safe"`. Remove the line that always overwrites the prediction with `"safe"` regardless of the features.',
    codeLines: [
      'def classify_email(has_suspicious_link, unknown_sender):',
      '    label = "safe"',
      '    if has_suspicious_link and unknown_sender:',
      '        label = "spam"',
      '    label = "safe"',
      '    return label'
    ],
    removeIndices: [4],
    hint: 'Check what happens to `label` right after the `if` block.',
    explanation: 'Reassigning `label = "safe"` after the conditional check overrides every `"spam"` classification.'
  },
  {
    id: 'dat-a-3',
    topic: 'data',
    years: [10],
    difficulty: 'advanced',
    type: 'mcq',
    outcome: 'CT5-DAT-02',
    prompt: 'How does a supervised machine learning classifier make predictions on new, unseen data?',
    options: [
      'It learns patterns from labelled training data and maps input features of new data to a predicted category',
      'It randomly picks a label without examining the dataset',
      'It compresses the data into a PNG image',
      'It deletes all rows that contain outliers and returns 0'
    ],
    correctIndex: 0,
    hint: 'Think about how a spam filter is trained using examples already marked "spam" or "not spam".',
    explanation: 'A supervised classifier uses labelled training examples to learn decision boundaries, then predicts the class of new inputs based on their features.'
  },
  {
    id: 'dat-a-4',
    topic: 'data',
    years: [9, 10],
    difficulty: 'advanced',
    type: 'add-code',
    outcome: 'CT5-DAT-02',
    language: 'SQL',
    prompt: 'Write an `UPDATE` statement to change the `verified` column to `1` in the `survey_records` table for the record where `record_id = 42`.',
    starterCode: `-- TODO: update survey_records to set verified = 1 where record_id = 42\n`,
    solutionCode: `UPDATE survey_records\nSET verified = 1\nWHERE record_id = 42;`,
    requiredPatterns: [
      /UPDATE\s+survey_records/i,
      /SET\s+verified\s*=\s*1/i,
      /WHERE\s+record_id\s*=\s*42\b/i
    ],
    hint: 'Use `UPDATE survey_records SET verified = 1 WHERE record_id = 42;`.',
    explanation: 'The syllabus includes loading, inserting, and updating database records. Always include a `WHERE` clause so you only update the intended row.'
  },

  // =========================================================================
  // 4. BUILDING MECHATRONIC & AUTOMATED SYSTEMS (12 questions)
  // =========================================================================
  {
    id: 'mec-s-1',
    topic: 'mechatronics',
    years: [7, 8],
    difficulty: 'simple',
    type: 'mcq',
    outcome: 'CT4-ADJ-01 / CT5-THI-01',
    prompt: 'In an automated greenhouse system, which component acts as a **sensor** and which acts as an **actuator**?',
    options: [
      'Sensor: Water pump; Actuator: Soil moisture probe',
      'Sensor: Soil moisture probe; Actuator: Water pump',
      'Sensor: Plastic pot; Actuator: Wi-Fi password',
      'Sensor: Servo motor; Actuator: LED light sensor'
    ],
    correctIndex: 1,
    hint: 'Sensors measure the environment (input); actuators create physical action or movement (output).',
    explanation: 'A soil moisture probe senses environmental input, and a water pump is an actuator that physically responds.'
  },
  {
    id: 'mec-s-2',
    topic: 'mechatronics',
    years: [7, 8],
    difficulty: 'simple',
    type: 'add-code',
    outcome: 'CT4-ADJ-01 / CT5-OPL-01',
    language: 'Python',
    prompt: 'Complete the automated fan control code so that if `temp_c > 28`, it calls `fan_on()`.',
    starterCode: `temp_c = read_temperature()\n# TODO: if temp_c is greater than 28, call fan_on()\n`,
    solutionCode: `temp_c = read_temperature()\nif temp_c > 28:\n    fan_on()`,
    requiredPatterns: [
      /if\s+temp_c\s*>\s*28\s*:/,
      /fan_on\s*\(\s*\)/
    ],
    hint: 'Write `if temp_c > 28:` on one line and indented `fan_on()` on the next.',
    explanation: 'Branching (`if`) lets a microcontroller trigger an actuator only when a sensor crosses a threshold.'
  },
  {
    id: 'mec-s-3',
    topic: 'mechatronics',
    years: [7, 8],
    difficulty: 'simple',
    type: 'remove-code',
    outcome: 'CT5-OPL-01',
    language: 'Python',
    prompt: 'This rover should stop immediately when an obstacle is detected within 20 cm. Remove the line that mistakenly tells the rover to keep driving forward after stopping.',
    codeLines: [
      'distance = read_ultrasonic()',
      'if distance < 20:',
      '    stop_motors()',
      '    drive_forward(100)',
      '    sound_buzzer()'
    ],
    removeIndices: [3],
    hint: 'Look inside the `if` block for a movement command that contradicts `stop_motors()`.',
    explanation: 'Calling `drive_forward(100)` right after `stop_motors()` causes the rover to collide with the obstacle.'
  },
  {
    id: 'mec-s-4',
    topic: 'mechatronics',
    years: [7, 8],
    difficulty: 'simple',
    type: 'mcq',
    outcome: 'CT5-EVL-01',
    prompt: 'What is the role of a **microcontroller** (such as an Arduino or micro:bit) in a mechatronic system?',
    options: [
      'It only supplies battery power to the chassis',
      'It reads inputs from sensors, executes programmed logic, and sends control signals to actuators',
      'It acts as a mechanical gripper arm',
      'It replaces all software with manual hand cranks'
    ],
    correctIndex: 1,
    hint: 'Think of the microcontroller as the "brain" of an embedded automated system.',
    explanation: 'A microcontroller is a compact integrated computer that processes sensor inputs according to code and controls output actuators.'
  },
  {
    id: 'mec-m-1',
    topic: 'mechatronics',
    years: [8, 9],
    difficulty: 'standard',
    type: 'mcq',
    outcome: 'CT5-OPL-01',
    prompt: 'What is **desk checking** when developing an algorithm for a mechatronic system?',
    options: [
      'Cleaning the physical workbench before soldering',
      'Manually tracing through an algorithm step-by-step with test input data to verify variable values and outputs before running it on hardware',
      'Running a virus scanner on the school server',
      'Measuring the height of a robot with a ruler'
    ],
    correctIndex: 1,
    hint: 'You use a trace table with pen and paper to follow every line of pseudocode.',
    explanation: 'Desk checking catches logic errors early by manually tracing variables and outputs using test cases.'
  },
  {
    id: 'mec-m-2',
    topic: 'mechatronics',
    years: [8, 9, 10],
    difficulty: 'standard',
    type: 'add-code',
    outcome: 'CT5-OPL-01',
    language: 'Python',
    prompt: 'Add an `else:` branch so that if the obstacle is NOT closer than 15 cm, the robot calls `move_forward()`.',
    starterCode: `def navigate(distance_cm):\n    if distance_cm < 15:\n        turn_right()\n    # TODO: add else branch to call move_forward()\n`,
    solutionCode: `def navigate(distance_cm):\n    if distance_cm < 15:\n        turn_right()\n    else:\n        move_forward()`,
    requiredPatterns: [
      /else\s*:/,
      /move_forward\s*\(\s*\)/
    ],
    hint: 'Align `else:` with `if`, then indent `move_forward()`.',
    explanation: 'An `if / else` structure guarantees the autonomous system takes a clear action in both obstacle and clear-path states.'
  },
  {
    id: 'mec-m-3',
    topic: 'mechatronics',
    years: [8, 9, 10],
    difficulty: 'standard',
    type: 'remove-code',
    outcome: 'CT5-OPL-01',
    language: 'Python',
    prompt: 'This sorting-arm calibration loop is supposed to run 5 times, but one line resets the counter on every pass, creating an infinite loop! Remove the line causing the infinite loop.',
    codeLines: [
      'cycles = 0',
      'while cycles < 5:',
      '    calibrate_servo()',
      '    cycles += 1',
      '    cycles = 0',
      'print("Calibration complete")'
    ],
    removeIndices: [4],
    hint: 'Look for a line that prevents `cycles` from ever reaching 5.',
    explanation: 'Resetting `cycles = 0` inside the `while` loop means `cycles < 5` stays True forever.'
  },
  {
    id: 'mec-m-4',
    topic: 'mechatronics',
    years: [8, 9],
    difficulty: 'standard',
    type: 'mcq',
    outcome: 'CT5-THI-01',
    prompt: 'Which component on a robotic assembly arm is the **end effector** (manipulator)?',
    options: [
      'The mechanical gripper or suction cup at the tip of the arm that interacts with objects',
      'The Wi-Fi router in the factory ceiling',
      'The flowchart drawn during planning',
      'The power cable plugged into the wall'
    ],
    correctIndex: 0,
    hint: 'It sits at the very "end" of the robotic arm to perform the physical task.',
    explanation: 'An end effector (like a gripper, welding torch, or suction pad) is the device at the end of a robotic arm designed to interact with the environment.'
  },
  {
    id: 'mec-a-1',
    topic: 'mechatronics',
    years: [9, 10],
    difficulty: 'advanced',
    type: 'add-code',
    outcome: 'CT5-OPL-01',
    language: 'Python',
    prompt: 'Design a modular function `check_safety(temp, pressure)` that returns `"SHUTDOWN"` if `temp > 85` OR `pressure > 120`, otherwise returns `"NORMAL"`.',
    starterCode: `def check_safety(temp, pressure):\n    # TODO: return "SHUTDOWN" if temp > 85 or pressure > 120, else "NORMAL"\n`,
    solutionCode: `def check_safety(temp, pressure):\n    if temp > 85 or pressure > 120:\n        return "SHUTDOWN"\n    return "NORMAL"`,
    requiredPatterns: [
      /if\s+temp\s*>\s*85\s+or\s+pressure\s*>\s*120\s*:/,
      /return\s+["']SHUTDOWN["']/,
      /return\s+["']NORMAL["']/
    ],
    hint: 'Use the logical `or` operator: `if temp > 85 or pressure > 120:`.',
    explanation: 'Modular functions with logical operators (`or`) allow automated safety systems to fail-safe whenever any critical threshold is exceeded.'
  },
  {
    id: 'mec-a-2',
    topic: 'mechatronics',
    years: [9, 10],
    difficulty: 'advanced',
    type: 'remove-code',
    outcome: 'CT5-OPL-01',
    language: 'Python',
    prompt: 'This PID-style temperature controller averages 3 sensor readings to filter out noise. Remove the line that causes a ZeroDivisionError at run-time.',
    codeLines: [
      'def average_temp(readings):',
      '    total = sum(readings)',
      '    count = len(readings)',
      '    count = 0',
      '    if count == 0:',
      '        return 0',
      '    return total / count'
    ],
    removeIndices: [3],
    hint: 'Look at what happens to `count` right after `len(readings)`.',
    explanation: 'Overwriting `count = 0` discards the true reading count, forcing the function to always return 0 instead of the real sensor average.'
  },
  {
    id: 'mec-a-3',
    topic: 'mechatronics',
    years: [10],
    difficulty: 'advanced',
    type: 'mcq',
    outcome: 'CT5-OPL-01',
    prompt: 'Desk-check this pseudocode for an automated gate:\n`speed = 10`\n`WHILE speed > 2`\n`  speed = speed - 3`\n`ENDWHILE`\n`OUTPUT speed`\nWhat value is output?',
    options: [
      '2',
      '1',
      '0',
      '-2'
    ],
    correctIndex: 1,
    hint: 'Trace `speed` step by step: 10 → 7 → 4 → ?',
    explanation: 'Tracing: 10 (>2) → 7 (>2) → 4 (>2) → 1 (not >2, loop ends). The final output is `1`.'
  },
  {
    id: 'mec-a-4',
    topic: 'mechatronics',
    years: [9, 10],
    difficulty: 'advanced',
    type: 'add-code',
    outcome: 'CT5-OPL-01',
    language: 'Python',
    prompt: 'Write a `for` loop that iterates through `servo_angles` and calls `set_servo(angle)` for each angle in the list.',
    starterCode: `servo_angles = [0, 45, 90, 135, 180]\n# TODO: loop through servo_angles and call set_servo(angle)\n`,
    solutionCode: `servo_angles = [0, 45, 90, 135, 180]\nfor angle in servo_angles:\n    set_servo(angle)`,
    requiredPatterns: [
      /for\s+\w+\s+in\s+servo_angles\s*:/,
      /set_servo\s*\(\s*\w+\s*\)/
    ],
    hint: 'Use `for angle in servo_angles:` followed by an indented `set_servo(angle)`.',
    explanation: 'Iterating over a data structure (list/array) lets a mechatronic arm execute a precise sequence of motion waypoints.'
  },

  // =========================================================================
  // 5. CREATING GAMES & SIMULATIONS (12 questions)
  // =========================================================================
  {
    id: 'gam-s-1',
    topic: 'games',
    years: [7, 8],
    difficulty: 'simple',
    type: 'mcq',
    outcome: 'CT4-ADJ-01 / CT5-OPL-01',
    prompt: 'In game programming, what are the three fundamental control structures used to represent logic?',
    options: [
      'Sequence, branching (selection), and iteration (loops)',
      'HTML, CSS, and SQL',
      'Keyboard, mouse, and monitor',
      'Volume, variety, and velocity'
    ],
    correctIndex: 0,
    hint: 'Doing steps in order, making decisions (`if`), and repeating actions (`while`/`for`).',
    explanation: 'All game logic is built from sequence (ordered steps), branching (decisions), and iteration (repetition).'
  },
  {
    id: 'gam-s-2',
    topic: 'games',
    years: [7, 8],
    difficulty: 'simple',
    type: 'add-code',
    outcome: 'CT4-ADJ-01 / CT5-OPL-01',
    language: 'Python',
    prompt: 'The player just collected a gold coin! Add a line of code to increase `score` by `10`.',
    starterCode: `score = 50\n# TODO: add 10 to score\nprint("Score:", score)`,
    solutionCode: `score = 50\nscore += 10\nprint("Score:", score)`,
    requiredPatterns: [
      /score\s*(\+=\s*10|=\s*score\s*\+\s*10)/
    ],
    hint: 'Use `score += 10` or `score = score + 10`.',
    explanation: 'Updating a variable like `score` tracks changing game state in response to player actions.'
  },
  {
    id: 'gam-s-3',
    topic: 'games',
    years: [7, 8],
    difficulty: 'simple',
    type: 'remove-code',
    outcome: 'CT5-OPL-01',
    language: 'Python',
    prompt: 'This game checks if the player has 0 lives left to trigger Game Over. Remove the line that accidentally sets `lives` to 0 at the start of every frame.',
    codeLines: [
      'lives = 3',
      'lives = 0',
      'if lives <= 0:',
      '    game_state = "GAME_OVER"',
      'else:',
      '    game_state = "PLAYING"'
    ],
    removeIndices: [1],
    hint: 'Look right below `lives = 3`.',
    explanation: 'Setting `lives = 0` immediately after `lives = 3` causes an instant Game Over (a logical error).'
  },
  {
    id: 'gam-s-4',
    topic: 'games',
    years: [7, 8],
    difficulty: 'simple',
    type: 'mcq',
    outcome: 'CT5-OPL-01',
    prompt: 'A programmer writes `if score = 100:` in Python instead of `if score == 100:`, and the program refuses to run. What type of error is this?',
    options: [
      'Syntax error',
      'Run-time error',
      'Hardware error',
      'Network error'
    ],
    correctIndex: 0,
    hint: 'The code violates the grammar rules of the programming language before it even starts running.',
    explanation: 'Using `=` instead of `==` in a Python `if` condition breaks language grammar, producing a syntax error.'
  },
  {
    id: 'gam-m-1',
    topic: 'games',
    years: [8, 9],
    difficulty: 'standard',
    type: 'mcq',
    outcome: 'CT5-OPL-01',
    prompt: 'What is the main purpose of an **event loop** in a game or interactive simulation?',
    options: [
      'To continuously listen for user inputs/events, update the game state, and redraw the screen each frame',
      'To permanently pause the game until the computer restarts',
      'To compile HTML into a database table',
      'To delete unused sprites from the hard drive'
    ],
    correctIndex: 0,
    hint: 'Think of the classic cycle: Input → Update → Render, repeating 60 times a second.',
    explanation: 'An event/game loop keeps the simulation responsive by polling events, updating physics/state, and rendering frames.'
  },
  {
    id: 'gam-m-2',
    topic: 'games',
    years: [8, 9, 10],
    difficulty: 'standard',
    type: 'add-code',
    outcome: 'CT5-OPL-01',
    language: 'JavaScript',
    prompt: 'Add code inside the `updatePlayer` function to move the player right by adding `speed * dt` to `player.x` (fixed time-increment 2D physics).',
    starterCode: `function updatePlayer(player, speed, dt) {\n  // TODO: increase player.x by speed * dt\n  return player.x;\n}`,
    solutionCode: `function updatePlayer(player, speed, dt) {\n  player.x += speed * dt;\n  return player.x;\n}`,
    requiredPatterns: [
      /player\.x\s*(\+=\s*speed\s*\*\s*dt|=\s*player\.x\s*\+\s*speed\s*\*\s*dt)/
    ],
    hint: 'Write `player.x += speed * dt;` inside the function.',
    explanation: 'Multiplying velocity (`speed`) by delta time (`dt`) simulates smooth 2D physical motion using fixed time increments.'
  },
  {
    id: 'gam-m-3',
    topic: 'games',
    years: [8, 9, 10],
    difficulty: 'standard',
    type: 'remove-code',
    outcome: 'CT5-OPL-01',
    language: 'Python',
    prompt: 'This inventory array holds 3 items (`["sword", "shield", "potion"]`). Remove the line that causes an `IndexError` (run-time error) by accessing an out-of-bounds index.',
    codeLines: [
      'inventory = ["sword", "shield", "potion"]',
      'first_item = inventory[0]',
      'last_item = inventory[2]',
      'broken_item = inventory[5]',
      'print(first_item, last_item)'
    ],
    removeIndices: [3],
    hint: 'Remember that Python list indices start at 0, so a 3-item list only has indices 0, 1, and 2.',
    explanation: 'Accessing `inventory[5]` on a 3-element array throws an `IndexError` at run-time.'
  },
  {
    id: 'gam-m-4',
    topic: 'games',
    years: [8, 9],
    difficulty: 'standard',
    type: 'mcq',
    outcome: 'CT5-OPL-01',
    prompt: 'In Object-Oriented Programming (OOP) for a game, if `Enemy` is a **class**, what are `goblin1` and `goblin2` created from it?',
    options: [
      'Objects (instances) of the Enemy class',
      'Flowcharts',
      'SQL tables',
      'Syntax errors'
    ],
    correctIndex: 0,
    hint: 'A class is the blueprint; the individual enemies spawned in the level are...',
    explanation: 'A class defines properties and methods (blueprint), while each spawned `goblin1` and `goblin2` is an object (instance) with its own state.'
  },
  {
    id: 'gam-a-1',
    topic: 'games',
    years: [9, 10],
    difficulty: 'advanced',
    type: 'add-code',
    outcome: 'CT5-OPL-01',
    language: 'Python',
    prompt: 'Extend the `Player` class by adding a method `take_damage(self, amount)` that subtracts `amount` from `self.hp` and clamps `self.hp` to `0` if it drops below `0`.',
    starterCode: `class Player:\n    def __init__(self, hp):\n        self.hp = hp\n\n    # TODO: define take_damage(self, amount)\n`,
    solutionCode: `class Player:\n    def __init__(self, hp):\n        self.hp = hp\n\n    def take_damage(self, amount):\n        self.hp -= amount\n        if self.hp < 0:\n            self.hp = 0`,
    requiredPatterns: [
      /def\s+take_damage\s*\(\s*self\s*,\s*amount\s*\)\s*:/,
      /self\.hp\s*(-=\s*amount|=\s*self\.hp\s*-\s*amount|=\s*max\s*\(\s*0\s*,\s*self\.hp\s*-\s*amount\s*\))/,
      /(if\s+self\.hp\s*<\s*0|max\s*\(\s*0)/
    ],
    hint: 'Subtract `amount` from `self.hp`, then use `if self.hp < 0: self.hp = 0` (or `self.hp = max(0, self.hp - amount)`).',
    explanation: 'Encapsulating health clamping inside an OOP method prevents invalid negative HP states across the game.'
  },
  {
    id: 'gam-a-2',
    topic: 'games',
    years: [9, 10],
    difficulty: 'advanced',
    type: 'remove-code',
    outcome: 'CT5-OPL-01',
    language: 'Python',
    prompt: 'In this 2D cellular bushfire simulation, a cell catches fire if at least one neighbour is burning (`live_fire_neighbours >= 1`). Remove the contradictory line that immediately extinguishes every burning cell.',
    codeLines: [
      'def next_cell_state(current_state, burning_neighbours):',
      '    if current_state == "TREE" and burning_neighbours >= 1:',
      '        return "BURNING"',
      '    if current_state == "BURNING":',
      '        return "TREE"  # buggy reset',
      '        return "ASH"',
      '    return current_state'
    ],
    removeIndices: [4],
    hint: 'A burning cell should transition to `"ASH"`, not return back to `"TREE"`.',
    explanation: 'Returning `"TREE"` early makes the `return "ASH"` line unreachable and breaks the 2D cellular simulation rules.'
  },
  {
    id: 'gam-a-3',
    topic: 'games',
    years: [10],
    difficulty: 'advanced',
    type: 'mcq',
    outcome: 'CT5-OPL-01',
    prompt: 'A player should only unlock the secret boss door if they have the key (`has_key == True`) AND their level is at least 10 (`level >= 10`), OR they are in developer mode (`dev_mode == True`). Which Boolean expression is correct?',
    options: [
      '(has_key and level >= 10) or dev_mode',
      'has_key or level > 10 and dev_mode',
      'not has_key and level <= 10',
      'has_key and level < 10 and dev_mode'
    ],
    correctIndex: 0,
    hint: 'Group the key + level requirement with parentheses, then combine with `or dev_mode`.',
    explanation: 'Using parentheses `(has_key and level >= 10) or dev_mode` accurately expresses the compound logical and relational condition.'
  },
  {
    id: 'gam-a-4',
    topic: 'games',
    years: [9, 10],
    difficulty: 'advanced',
    type: 'add-code',
    outcome: 'CT5-OPL-01',
    language: 'JavaScript',
    prompt: 'Add an event listener on `window` for the `"keydown"` event that calls `jump()` when `event.key === "Space"` or `event.key === " "`.',
    starterCode: `// TODO: listen for "keydown" on window and call jump() when space is pressed\n`,
    solutionCode: `window.addEventListener("keydown", (event) => {\n  if (event.key === " " || event.key === "Space") {\n    jump();\n  }\n});`,
    requiredPatterns: [
      /window\.addEventListener\s*\(\s*["']keydown["']/i,
      /event\.key\s*===?\s*["']( |Space)["']/i,
      /jump\s*\(\s*\)/
    ],
    hint: 'Use `window.addEventListener("keydown", (event) => { if (event.key === " ") { jump(); } });`.',
    explanation: 'Event-driven programming lets games respond immediately to keyboard input via event listeners.'
  },

  // =========================================================================
  // 6. DEVELOPING APPS & WEB SOFTWARE (12 questions)
  // =========================================================================
  {
    id: 'app-s-1',
    topic: 'apps',
    years: [7, 8],
    difficulty: 'simple',
    type: 'mcq',
    outcome: 'CT4-ADJ-01 / CT5-DES-01',
    prompt: 'When developing web software, why do developers separate **HTML** and **CSS**?',
    options: [
      'HTML defines the structure and content of a page, while CSS controls visual presentation and styling',
      'HTML is for databases and CSS is for robots',
      'CSS creates the text content and HTML changes the colours',
      'Browsers cannot load HTML unless CSS is deleted'
    ],
    correctIndex: 0,
    hint: 'Think of HTML as the skeleton/content and CSS as the clothes/appearance.',
    explanation: 'Separating content (HTML) from presentation (CSS) makes web apps easier to maintain, restyle, and keep accessible.'
  },
  {
    id: 'app-s-2',
    topic: 'apps',
    years: [7, 8],
    difficulty: 'simple',
    type: 'add-code',
    outcome: 'CT4-ADJ-01 / CT5-DES-01',
    language: 'HTML',
    prompt: 'Add an `<h1>` heading element containing the text `Study Planner` inside the `<header>` tag.',
    starterCode: `<header>\n  <!-- TODO: add h1 heading "Study Planner" -->\n</header>`,
    solutionCode: `<header>\n  <h1>Study Planner</h1>\n</header>`,
    requiredPatterns: [
      /<h1>\s*Study Planner\s*<\/h1>/i
    ],
    hint: 'Place `<h1>Study Planner</h1>` between `<header>` and `</header>`.',
    explanation: '`<h1>` defines the main top-level heading of a web app, aiding both readability and screen-reader hierarchy.'
  },
  {
    id: 'app-s-3',
    topic: 'apps',
    years: [7, 8],
    difficulty: 'simple',
    type: 'remove-code',
    outcome: 'CT5-OPL-01',
    language: 'HTML',
    prompt: 'This HTML page has a stray closing `</table>` tag that was never opened and breaks the document structure. Remove the extra line.',
    codeLines: [
      '<main>',
      '  <h2>Welcome</h2>',
      '  <p>Track your daily coding goals.</p>',
      '  </table>',
      '</main>'
    ],
    removeIndices: [3],
    hint: 'Look for a closing tag that has no matching opening tag.',
    explanation: 'Stray closing tags like `</table>` create invalid HTML markup and can cause unpredictable browser rendering.'
  },
  {
    id: 'app-s-4',
    topic: 'apps',
    years: [7, 8],
    difficulty: 'simple',
    type: 'mcq',
    outcome: 'CT5-DPM-01',
    prompt: 'In an iterative/agile software project, what does it mean to develop a solution iteratively?',
    options: [
      'Build everything in one secret step and never test it',
      'Plan, build, test, and refine the app in repeated cycles based on feedback',
      'Write all code without ever defining user requirements',
      'Only write comments and skip coding'
    ],
    correctIndex: 1,
    hint: '"Iterate" means to repeat and improve across cycles.',
    explanation: 'Iterative development uses short cycles of design, implementation, testing, and evaluation to continuously improve software.'
  },
  {
    id: 'app-m-1',
    topic: 'apps',
    years: [8, 9],
    difficulty: 'standard',
    type: 'add-code',
    outcome: 'CT5-OPL-01',
    language: 'JavaScript',
    prompt: 'Complete the password strength check function so it returns `true` if `password.length >= 8`, otherwise `false`.',
    starterCode: `function isStrongEnough(password) {\n  // TODO: return true if password.length is at least 8\n}`,
    solutionCode: `function isStrongEnough(password) {\n  return password.length >= 8;\n}`,
    requiredPatterns: [
      /password\.length\s*>=\s*8/,
      /return\b/
    ],
    hint: 'Write `return password.length >= 8;` inside the function.',
    explanation: 'Checking password length using relational operators (`>=`) is a foundational cybersecurity validation step in web apps.'
  },
  {
    id: 'app-m-2',
    topic: 'apps',
    years: [8, 9, 10],
    difficulty: 'standard',
    type: 'remove-code',
    outcome: 'CT5-SAF-01',
    language: 'JavaScript',
    prompt: 'A developer accidentally left a debugging line that logs the user\'s plain-text password to the browser console! Remove the security leak.',
    codeLines: [
      'function handleLogin(username, password) {',
      '  console.log("Attempting login for:", username);',
      '  console.log("DEBUG password:", password);',
      '  const hash = hashPassword(password);',
      '  return authenticate(username, hash);',
      '}'
    ],
    removeIndices: [2],
    hint: 'Never print or log raw passwords!',
    explanation: 'Logging plain-text passwords exposes credentials in browser logs and violates cybersecurity best practices.'
  },
  {
    id: 'app-m-3',
    topic: 'apps',
    years: [8, 9],
    difficulty: 'standard',
    type: 'mcq',
    outcome: 'CT5-OPL-01',
    prompt: 'Why do software developers break a large app into smaller **functions** or **code modules**?',
    options: [
      'To make the program harder to read',
      'To improve reusability, readability, testing, and team collaboration',
      'Because browsers only allow 5 lines of code per file',
      'To slow down the CPU'
    ],
    correctIndex: 1,
    hint: 'Think of modular design: each module performs a clear, discrete function.',
    explanation: 'Modular code is easier to debug, test independently, reuse across features, and divide among collaborators.'
  },
  {
    id: 'app-m-4',
    topic: 'apps',
    years: [8, 9, 10],
    difficulty: 'standard',
    type: 'add-code',
    outcome: 'CT5-DES-01',
    language: 'CSS',
    prompt: 'Add CSS inside `.card-grid` to display its children in a responsive CSS Grid with `display: grid;` and `gap: 16px;`.',
    starterCode: `.card-grid {\n  /* TODO: enable grid layout with a 16px gap */\n  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));\n}`,
    solutionCode: `.card-grid {\n  display: grid;\n  gap: 16px;\n  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));\n}`,
    requiredPatterns: [
      /display\s*:\s*grid\s*;/i,
      /gap\s*:\s*16px\s*;/i
    ],
    hint: 'Add `display: grid;` and `gap: 16px;` inside `.card-grid { ... }`.',
    explanation: '`display: grid;` combined with `gap` and `auto-fit` creates clean, responsive web app layouts.'
  },
  {
    id: 'app-a-1',
    topic: 'apps',
    years: [9, 10],
    difficulty: 'advanced',
    type: 'add-code',
    outcome: 'CT5-OPL-01',
    language: 'JavaScript',
    prompt: 'Complete the event handler so clicking `#save-btn` reads `#task-input.value`, trims whitespace, and only calls `addTask(text)` if `text` is not empty.',
    starterCode: `document.getElementById("save-btn").addEventListener("click", () => {\n  const text = document.getElementById("task-input").value.trim();\n  // TODO: if text is not empty, call addTask(text)\n});`,
    solutionCode: `document.getElementById("save-btn").addEventListener("click", () => {\n  const text = document.getElementById("task-input").value.trim();\n  if (text.length > 0) {\n    addTask(text);\n  }\n});`,
    requiredPatterns: [
      /if\s*\(\s*(text|text\.length\s*>\s*0|text\s*!==?\s*["']["'])\s*\)/,
      /addTask\s*\(\s*text\s*\)/
    ],
    hint: 'Use `if (text) { addTask(text); }` or `if (text.length > 0) { addTask(text); }`.',
    explanation: 'Validating non-empty user input before processing prevents blank entries and improves app reliability.'
  },
  {
    id: 'app-a-2',
    topic: 'apps',
    years: [9, 10],
    difficulty: 'advanced',
    type: 'remove-code',
    outcome: 'CT5-SAF-01',
    language: 'JavaScript',
    prompt: 'This comment renderer safely uses `textContent`, but a leftover `innerHTML` line introduces a Cross-Site Scripting (XSS) vulnerability. Remove the vulnerable line.',
    codeLines: [
      'function renderComment(userComment) {',
      '  const p = document.createElement("p");',
      '  p.innerHTML = userComment;',
      '  p.textContent = userComment;',
      '  document.getElementById("feed").appendChild(p);',
      '}'
    ],
    removeIndices: [2],
    hint: 'Which DOM property interprets raw HTML/script tags from user input?',
    explanation: 'Assigning untrusted user input to `innerHTML` allows attackers to inject malicious `<script>` tags (XSS). `textContent` safely renders plain text.'
  },
  {
    id: 'app-a-3',
    topic: 'apps',
    years: [10],
    difficulty: 'advanced',
    type: 'mcq',
    outcome: 'CT5-DPM-01',
    prompt: 'Which set of test cases best validates an app input field that accepts student ages from 12 to 18 (inclusive) using boundary value testing?',
    options: [
      'Only testing 15',
      'Testing 11 (just below), 12 (lower boundary), 15 (normal), 18 (upper boundary), and 19 (just above)',
      'Testing "hello" five times in a row',
      'Only testing 100 and 200'
    ],
    correctIndex: 1,
    hint: 'Boundary testing checks right on the edges and just outside them.',
    explanation: 'Testing boundary values (12, 18), just-outside values (11, 19), and a normal value (15) thoroughly verifies conditional logic.'
  },
  {
    id: 'app-a-4',
    topic: 'apps',
    years: [9, 10],
    difficulty: 'advanced',
    type: 'add-code',
    outcome: 'CT5-OPL-01',
    language: 'JavaScript',
    prompt: 'Create a `Task` class with a `constructor(title)` that sets `this.title = title` and `this.done = false`, plus a `complete()` method that sets `this.done = true`.',
    starterCode: `class Task {\n  constructor(title) {\n    this.title = title;\n    this.done = false;\n  }\n  // TODO: add complete() method\n}`,
    solutionCode: `class Task {\n  constructor(title) {\n    this.title = title;\n    this.done = false;\n  }\n  complete() {\n    this.done = true;\n  }\n}`,
    requiredPatterns: [
      /complete\s*\(\s*\)\s*\{/,
      /this\.done\s*=\s*true/
    ],
    hint: 'Add `complete() { this.done = true; }` inside the `Task` class.',
    explanation: 'Defining methods inside an OOP class lets app objects cleanly manage and update their own internal state.'
  }
];
