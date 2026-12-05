// ─────────────────────────────────────────────────────────────
//  Default site content. The admin app (flavian-portfolio-admin) saves edits to
//  Firestore, and src/lib/remoteContent.js applies them over these defaults when
//  the page loads. Anything not in Firestore uses the value here.
//  Anything marked TODO still needs a real value from you.
// ─────────────────────────────────────────────────────────────

export let profile = {
  name: 'Jumba Flavian',
  firstName: 'Flavian',
  role: 'Full Stack Developer',
  tagline: 'Laravel · Spring Boot · React',
  location: 'Nairobi, Kenya',
  timezone: 'Africa/Nairobi',
  email: 'flaviajumba@gmail.com',
  phone: '+254 728 676 940',
  whatsapp: '254728676940',
  linkedin: 'https://www.linkedin.com/in/flavian-jumba/',
  github: 'flavian-jumba',
  // TODO: drop a square headshot at public/images/flavian.jpg and set this to '/images/flavian.jpg'
  photo: '/images/flavian.jpg',
  cv: '', // TODO: optional — put your CV at public/Flavian-Jumba-CV.pdf and set '/Flavian-Jumba-CV.pdf'
  availability: 'Open for: Laravel, Spring Boot & React projects',
  currently: {
    title: 'Full Stack Developer',
    org: 'Freelance',
    place: 'Nairobi, Kenya',
  },
  photoTag: 'Self-taught · Nairobi',
}

export let hero = {
  headline: 'Real problems.',
  headlineMuted: 'Working software.',
  intro:
    "a self-taught full stack developer in Nairobi. I build the software people and businesses rely on every day — booking systems, tools that replace paperwork, and apps on Google Play. Mostly with Laravel, Spring Boot and React.",
  footnote: 'Nairobi, Kenya · Websites, mobile apps & business systems',
}

export let stats = [
  { value: '3+', label: 'Years building software' },
  { value: '16', label: 'Hubs running on a system I built' },
  { value: '9', label: 'Projects shipped — 3 on Google Play' },
]
export let statsQuote = 'I learned to code online. Now I build software people use every day.'

export let marquee = ['Laravel', 'Spring Boot', 'Filament', 'React', 'Livewire', 'Tailwind', 'React Native']

// TODO: read this in your own voice — change anything that doesn't sound like you,
// especially the quote, which is written in first person.
export let about = {
  heading: 'Self-taught.',
  headingMuted: 'Built one project at a time.',
  paragraphs: [
    "I didn't learn to code in a lecture hall. Most of what I know, I taught myself online — free courses on freeCodeCamp and Scrimba, documentation, and a lot of trial and error. ALX and Power Learn Project later gave that learning some structure.",
    "My first paid work was looking after a WordPress website for a healthcare consultancy in the US. From there I moved to React on a remote team, and then to full stack work with Laravel, Filament and Spring Boot — building the systems businesses run on.",
    'Today I build things people actually use: a system that tracks solar lanterns and payments across hubs in rural Kenya, an exam-prep site for nursing students, and apps on Google Play for traders, people looking for mental-health support, and anyone who needs a trusted fundi.',
    'Because I learned for free, I try to pay it forward — I teach young developers at Code Yetu.',
  ],
  quote: 'Nobody handed me a roadmap. I learned one tutorial, one bug and one project at a time — and that is still how I work.',
  journeyTitle: 'How I got here',
  journey: [
    { when: 'The start', title: 'Taught myself online', text: 'freeCodeCamp, Scrimba, docs and a lot of late-night practice.' },
    { when: 'Nov 2023', title: 'First paid work', text: 'Ran a WordPress website for a US healthcare consultancy, remotely.' },
    { when: '2024', title: 'Added structure', text: 'Front-end development with ALX and software engineering with Power Learn Project.' },
    { when: 'Sept 2024', title: 'React on a remote team', text: 'Shipped front-end features at Sand Technologies.' },
    { when: 'May 2025', title: 'Went full stack', text: 'Laravel and Filament systems at Osen Concepts — then Spring Boot.' },
    { when: '2026', title: 'Shipping products', text: 'StraviFX and NursingPrep Central, plus client apps on Google Play.' },
  ],
}

