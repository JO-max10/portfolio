/* Edit these to show your own contact details. Empty values are hidden. */
export const CONFIG = {
  email: '',
  phone: '',
  linkedin: '',
  github: '',
};

export const NAV_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'work', label: 'Work' },
  { id: 'services', label: 'Services' },
  { id: 'contact', label: 'Contact' },
];

export const TERMINAL_LINES = [
  { type: 'cmd', text: 'const joMax = {' },
  { type: 'kv', key: '  name', val: '"Joshith K",' },
  { type: 'kv', key: '  alias', val: '"Jo-Max",' },
  { type: 'kv', key: '  role', val: '"Full-Stack Developer",' },
  { type: 'kv', key: '  stack', val: '["React", "Node", "Express", "MongoDB"],' },
  { type: 'kv', key: '  base', val: '"Kannur, Kerala",' },
  { type: 'kv', key: '  company', val: '"Esta Enterprises Pvt Ltd"' },
  { type: 'cmd', text: '};' },
];

export const SKILL_GROUPS = [
  {
    label: 'Frontend & UI',
    items: ['React.js', 'JavaScript', 'HTML5', 'CSS3', 'Tailwind CSS'],
  },
  {
    label: 'Backend & Database',
    items: ['Node.js', 'Express.js', 'MongoDB', 'REST APIs', 'CRUD Operations'],
  },
  {
    label: 'Tools & Craft',
    items: ['Git', 'GitHub', 'VS Code', 'Responsive Design'],
  },
];

export const SKILL_BARS = [
  { name: 'React.js & JavaScript', pct: 92 },
  { name: 'HTML5, CSS3 & Tailwind', pct: 94 },
  { name: 'Node.js & Express.js', pct: 86 },
  { name: 'MongoDB & REST APIs', pct: 85 },
];

export const PROJECTS = [
  {
    num: '01',
    title: 'Learning Management System',
    tag: 'Education',
    h1: 258,
    h2: 192,
    sum: 'Courses, students, enrollment and certificate management unified in one web platform.',
    stack: ['React.js', 'Node.js', 'Express.js', 'MongoDB'],
    pts: [
      'Developed an LMS application for managing courses and students.',
      'Worked on course management, student enrollment and certificate management.',
      'Implemented administrative features and course-related functionality.',
    ],
  },
  {
    num: '02',
    title: 'Customer Relationship Management',
    tag: 'Business',
    h1: 195,
    h2: 268,
    sum: 'Customer records, lead tracking, and day-to-day business workflows in a responsive interface.',
    stack: ['React.js', 'REST API', 'Node.js', 'MongoDB'],
    pts: [
      'Worked on a CRM application for managing customer-related information and business workflows.',
      'Focused on application functionality and user interface development.',
    ],
  },
  {
    num: '03',
    title: 'PayFlow',
    tag: 'Finance',
    h1: 184,
    h2: 324,
    sum: 'A personal money management web application deployed live on the web.',
    link: 'https://payflowsa.netlify.app/',
    stack: ['React.js', 'JavaScript', 'CSS3', 'Netlify'],
    pts: [
      'Developed a personal money management web application.',
      'Created a web-based platform for managing personal financial information.',
    ],
  },
  {
    num: '04',
    title: 'Human Resource Management System',
    tag: 'Business',
    h1: 278,
    h2: 210,
    sum: 'Modern HRM software engineered with clean UI flows and structured data operations.',
    stack: ['React.js', 'Tailwind CSS', 'Express.js', 'MongoDB'],
    pts: [
      'Developed an HRM software application.',
      'Worked on the user interface and application development.',
    ],
  },
  {
    num: '05',
    title: 'Smart Ecommerce',
    tag: 'Commerce',
    h1: 326,
    h2: 245,
    sum: 'A modern shopping storefront paired with product browsing and full cart logic.',
    stack: ['React.js', 'Node.js', 'MongoDB', 'REST API'],
    pts: [
      'Worked on an e-commerce web application.',
      'Focused on building a modern shopping interface and application functionality.',
    ],
  },
];

export const SERVICES = [
  {
    num: '01',
    title: 'Frontend & React Interfaces',
    desc: 'Responsive, high-contrast web interfaces crafted with React.js, modern JavaScript, and Tailwind CSS.',
    meta: 'React.js · Tailwind · Responsive UI',
  },
  {
    num: '02',
    title: 'Backend & REST APIs',
    desc: 'Reliable application logic, REST API integrations, and full CRUD workflows built with Node.js and Express.js.',
    meta: 'Node.js · Express.js · REST API',
  },
  {
    num: '03',
    title: 'Database Engineering',
    desc: 'Structured MongoDB collections, queries, and smooth data flow connecting your UI cleanly to storage.',
    meta: 'MongoDB · CRUD · Data Modeling',
  },
  {
    num: '04',
    title: 'Business Web Platforms',
    desc: 'End-to-end custom software like LMS, CRM, HRMS, finance trackers, and e-commerce storefronts.',
    meta: 'MERN Stack · End-to-End Delivery',
  },
];

export const EXPERIENCE_POINTS = [
  'Develop and maintain web applications.',
  'Build responsive user interfaces with modern frontend technologies.',
  'Develop application functionality and integrate REST APIs.',
  'Work with backend technologies and database operations.',
  'Help develop and improve business software solutions.',
];
