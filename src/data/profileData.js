export const PROFILE = {
  brand: 'SHREYASH',
  name: 'SHREYASH',
  firstName: 'SHREYASH',
  lastName: '',
  initials: 'SH',
  kicker: 'COMPUTER SCIENCE & ENGINEERING · 3RD YEAR',
  tagline: '',
  bio: 'I am a student seeking to learn more things for my future career in software development.',
  learningLabel: 'CURRENTLY LEARNING',
  learningTitle: 'Building with code',
  coreSkillsList: ['Python', 'C', 'C++', 'HTML', 'CSS', 'JavaScript'],
  location: 'Shivamogga, Karnataka, India',
  timezone: 'IST (UTC+5:30)',
  email: 'shreyumurthy07@gmail.com',
  college: 'PESITM, Shivamogga',
  availabilityNote: 'Open to internships, campus collaborations, and freelance web projects.',
  portrait: '/src/assets/images/hero_portrait_studio_1798358361821.jpg',
  portraitAlt: 'Studio portrait',
  metrics: [],
  aboutHighlights: [
    {
      label: 'Focus',
      value: 'Programming & modern web development',
    },
    {
      label: 'Education',
      value: 'B.E. CSE (3rd Year), PESITM Shivamogga',
    },
    {
      label: 'Languages',
      value: 'C, C++, Python, JavaScript, HTML, CSS',
    },
  ],
  socials: [
    {
      label: 'GitHub',
      handle: 'github.com/shreyumurthy07-svg',
      href: 'https://github.com/shreyumurthy07-svg',
    },
    { label: 'LinkedIn', handle: 'linkedin.com/in/shreyash', href: 'https://linkedin.com' },
    { label: 'Email', handle: 'shreyumurthy07@gmail.com', href: 'mailto:shreyumurthy07@gmail.com' },
  ],
};

export const SKILLS = [
  {
    id: 'python',
    name: 'Python',
    group: 'Core',
    level: 'Primary Language',
    description: 'Writing clean scripts, solving data structures & algorithms problems, and building small automation utilities.',
    usedIn: 'Problem solving, mini-projects & scripting',
  },
  {
    id: 'c',
    name: 'C',
    group: 'Core',
    level: 'Core Language',
    description: 'Building strong programming foundations with pointers, memory concepts, arrays, and structured procedural logic.',
    usedIn: 'Data structures labs & systems fundamentals',
  },
  {
    id: 'cpp',
    name: 'C++',
    group: 'Core',
    level: 'Core Language',
    description: 'Applying object-oriented programming, STL containers, and efficient algorithms for structured problem solving.',
    usedIn: 'OOP coursework & coding practice',
  },
  {
    id: 'html',
    name: 'HTML',
    group: 'Core',
    level: 'Semantic Markup',
    description: 'Structuring accessible, SEO-friendly pages with proper landmarks, headings, forms, and metadata.',
    usedIn: 'Portfolio site & academic web labs',
  },
  {
    id: 'css',
    name: 'CSS',
    group: 'Core',
    level: 'Responsive Layout',
    description: 'Crafting modern minimalist interfaces using Flexbox, Grid, custom properties, transitions, and dual-theme styling.',
    usedIn: 'Dark/light themes & mobile-first layouts',
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    group: 'Core',
    level: 'Interactive Logic',
    description: 'Adding client-side interactivity, DOM updates, form validation, local storage persistence, and smooth UI flows.',
    usedIn: 'Interactive blog, filters & calculators',
  },
  {
    id: 'dsa',
    name: 'DSA',
    group: 'Learning Next',
    level: 'Expanding',
    description: 'Practicing arrays, linked lists, stacks, queues, trees, graphs, recursion, and dynamic programming patterns systematically.',
    usedIn: 'Weekly coding practice',
  },
  {
    id: 'python-expanding',
    name: 'Python',
    group: 'Learning Next',
    level: 'Expanding',
    description: 'Deepening scripting, automation utilities, clean modular functions, and algorithmic problem solving in Python.',
    usedIn: 'Mini-projects & DSA practice',
  },
  {
    id: 'mysql',
    name: 'MySQL',
    group: 'Learning Next',
    level: 'Expanding',
    description: 'Designing normalized relational schemas, writing joins, subqueries, and indexing queries for coursework and projects.',
    usedIn: 'DBMS semester project',
  },
];