// Project images live in public/images/projects/.
// `image` is the card/cover image; `gallery` shows on the project page (click to enlarge).
// galleryType: 'phone' for tall mobile screenshots, 'browser' for desktop screenshots.
const P = '/images/projects/'

export let projects = [
  {
    slug: 'wepower-lanterns-management-system',
    title: 'WePower Lanterns Management System (WLMS)',
    client: 'WeTu · built with Bravin Mugangasia',
    category: 'Enterprise Software',
    date: '2026',
    location: 'Kenya · multiple hubs',
    featured: true,
    image: P + 'wlms-cover.webp',
    summary:
      'Hubs across Kenya were tracking solar lanterns, customers and payments on paper. WLMS puts all of it — stock, leases and M-Pesa payments — in one system that keeps working even when the internet doesn\'t.',
    stack: ['Spring Boot 3', 'Java 21', 'Angular 20', 'Electron', 'PostgreSQL', 'M-Pesa'],
    overview:
      'WLMS replaces paper record-keeping with one system for the whole lantern lifecycle — stock intake, customer assignment, payment collection and returns — across multiple distribution hubs. It has three parts: a Spring Boot REST API that is the single source of truth, an Angular web dashboard for operations staff, and an offline-first Electron desktop app at each hub that syncs to the API whenever there is a connection. Built together with Bravin Mugangasia.',
    highlights: [
      { title: 'Backend REST API', text: 'Spring Boot 3 on Java 21 with PostgreSQL, Flyway migrations, Redis rate limiting, JWT auth and role-based access, Swagger docs and a JUnit / Testcontainers test suite.' },
      { title: 'Payments & devices', text: 'M-Pesa (Kopokopo) payment webhooks with automatic reconciliation, plus integrations with lantern hardware providers for device telemetry.' },
      { title: 'Offline-first hub app', text: 'Electron + Angular on local SQLite with conflict-free sync to the central API, and USB RFID readers for fast lantern check-in and check-out.' },
      { title: 'Ops dashboard & deploy', text: 'Angular 20 + Material dashboard for inventory, leases, payments and reports; shipped to a VPS with Docker Compose and Caddy.' },
    ],
    galleryType: 'browser',
    gallery: [{ src: P + 'wlms-login.webp', caption: 'WePower lantern management — sign-in' }],
    links: [{ label: 'Live system', url: 'https://wlms.caneiq.cloud/' }],
  },
  {
    slug: 'erp-operations-management-system',
    title: 'WeTu ERP & Operations Platform',
    client: 'WeTu',
    category: 'Enterprise Software',
    date: 'Jan 2026',
    location: 'Nairobi, Kenya',
    featured: false,
    image: '',
    summary:
      'Sixteen hubs were running purchasing, stock and equipment on spreadsheets. This system gives them approvals, asset tracking and live numbers in one place.',
    stack: ['Laravel', 'Livewire', 'Alpine.js', 'Tailwind CSS', 'Filament v4'],
    overview:
      'Architected and developed a centralised Enterprise Resource Planning (ERP) system to digitise procurement, asset tracking and inventory management across 16 regional hubs, replacing manual workflows with automated data controls. Built on the TALL stack and Filament v4 with a modular architecture for high performance and real-time data synchronisation.',
    highlights: [
      { title: 'Procurement & requisition', text: 'Multi-level approval workflow for stock requests, budgeting and automated purchase-order generation.' },
      { title: 'Asset tracking', text: 'Full asset lifecycle module to monitor equipment distribution and maintenance across diverse locations.' },
      { title: 'Business analytics', text: 'Custom Filament dashboards with real-time visibility into hub performance, stock levels and expenditure trends.' },
    ],
    links: [],
  },
  {
    slug: 'stravifx',
    title: 'StraviFX — AI Chart Analysis',
    client: 'Own product',
    category: 'Mobile App · AI',
    date: '2026',
    location: 'Google Play',
    featured: true,
    image: P + 'stravi-cover.webp',
    summary:
      'Reading charts takes traders hours. With StraviFX they snap a photo of one and get a clear plan in seconds — where to enter, where to stop, and how much to risk.',
    stack: ['Android app', 'AI vision', 'Next.js', 'Supabase'],
    overview:
      'StraviFX is an AI chart-analysis app for forex, gold, crypto and stock traders. Traders photograph their screen or upload a screenshot from any platform, and the app reads the price action and lays out the whole trade before they risk a cent — with a companion Next.js + Supabase website. It holds a 4.7★ rating on Google Play.',
    highlights: [
      { title: 'Scan & read', text: 'Snap a monitor or upload a chart; the app explains market structure, trend, support and resistance in plain English.' },
      { title: 'Decide & plan', text: 'A clear buy / sell / stand-aside call with a confidence score, plus an execution ladder: entry, stop loss, TP1 and TP2 with pips and reward-to-risk.' },
      { title: 'Size & track', text: 'A position-size calculator turns balance and risk % into a lot size, and every setup is saved to a trading journal and followed to its outcome.' },
    ],
    galleryType: 'phone',
    gallery: [1, 2, 3, 4, 5].map((n) => ({ src: P + `stravi-${n}.webp`, caption: 'StraviFX on Google Play' })),
    links: [{ label: 'Get it on Google Play', url: 'https://play.google.com/store/apps/details?id=com.flavian.fxp' }],
  },
  {
    slug: 'nursingprep-central',
    title: 'NursingPrep Central',
    client: 'Own product',
    category: 'EdTech Platform',
    date: '2026',
    location: 'nursingprepcentral.com',
    featured: true,
    image: P + 'npc-cover.webp',
    summary:
      'Nursing students need a lot of practice before the TEAS, HESI and NCLEX® exams. This site gives them a free diagnostic, practice exams with explanations, and a study plan built around their exam date.',
    stack: ['Laravel', 'Vite', 'Payments', 'SEO'],
    overview:
      'NursingPrep Central helps nursing students prepare for the ATI TEAS 7, HESI A2, NCLEX-RN® and NCLEX-PN® with practice questions, tutored and timed exams, and written rationales. Students start with a free diagnostic that finds their weak areas, then follow a study plan built around their exam date.',
    highlights: [
      { title: 'Free diagnostic', text: 'A no-account, no-card quick diagnostic with rationales and a section-by-section score breakdown.' },
      { title: 'Three practice modes', text: 'Practice, tutor and timed exam modes over the same question bank, across every exam path.' },
      { title: 'Content that ranks', text: 'Study guides, cheat sheets, study plans and exam comparisons built as search-friendly content pages.' },
    ],
    galleryType: 'browser',
    gallery: [
      { src: P + 'npc-home.webp', caption: 'Home — free diagnostic' },
      { src: P + 'npc-teas.webp', caption: 'TEAS 7 exam prep' },
      { src: P + 'npc-hesi.webp', caption: 'HESI A2 exam prep' },
      { src: P + 'npc-licensure.webp', caption: 'NCLEX-RN® / NCLEX-PN® prep' },
      { src: P + 'npc-free-teas.webp', caption: 'Free TEAS 7 practice test' },
    ],
    links: [{ label: 'Visit the site', url: 'https://nursingprepcentral.com/' }],
  },
  {
    slug: 'bmc-africa',
    title: 'BMC Africa — Mental Wellness',
    client: 'Client project',
    category: 'Mobile App · Health',
    date: '2026',
    location: 'Google Play',
    featured: true,
    image: P + 'bmc-cover.webp',
    summary:
      'Looking for mental-health support can feel lonely. BMC puts a caring community, guided sessions, professionals to talk to and emergency help in one app.',
    stack: ['React Native', 'AI assistant', 'Messaging', 'Communities'],
    overview:
      'BMC is a mental health and wellness platform that helps people connect, find support, build healthy habits and reach mental-health resources in one place — combining community support, guided wellness tools, therapy-based resources, professional connections and BMC AI.',
    highlights: [
      { title: 'Community & messaging', text: 'Supportive communities, groups, stories and direct messages for people with shared experiences.' },
      { title: 'Guided wellness', text: 'Therapy and self-care sessions, podcasts, wellness tracking and a directory of professionals.' },
      { title: 'Help when it matters', text: 'An emergency/SOS flow with nearby hospitals, plus BMC AI for supportive, personalised guidance.' },
    ],
    galleryType: 'phone',
    gallery: [1, 2, 3, 4, 5, 6].map((n) => ({ src: P + `bmc-${n}.webp`, caption: 'BMC Africa on Google Play' })),
    links: [{ label: 'Get it on Google Play', url: 'https://play.google.com/store/apps/details?id=com.bmcwellbeing.app' }],
  },
  {
    slug: 'jagedo',
    title: 'JaGedo — Find Trusted Fundis',
    client: 'Collaboration',
    category: 'Mobile App · Marketplace',
    date: '2026',
    location: 'Google Play',
    featured: true,
    image: P + 'jagedo-cover.webp',
    summary:
      'Finding a fundi you can trust is hard. JaGedo connects people with plumbers, electricians, carpenters and other pros — and lets them pay with M-Pesa when the job is done.',
    stack: ['Mobile app', 'M-Pesa', 'OTP auth', 'Google sign-in'],
    overview:
      'JaGedo makes it easy to find trusted fundis and skilled professionals for home, business or personal projects. Customers browse providers, submit service requests, communicate with them, track each job from request to completion and pay with M-Pesa — all from one app. I built and collaborated on the app.',
    highlights: [
      { title: 'Accounts & sign-in', text: 'Sign up as a customer or provider with email or Kenyan phone number, OTP verification, password rules and Google sign-in.' },
      { title: 'Service requests', text: 'Submit job requests with requirements, get matched with qualified providers and track progress to completion.' },
      { title: 'Payments & updates', text: 'Pay for completed jobs with M-Pesa, with SMS and email notifications throughout.' },
    ],
    galleryType: 'phone',
    gallery: [1, 2, 3, 4].map((n) => ({ src: P + `jagedo-${n}.webp`, caption: 'JaGedo on Google Play' })),
    links: [{ label: 'Get it on Google Play', url: 'https://play.google.com/store/apps/details?id=com.jagedo.app' }],
  },
  {
    slug: 'sosa-cottages',
    title: 'Sosa Cottages — Hotel Management System',
    client: 'Client project',
    category: 'Web Application',
    date: 'Aug 2025',
    location: 'Nairobi, Kenya',
    featured: true,
    image: P + 'sosa-cover.webp',
    summary:
      'Sosa Cottages needed one place to run bookings. Staff manage cottages, bookings and menus from an admin panel, and guests browse and book online.',
    stack: ['Laravel', 'Filament', 'REST API', 'React'],
    overview:
      "Built with PHP's Laravel framework and Filament for a modern, user-friendly admin. RESTful APIs handle secure authentication and feed cottage listings to a separate guest-facing frontend, where visitors filter by price and capacity and book their stay.",
    highlights: [
      { title: 'Booking engine', text: 'Cottage and conference bookings with check-in/out, guest counts, totals and payment status.' },
      { title: 'Admin dashboard', text: 'Filament panels for cottages, galleries, activities, testimonials, restaurant menus and settings.' },
      { title: 'Guest website', text: 'A public site with search, sorting, price and capacity filters, featured cottages and "Book now".' },
    ],
    galleryType: 'browser',
    gallery: [
      { src: P + 'sosa-site-cottages.webp', caption: 'Guest site — cottage listings with filters' },
      { src: P + 'sosa-admin-bookings.webp', caption: 'Admin — cottage bookings (guest details blurred)' },
      { src: P + 'sosa-admin-cottage.webp', caption: 'Admin — cottage detail' },
    ],
    links: [
      { label: 'Demo video', url: '' }, // TODO
      { label: 'Backend', url: '' }, // TODO
      { label: 'Frontend', url: '' }, // TODO
    ],
  },
  {
    slug: 'job-listing-website',
    title: 'Job Listing Website',
    client: 'Client project',
    category: 'Web Application',
    date: 'Sept 2025',
    location: 'Nairobi, Kenya',
    featured: false,
    image: '',
    summary:
      'A job board where employers post roles and job seekers search, filter and apply — with both sides tracking applications in one place.',
    stack: ['Laravel', 'Filament', 'Tailwind CSS'],
    overview:
      'A comprehensive job listing platform that connects job seekers with potential employers and streamlines the recruitment process, built on Laravel and Filament for a robust, scalable backend.',
    highlights: [
      { title: 'Job posting', text: 'Employers create and manage listings from a Filament panel.' },
      { title: 'Applications', text: 'Application tracking and management for both sides.' },
      { title: 'Search & filters', text: 'Advanced filters so seekers find the right role fast.' },
    ],
    links: [{ label: 'View project', url: '' }], // TODO
  },
  {
    slug: 'ecommerce-api',
    title: 'E-commerce API',
    client: 'Personal project',
    category: 'Backend / API',
    date: 'June 2025',
    location: 'Nairobi, Kenya',
    featured: false,
    image: '',
    summary:
      'The engine behind an online shop: sign-in, product listings and a shopping cart, ready to plug into any website or app.',
    stack: ['Laravel', 'Sanctum', 'MySQL', 'REST API'],
    overview:
      'An E-commerce API for product management, built in Laravel and designed to plug into any frontend or third-party service.',
    highlights: [
      { title: 'Authentication', text: 'Token-based user authentication.' },
      { title: 'Catalogue & cart', text: 'Product listings and shopping-cart management endpoints.' },
      { title: 'Integrable', text: 'Designed for easy integration with any front-end or third-party service.' },
    ],
    links: [{ label: 'View project', url: '' }], // TODO
  },
]

