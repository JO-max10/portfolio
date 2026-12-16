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
    m: 'crossed',
    t: "Hey, I'm Joshith (Jo-Max)! Welcome to my portfolio.",
    look: [0, 0],
    stage: [0, 0, 1],
  },
  about: {
    m: 'happy',
    t: 'Full-stack dev from Kannur — React to MongoDB.',
    look: [-3, 0],
    stage: [14, -10, 0.96],
  },
  skills: {
    m: 'cast',
    t: 'React.js, Node.js, Express.js, MongoDB & Tailwind!',
    look: [0, -3],
    stage: [-12, -8, 0.97],
  },
  experience: {
    m: 'type',
    t: 'Building web apps at Esta Enterprises Pvt Ltd!',
    look: [0, 5],
    stage: [10, -6, 0.98],
  },
  projects: {
    m: 'wow',
    t: 'Check out PayFlow, LMS, CRM, HRMS & Smart Ecommerce!',
    look: [0, -2],
    stage: [-10, -14, 1],
  },
  education: {
    m: 'crossed',
    t: 'BCA 2025 + Python Full Stack certified.',
    look: [0, 1],
    stage: [10, -10, 0.96],
  },
  contact: {
    m: 'wave',
    t: "Got a project idea? Let's build it together!",
    look: [-2, 0],
    stage: [0, -4, 1],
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