export const PROJECTS = [
  {
    id: 'krushi',
    title: 'Krushi',
    subtitle: 'Smart agriculture platform for crop guidance, weather planning, and market insights',
    category: 'Web Dev',
    year: '2026',
    role: 'Full-Stack & UI Developer',
    duration: 'Featured Project',
    image: '/src/assets/images/project_krushi_1798360688960.jpg',
    imageAlt: 'Modern precision agriculture field at dawn with a glowing soil-moisture sensor node',
    featured: true,
    summary:
      'A practical smart-farming web platform designed to support growers with soil-aware crop suggestions, seasonal weather guidance, market price tracking, and simple resource planning in an accessible interface.',
    challenge:
      'Farmers often rely on fragmented advisories and cluttered tools that are difficult to read outdoors or navigate on mobile devices.',
    architecture:
      'Built with semantic HTML/CSS and interactive JavaScript views backed by structured Python processing logic and MySQL tables for crop profiles, soil parameters, and seasonal logs.',
    outcomes: [
      { label: 'Core modules', value: '04' },
      { label: 'Data backend', value: 'MySQL' },
      { label: 'Interface layout', value: 'Mobile-first' },
    ],
    stack: ['HTML', 'CSS', 'JavaScript', 'Python', 'MySQL'],
    liveUrl: '#projects',
    repoUrl: 'https://github.com',
  },
  {
    id: 'hospital-management',
    title: 'Hospital Management',
    subtitle: 'Unified patient records, doctor scheduling, ward allocation, and billing workflows',
    category: 'UI / Systems',
    year: '2025',
    role: 'Backend & Systems Developer',
    duration: '4 weeks',
    image: '/src/assets/images/project_hospital_mgmt_1798360688741.jpg',
    imageAlt: 'Calm modern minimalist hospital reception and clinical workstation desk at dusk',
    summary:
      'A structured hospital administration system built to manage patient intake, doctor appointments, room availability, prescriptions, and discharge billing from one reliable console.',
    challenge:
      'Paper logs and disconnected spreadsheets slow down reception desks and increase the risk of duplicate records or scheduling conflicts.',
    architecture:
      'Modeled around normalized MySQL relations for patients, doctors, and wards, paired with modular C++ record-handling routines and a clean HTML/CSS front desk view.',
    outcomes: [
      { label: 'Workflows covered', value: '05' },
      { label: 'Storage engine', value: 'MySQL' },
      { label: 'Record lookup', value: 'Instant' },
    ],
    stack: ['C++', 'MySQL', 'HTML', 'CSS'],
    liveUrl: '#projects',
    repoUrl: 'https://github.com',
  },
  {
    id: 'ai-vs-ai-agent',
    title: 'AI vs AI Agent',
    subtitle: 'Autonomous agent arena comparing strategies turn-by-turn with live scoring',
    category: 'Python',
    year: '2026',
    role: 'Creator & Algorithm Developer',
    duration: '3 weeks',
    image: '/src/assets/images/project_ai_vs_ai_1798360686553.jpg',
    imageAlt: 'Two minimalist dark glass geometric sculptures glowing sky-blue and violet across a matte obsidian grid',
    summary:
      'An interactive simulation where two autonomous AI agents compete under shared rules, logging every decision step, heuristic score, and win-rate comparison across repeated matches.',
    challenge:
      'Evaluating competing decision strategies by hand makes it hard to spot edge cases, loops, or subtle trade-offs between speed and accuracy.',
    architecture:
      'Implemented in Python using clean state-space search, DSA structures for move trees and history replay, and a lightweight browser visualizer for inspecting match rounds.',
    outcomes: [
      { label: 'Agent modes', value: '02' },
      { label: 'Evaluation', value: 'Turn-by-turn' },
      { label: 'Core engine', value: 'Python' },
    ],
    stack: ['Python', 'DSA', 'JavaScript'],
    liveUrl: '#projects',
    repoUrl: 'https://github.com',
  },
  {
    id: 'student-management',
    title: 'Student Management',
    subtitle: 'Academic database system for profiles, attendance tracking, and semester grades',
    category: 'Web Dev',
    year: '2025',
    role: 'Full-Stack Student Developer',
    duration: '3 weeks',
    image: '/src/assets/images/project_student_mgmt_1798360741592.jpg',
    imageAlt: 'Minimalist university study desk with closed matte-black laptop and notebook under soft blue lamp glow',
    summary:
      'A streamlined academic records application for adding, updating, searching, and summarizing student profiles, daily attendance percentages, and semester marks with reliable validation.',
    challenge:
      'Tracking attendance thresholds and internal assessment scores across multiple classes manually is time-consuming and prone to calculation errors.',
    architecture:
      'Combines clean CRUD workflows in Python and MySQL with responsive HTML/CSS tables and JavaScript filtering for fast lookup by roll number, name, or semester.',
    outcomes: [
      { label: 'CRUD workflows', value: 'Complete' },
      { label: 'Database', value: 'MySQL' },
      { label: 'Search speed', value: 'Instant' },
    ],
    stack: ['Python', 'MySQL', 'HTML', 'CSS', 'JavaScript'],
    liveUrl: '#projects',
    repoUrl: 'https://github.com',
  },
];