export let stack = [
  { title: 'Backend', tools: [{ name: 'Laravel', note: 'PHP framework' }, { name: 'PHP', note: 'Language' }, { name: 'Java', note: 'Language' }, { name: 'Spring Boot', note: 'Java framework' }, { name: 'Filament', note: 'Admin panels' }, { name: 'Eloquent ORM', note: 'Data layer' }, { name: 'Blade', note: 'Templating' }] },
  { title: 'Frontend UI', tools: [{ name: 'React', note: 'UI library' }, { name: 'Tailwind CSS', note: 'Styling' }, { name: 'Alpine.js', note: 'Light interactivity' }, { name: 'JavaScript', note: 'Language' }, { name: 'HTML5 / CSS', note: 'Foundations' }] },
  { title: 'Realtime & reactive', tools: [{ name: 'Livewire', note: 'Reactive Laravel' }, { name: 'Laravel Echo', note: 'Broadcasting' }, { name: 'Pusher', note: 'WebSockets' }, { name: 'Firebase', note: 'Realtime DB' }] },
  { title: 'Data', tools: [{ name: 'MySQL', note: 'Relational database' }, { name: 'Redis', note: 'Cache & queues' }, { name: 'Migrations', note: 'Schema' }, { name: 'Query optimisation', note: 'Performance' }] },
  { title: 'APIs & auth', tools: [{ name: 'REST APIs', note: 'API resources' }, { name: 'Sanctum', note: 'Token auth' }, { name: 'Passport', note: 'OAuth2' }, { name: 'Policies & gates', note: 'Authorisation' }] },
  { title: 'DevOps & payments', tools: [{ name: 'Docker', note: 'Containers' }, { name: 'GitHub Actions', note: 'CI/CD' }, { name: 'Forge / Envoyer', note: 'Deployment' }, { name: 'Stripe / PayPal', note: 'Payments' }, { name: 'M-Pesa', note: 'Mobile money' }] },
]

