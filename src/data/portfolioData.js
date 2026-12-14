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
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
];

export const TYPED_PHRASES = [
  'responsive React interfaces',
  'REST APIs with Node and Express',
  'MongoDB-backed applications',
  'full-stack products from Kannur',
];

export const SKILLS = [
  { g: 'Frontend', items: ['HTML5', 'CSS3', 'JavaScript', 'React.js', 'Tailwind CSS'] },
  { g: 'Backend', items: ['Node.js', 'Express.js'] },
  { g: 'Database', items: ['MongoDB'] },
  { g: 'Tools', items: ['Git', 'GitHub', 'VS Code'] },
  { g: 'Practice', items: ['REST API integration', 'CRUD operations', 'Responsive web design'] },
];

export const PROJECTS = [
  {
    title: 'Learning Management System',
    tag: 'Education',
    sum: 'Courses, students, enrollment and certificates in one system.',
    pts: [
      'Developed an LMS application for managing courses and students.',
      'Worked on course management, student enrollment and certificate management.',
      'Implemented administrative features and course-related functionality.',
    ],
  },
  {
    title: 'Customer Relationship Management',
    tag: 'Business',
    sum: 'Customer information and business workflows in one application.',
    pts: [
      'Worked on a CRM application for managing customer-related information and business workflows.',
      'Focused on application functionality and user interface development.',
    ],
  },
  {
    title: 'PayFlow',
    tag: 'Finance',
    sum: 'A personal money management web app, live on the web.',
    link: 'https://payflowsa.netlify.app/',
    pts: [
      'Developed a personal money management web application.',
      'Created a web-based platform for managing personal financial information.',
    ],
  },
  {
    title: 'Human Resource Management System',
    tag: 'Business',
    sum: 'HRM software with a focus on the user interface.',
    pts: [
      'Developed an HRM software application.',
      'Worked on the user interface and application development.',
    ],
  },
  {
    title: 'Smart Ecommerce',
    tag: 'Commerce',
    sum: 'A modern shopping interface with the application logic behind it.',
    pts: [
      'Worked on an e-commerce web application.',
      'Focused on building a modern shopping interface and application functionality.',
    ],
  },
];

export const MOODS = {
  hero: {
    m: 'wave',
    t: "Hey! I'm Max-X, Jo-Max's cyber alter-ego. Move your cursor!",
    look: [0, 0],
    stage: [0, 0, 1],
  },
  about: {
    m: 'happy',
    t: 'Joshith builds end-to-end apps — UI to MongoDB.',
    look: [-3, 0],
    stage: [18, -18, 0.92],
  },
  skills: {
    m: 'cast',
    t: 'Conjuring his React, Node & Express toolkit!',
    look: [0, -4],
    stage: [-16, -14, 0.95],
  },
  experience: {
    m: 'type',
    t: 'Live coding at Esta Enterprises. Holo-terminal active!',
    look: [0, 6],
    stage: [12, -8, 0.96],
  },
  projects: {
    m: 'wow',
    t: '5 full-stack projects! Hover any card for 3D tilt.',
    look: [0, -3],
    stage: [-10, -22, 1],
  },
  education: {
    m: 'zen',
    t: 'BCA 2025 + Python Full Stack certified. Zen mode!',
    look: [0, 2],
    stage: [14, -16, 0.93],
  },
  contact: {
    m: 'contact',
    t: "Write a message and copy it — let's collaborate!",
    look: [-2, 0],
    stage: [0, -6, 1],
  },
};

export const POSE_CYCLE = ['wave', 'cast', 'type', 'wow', 'zen', 'think'];

export const ABOUT_FACTS = [
  { label: 'Role', value: 'Software Developer' },
  { label: 'Based in', value: 'Kannur, Kerala, India' },
  { label: 'Education', value: 'BCA, College of Commerce, Kannur (2025)' },
  { label: 'Languages', value: 'English, Malayalam, Hindi' },
];

export const EXPERIENCE_POINTS = [
  'Develop and maintain web applications.',
  'Build responsive user interfaces with modern frontend technologies.',
  'Develop application functionality and integrate REST APIs.',
  'Work with backend technologies and database operations.',
  'Help develop and improve business software solutions.',
];