export const EDUCATION = [
  {
    id: 'edu-pesitm',
    degree: 'B.E. in Computer Science & Engineering',
    institution: 'PES Institute of Technology and Management (PESITM)',
    location: 'Shivamogga, Karnataka',
    period: '2024 — 2028 (Expected)',
    badge: '3rd Year · Current',
    details:
      'Building strong fundamentals in software engineering, data structures, operating systems, database management, and modern web development.',
    coursework: ['Data Structures & Algorithms', 'Object-Oriented Programming', 'Database Management Systems', 'Operating Systems', 'Computer Networks', 'Web Technologies'],
  },
  {
    id: 'edu-puc',
    degree: 'Pre-University Course (PUC — Science, PCMB)',
    institution: 'Karnataka Pre-University Board',
    location: 'Shivamogga, Karnataka',
    period: '2022 — 2024',
    details:
      'Focused on Physics, Chemistry, Mathematics, and Biology, developing strong analytical thinking and scientific problem solving.',
    coursework: ['Physics', 'Chemistry', 'Mathematics', 'Biology'],
  },
];

export const EXPERIENCE = [
  {
    id: 'exp-campus-dev',
    role: 'Independent Web Developer & Student Builder',
    company: 'Self-Directed Projects',
    location: 'Shivamogga, India',
    period: '2025 — Present',
    summary:
      'Designing and coding responsive portfolio sites, study utilities, and interactive UI experiments to strengthen full-stack engineering skills.',
    highlights: [
      'Built this responsive portfolio featuring dark/light theming, SEO structured data, downloadable resume, and interactive project showcases.',
      'Created Python automation scripts and CLI planners to streamline semester lab assignments and DSA revision tracking.',
      'Practicing clean Git workflows, accessibility basics, and semantic HTML/CSS architecture on every project.',
    ],
    stack: ['Python', 'HTML', 'CSS', 'JavaScript', 'jQuery'],
  },
  {
    id: 'exp-labs',
    role: 'Academic Team Member — CSE Mini-Projects',
    company: 'PESITM, Shivamogga',
    location: 'Shivamogga, India',
    period: '2024 — Present',
    summary:
      'Collaborating with classmates on database labs, programming workshops, and responsive interface prototypes.',
    highlights: [
      'Implemented frontend views and client-side search logic for student notes index prototypes.',
      'Consistently practiced debugging, algorithm tracing, and clear documentation across semester assignments.',
    ],
    stack: ['Python', 'HTML', 'CSS', 'SQL'],
  },
];

export const CAPABILITIES = [
  {
    id: 'cap-core',
    title: 'Core Languages & Web',
    description: 'Daily foundation for building structured pages, logic, and problem-solving scripts.',
    items: ['C', 'C++', 'Python', 'HTML5', 'CSS3', 'JavaScript (ES6+)'],
  },
  {
    id: 'cap-modern',
    title: 'Modern Tooling & UI',
    description: 'Growing workflow for interactive web apps, jQuery utilities, and dual-theme visual systems.',
    items: ['jQuery', 'Tailwind CSS', 'Responsive Design', 'Git & GitHub', 'UI Accessibility'],
  },
  {
    id: 'cap-cs',
    title: 'Computer Science Foundations',
    description: 'Core engineering topics studied through 3rd-year coursework and practice.',
    items: ['Data Structures & Algorithms', 'OOP Concepts', 'DBMS & MySQL', 'Operating Systems'],
  },
  {
    id: 'cap-seo',
    title: 'Quality & Discoverability',
    description: 'Practical attention to speed, search visibility, and clean maintainability.',
    items: ['Semantic Markup', 'SEO & OpenGraph', 'Schema.org JSON-LD', 'Automated Unit Testing'],
  },
];