export let recentBuild = {
  eyebrow: 'A recent build',
  heading: 'From spreadsheets',
  headingMuted: 'to one live system.',
  text:
    'At WeTu, 16 hubs were running purchasing, stock and equipment on spreadsheets and paper. I built one system for all of it: requests get approved in the app, every asset is tracked, and managers see live numbers. Built with Laravel and Filament.',
  metrics: [
    { value: '16', label: 'Regional hubs' },
    { value: '3', label: 'Core modules' },
    { value: 'Live', label: 'Dashboards' },
  ],
  slug: 'erp-operations-management-system',
}

export let experience = [
  {
    period: 'May 2025 — Nov 2026',
    place: 'Nairobi, Kenya · Hybrid',
    role: 'Full Stack Developer',
    org: 'Osen Concepts',
    points: [
      'Develop and maintain web applications using the Laravel framework.',
      'Build interfaces and admin dashboards with Filament.',
      'Collaborate with cross-functional teams to define, design and ship new features.',
      'Optimise application performance and front-end responsiveness.',
    ],
    skills: ['React', 'Laravel', 'Filament', 'UI & UX'],
  },
  {
    period: 'Sept 2024 — June 2025',
    place: 'New York, USA · Remote',
    role: 'Front End Web Developer',
    org: 'Sand Technologies',
    points: [
      'Delivered multiple responsive front-end features in React.js, HTML, CSS and JavaScript.',
      'Worked with back-end engineers in an agile team to integrate APIs seamlessly.',
      'Took part in code reviews and sprint planning.',
      'Reduced page load times through code optimisation and modern best practices.',
    ],
    skills: ['React', 'Web design', 'Front end'],
  },
  {
    period: 'Nov 2023 — May 2024',
    place: 'North Carolina, USA · Remote',
    role: 'Front End Developer',
    org: 'Triangle Health Care Consulting Inc',
    points: [
      'Managed and customised the company WordPress website.',
      'Designed and modified reports; maintained and improved Nursing Scorecards.',
      'Collected, trended and analysed nursing and infection-control measures.',
    ],
    skills: ['WordPress', 'UI/UX', 'Advanced Excel'],
  },
]

export let community = {
  heading: 'I learned for free.',
  headingMuted: 'So I give it back.',
  intro: 'Teaching young people to code, and helping women entrepreneurs grow their businesses.',
  items: [
    {
      tag: 'Jan 2025 — Present · Nairobi',
      title: 'Tutor & Trainer',
      org: 'Code Yetu',
      image: '/images/community/code-yetu.webp',
      imageAlt: 'Flavian with the Code Yetu team and students',
      text: 'Teaching and mentoring young tech enthusiasts, sharing a love for coding and empowering the next generation through technology education.',
    },
    {
      tag: 'Jan 2024 — Aug 2025 · Siaya & Busia',
      title: 'Community Mobiliser & Trainer',
      org: 'Footprints of Hope',
      image: '/images/community/footprints-of-hope.webp',
      imageAlt: 'Footprints of Hope community outreach session',
      text: 'Identified and supported aspiring women entrepreneurs, delivered financial-literacy training, and maintained and developed the organisation’s website.',
    },
  ],
}

// Certificate badges shown in the hero and on credential cards.
// `logo` images live in public/images/badges/. Without a logo, a monogram badge is drawn instead.
//   fit: 'contain' = logo sits inside the circle with padding, 'cover' = logo fills the circle
export let badges = {
  alx: { name: 'ALX Africa', logo: '/images/badges/alx.png', fit: 'contain', pad: '20%', bg: '#ffffff', ring: '#0b1d4d', mono: 'ALX', fg: '#fff' },
  plp: { name: 'PLP Africa', logo: '/images/badges/plp.png', fit: 'contain', pad: '22%', bg: '#ffffff', ring: '#c2185b', mono: 'PLP', fg: '#fff' },
  fcc: { name: 'freeCodeCamp', logo: '/images/badges/freecodecamp.png', fit: 'cover', bg: '#0a0a23', ring: '#0a0a23', mono: '{ }', fg: '#fff' },
  scrimba: { name: 'Scrimba', logo: '/images/badges/scrimba.png', fit: 'cover', bg: '#4b4f8f', ring: '#5b4fc4', mono: 'S', fg: '#ffffff' },
  // kind: 'school' = shown as "studied at" rather than "certified by"
  kca: { name: 'KCA University', kind: 'school', logo: '/images/badges/kca.png', fit: 'contain', pad: '16%', bg: '#ffffff', ring: '#0b2a5b', mono: 'KCA', fg: '#fff' },
}
export let heroBadges = ['kca', 'alx', 'plp', 'fcc', 'scrimba']