export const BLOG_POSTS = [
  {
    id: 'learning-web-dev-3rd-year',
    slug: 'building-real-projects-in-3rd-year-cse',
    title: 'Why Building Real Projects Beats Watching Endless Tutorials',
    excerpt:
      'How shifting from passive video courses to shipping small, complete projects with Python, HTML, CSS, and JavaScript finally made concepts click.',
    category: 'Learning',
    publishedAt: 'November 18, 2026',
    isoDate: '2026-11-18',
    image: '/src/assets/images/blog_minimal_architecture_1798358364870.jpg',
    imageAlt: 'Calm minimalist concrete study room with a laptop on a light wooden desk illuminated by afternoon sunlight',
    visualMotif: 'light-beam',
    initialLikes: 48,
    sections: [
      {
        paragraphs: [
          'For my first two years of engineering, it was tempting to jump from one playlist to the next thinking I needed to memorize every syntax rule before starting a real project. Every time I opened a blank editor, I froze.',
          'Things changed the moment I picked one small outcome—like a clean personal site or a Python task tracker—and figured out only the next obstacle in front of me. Reading docs while solving a real bug sticks ten times better than taking passive notes.',
        ],
      },
      {
        heading: 'A simple loop that actually works',
        paragraphs: [
          'Keep scope tiny enough to finish in a weekend, deploy or share it once the core flow works, and write down one short lesson you learned. Repeating that loop builds real confidence much faster than trying to build everything at once.',
        ],
        callout: {
          title: 'Takeaway for fellow students',
          body: 'One finished, responsive project you can explain line by line is worth far more than ten half-finished tutorial clones.',
        },
      },
    ],
  },
  {
    id: 'clean-python-scripts',
    slug: 'writing-readable-python-for-problem-solving',
    title: 'Writing Clean, Readable Python for Everyday Problem Solving',
    excerpt:
      'Small habits—clear variable names, pure helper functions, and simple edge-case checks—that make Python code easier to debug under exam pressure.',
    category: 'Python',
    publishedAt: 'October 09, 2026',
    isoDate: '2026-10-09',
    visualMotif: 'matrix-node',
    initialLikes: 37,
    sections: [
      {
        paragraphs: [
          'When solving coding exercises or writing quick automation scripts, clever one-liners feel impressive for five minutes and unreadable two weeks later. Clear structure always wins.',
        ],
        codeSnippet: {
          language: 'python',
          caption: 'Filtering upcoming assignments cleanly',
          code: `def pending_high_priority(tasks):
    return sorted(
        [t for t in tasks if not t["done"] and t["priority"] == "high"],
        key=lambda item: item["due_date"],
    )`,
        },
      },
      {
        paragraphs: [
          'Breaking input reading, transformation, and output printing into separate functions makes testing edge cases like empty lists effortless.',
        ],
      },
    ],
  },
  {
    id: 'dark-mode-design-notes',
    slug: 'crafting-calm-dark-mode-palettes',
    title: 'How to Build a Calm Dark Mode Without Harsh Neon Glow',
    excerpt:
      'Notes from designing a midnight-navy portfolio palette paired with soft sky-blue and periwinkle accents that stays readable day and night.',
    category: 'Design',
    publishedAt: 'September 04, 2026',
    isoDate: '2026-09-04',
    visualMotif: 'layer-stack',
    initialLikes: 42,
    sections: [
      {
        paragraphs: [
          'Pure black backgrounds with ultra-bright electric borders tire your eyes quickly. Stepping the canvas slightly up into deep midnight navy (#090C15) and using soft sky-blue-to-periwinkle accents creates contrast that feels futuristic without straining readability.',
          'Always test your light mode switch too: wiring Tailwind v4 with a class-based dark variant prevents mismatched white cards from leaking into dark screens.',
        ],
      },
    ],
  },
  {
    id: 'js-dom-localstorage',
    slug: 'interactive-web-pages-with-vanilla-javascript',
    title: 'Making Static Pages Interactive with JavaScript & LocalStorage',
    excerpt:
      'How theme toggles, search bars, saved bookmarks, and draft forms work seamlessly in the browser without needing a backend server right away.',
    category: 'Web Dev',
    publishedAt: 'July 22, 2026',
    isoDate: '2026-07-22',
    visualMotif: 'signal-wave',
    initialLikes: 29,
    sections: [
      {
        paragraphs: [
          'Before jumping straight into complex cloud databases, mastering client-side state gives you total clarity over how web apps respond to user input. Saving a theme choice or bookmarked article in localStorage instantly elevates a portfolio from a static brochure into a useful tool.',
        ],
      },
    ],
  },
];

export const INITIAL_COMMENTS = [
  {
    id: 'seed-c-1',
    postId: 'learning-web-dev-3rd-year',
    author: 'Karthik Hegde',
    body: 'Completely agree—building small real tools helped me understand JavaScript way faster than tutorials ever did.',
    createdAt: 'November 20, 2026',
  },
];