// TODO: fill in the exact course names + verify links for freeCodeCamp and Scrimba
export let credentials = [
  // TODO: add your KCA programme dates and exact course name
  { badge: 'kca', issuer: 'KCA University', date: 'Ongoing', title: 'Information Technology', detail: 'University studies in Information Technology.', url: '' },
  { badge: 'alx', issuer: 'ALX Africa', date: 'Mar — Nov 2024', title: 'Front End Web Development', detail: 'UI & UX, responsive design, API integration and consumption.', url: '' },
  { badge: 'plp', issuer: 'PLP Africa', date: 'May 2024 — Jan 2025', title: 'Software Engineering', detail: 'Python, web technologies, databases and soft skills, specialising in web development.', url: '' },
  { badge: 'fcc', issuer: 'freeCodeCamp', date: 'Certified', title: 'freeCodeCamp Certification', detail: 'Project-based certification coursework, including Java programming.', url: '' },
  { badge: 'scrimba', issuer: 'Scrimba', date: 'Certified', title: 'Scrimba Certification', detail: 'Interactive, project-based frontend development course.', url: '' },
  { issuer: 'Emobilis', date: 'Current', title: 'Full Stack Web Development', detail: 'HTML, CSS, JavaScript, Django, REST APIs and M-Pesa payment integration.', url: '' },
  { issuer: 'Strathmore University · CIPIT', date: 'Aug — Oct 2025', title: 'Data Protection Course', detail: 'Kenyan data-protection law and Article 34 of the Constitution in practice.', url: '' },
]

export let services = [
  { title: 'Business systems', text: 'Admin panels, booking systems and ERPs that replace spreadsheets and paperwork. Usually Laravel + Filament, or Spring Boot.' },
  { title: 'Websites & web apps', text: 'Fast, easy-to-use websites and web apps in React or Laravel, connected to the data you already have.' },
  { title: 'Mobile apps & payments', text: 'Android apps people actually download — with sign-in, notifications and M-Pesa or card payments.' },
]

export let contact = {
  eyebrow: 'Open to meaningful work',
  heading: 'You think it',
  headingMuted: 'I build it!',
  text: "Tell me what's slowing you down. I'll tell you honestly whether software can help — and build it with you if it can.",
}

// "Ask my AI" — the visitor-facing text. Model, limits and instructions live in the admin
// app's AI tab (Firestore admin/ai), which also edits this.
export let askAi = {
  enabled: true,
  welcome: "Ask anything about Flavian's work, skills or story. Answers come only from this portfolio.",
  suggestions: [
    'How did Flavian learn to code?',
    'What has he built with M-Pesa?',
    'Has he worked with Spring Boot?',
    'Which of his apps are live on Google Play?',
  ],
  placeholder: "e.g. What's the biggest system he has built?",
  fitHint:
    "Hiring? Paste a job description and get an honest, evidence-based match against Flavian's real projects — including the gaps.",
}

// ── Live content from Firestore ────────────────────────────────
// Every export above can be replaced by a Firestore doc of the same name (site/{name}),
// and `projects` by the published docs in the projects collection. ES module bindings
// are live, so components that import these names read the new values on their next render.

const defaults = {
  profile, hero, stats, statsQuote, marquee, about, projects, stack, recentBuild,
  experience, community, badges, heroBadges, credentials, services, contact, askAi,
}

export const CONTENT_KEYS = Object.keys(defaults)

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)

// Objects are merged over the default so a field added here later still has a value;
// lists and text replace the default outright.
function pick(key, remote) {
  const base = defaults[key]
  if (!(key in remote) || remote[key] == null) return base
  const value = remote[key]
  if (isPlainObject(base) && isPlainObject(value)) return { ...base, ...value }
  if (Array.isArray(base) !== Array.isArray(value) || typeof base !== typeof value) return base
  return value
}

/** Applies remote content over the defaults. Call with {} to go back to the defaults. */
export function applyContent(remote = {}) {
  profile = pick('profile', remote)
  hero = pick('hero', remote)
  stats = pick('stats', remote)
  statsQuote = pick('statsQuote', remote)
  marquee = pick('marquee', remote)
  about = pick('about', remote)
  projects = pick('projects', remote)
  stack = pick('stack', remote)
  recentBuild = pick('recentBuild', remote)
  experience = pick('experience', remote)
  community = pick('community', remote)
  badges = pick('badges', remote)
  heroBadges = pick('heroBadges', remote).filter((id) => badges[id])
  credentials = pick('credentials', remote)
  services = pick('services', remote)
  contact = pick('contact', remote)
  askAi = pick('askAi', remote)
}

/** The built-in defaults, used by the Firestore seed script. */
export const defaultContent = defaults
