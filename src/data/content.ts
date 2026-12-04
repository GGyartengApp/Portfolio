/**
 * Everything the site says lives in this file.
 * Change a line here and the whole page follows.
 */

export const profile = {
  firstName: 'Gyarteng',
  lastName: 'Otchere-Appiah',
  role: 'Senior developer',
  place: 'Kumasi, Ghana',
  timeZone: 'Africa/Accra',
  now: 'Peasah, farm management',
  pitch: 'I build the whole machine, from the screen in your hand down to the database underneath it.',
  motto: ['Ship the part you know.', 'Learn the part you don’t.'],
  email: 'gyartengappiah1@gmail.com',
  github: 'https://github.com/GGyartengApp',
  linkedin: 'https://www.linkedin.com/in/gyarteng-otchere-appiah-33211a378/',
}

export interface Layer {
  id: string
  name: string
  line: string
  body: string
  tools: string[]
  usedIn: string[] // project ids
}

/** Top of the machine first. Order matches the plates in lib/machine.ts. */
export const layers: Layer[] = [
  {
    id: 'interface',
    name: 'Interface',
    line: 'What people touch.',
    body: 'Storefronts, dashboards and the odd 3D garment. Designed for phones first, and usable from a keyboard.',
    tools: ['React', 'TypeScript', 'Tailwind', 'Three.js', 'GSAP'],
    usedIn: ['kampuscart', 'orbit', 'odyssey', 'aura'],
  },
  {
    id: 'mobile',
    name: 'Mobile',
    line: 'What they carry.',
    body: 'I started on iOS with Swift. React Native now lets one codebase reach iPhone and Android alike.',
    tools: ['Swift', 'React Native', 'Expo', 'Reanimated'],
    usedIn: ['peasah'],
  },
  {
    id: 'api',
    name: 'API',
    line: 'What decides.',
    body: 'Typed contracts, validated input, and rules enforced on the server, where the client can’t talk its way past them.',
    tools: ['Node', 'Fastify', 'Spring Boot', 'Java', 'JWT'],
    usedIn: ['orbit', 'aura', 'peasah'],
  },
  {
    id: 'data',
    name: 'Data',
    line: 'What it remembers.',
    body: 'Versioned schemas, and ranking models small enough to explain: what is trending, what suits you, and why.',
    tools: ['PostgreSQL', 'Flyway', 'Spring Data JPA', 'Recommenders'],
    usedIn: ['orbit', 'peasah'],
  },
  {
    id: 'delivery',
    name: 'Delivery',
    line: 'What keeps it running.',
    body: 'A push should end in a running system. Containers where the server needs them, static hosting where it doesn’t.',
    tools: ['Docker', 'GitHub Actions', 'AWS', 'Vercel'],
    usedIn: ['kampuscart', 'odyssey'],
  },
]

export interface Project {
  id: string
  name: string
  kind: string
  year: string
  status: string
  line: string
  about: string[]
  built: string[]
  stack: string[]
  /** [first look, underneath]. Leave out to use the drawn crop-season panel. */
  shots?: [string, string]
  shotAlt?: [string, string]
  live?: string
  source?: string
}

export const projects: Project[] = [
  {
    id: 'kampuscart',
    name: 'KampusCart',
    kind: 'Campus marketplace',
    year: '2026',
    status: 'Live',
    line: 'Students buy and sell across campus, filtered by hall and faculty.',
    about: [
      'A marketplace for one campus at a time: fashion, food, tech, tutoring and printing, listed by the people down the corridor.',
      'It has three sides. Buyers browse, order and track. Sellers run a storefront. Admins approve sellers and settle disputes.',
    ],
    built: [
      'A lookbook hero that plays its film as you scroll',
      'Garments shown as real 3D models in the browser',
      'Filters for hall, faculty, price and delivery',
      'Seller dashboard, admin panel, orders and chat',
    ],
    stack: ['React', 'Three.js', 'React Three Fiber', 'Vite'],
    shots: ['/work/kampuscart-1.webp', '/work/kampuscart-2.webp'],
    shotAlt: [
      'KampusCart home page with a full-screen fashion lookbook',
      'KampusCart marketplace with category filters and a product grid',
    ],
    live: 'https://kampuscart-gh.vercel.app',
    source: 'https://github.com/GGyartengApp/KampusCart',
  },
  {
    id: 'peasah',
    name: 'Peasah',
    kind: 'Farm management app',
    year: '2026',
    status: 'In development',
    line: 'A season’s costs, work and yield, kept in a Ghanaian farmer’s pocket.',
    about: [
      'Peasah follows one crop from land preparation to the last sale. Each stage has its own log, so a farmer can see what the season cost and what it returned.',
      'I’m building both halves: the Expo app, and the Spring Boot service behind it.',
    ],
    built: [
      'Sign-in that restores the session when the app reopens',
      'Logs for each stage, from planting to losses',
      'A sync badge, so you know what has been saved',
      'Animated light and dark themes, with haptics',
    ],
    stack: ['React Native', 'Expo', 'TypeScript', 'Spring Boot', 'PostgreSQL', 'Flyway'],
    source: 'https://github.com/GGyartengApp/Peasah_Frontend',
  },
  {
    id: 'orbit',
    name: 'Orbit',
    kind: 'Budget-first shopping',
    year: '2026',
    status: 'In development',
    line: 'Say what you need and what you have. It builds a cart that never goes over.',
    about: [
      'Type “GH₵400, urgently need rice and a charger, maybe sneakers”. Orbit works out the needs, ranks them by urgency and fills a cart inside the budget.',
      'The store also learns from what you open, save and buy, and tells you why it is suggesting something.',
    ],
    built: [
      'An exact solver for the cart, not a best guess',
      'Trending that decays with time and resists one loud user',
      'Recommendations that come with a reason',
      'A written API contract between the two halves',
    ],
    stack: ['React', 'TypeScript', 'Fastify', 'Zod', 'Tailwind'],
    shots: ['/work/orbit-1.webp', '/work/orbit-2.webp'],
    shotAlt: [
      'Orbit home page with a budget field and a preview of an AI-built cart',
      'Orbit cart result showing GH₵279 used of a GH₵400 budget',
    ],
  },
  {
    id: 'odyssey',
    name: 'Odyssey',
    kind: 'Online school',
    year: '2026',
    status: 'Live',
    line: 'Free courses, an e-library and a tutor that answers at any hour.',
    about: [
      'Odyssey began as a set of static pages. I rebuilt it as one React app with a public site in front and a student platform behind it.',
      'Students enrol, work through lessons, read in the library and pick up where they stopped.',
    ],
    built: [
      'Ten courses with lessons, search and progress',
      'A student platform with its own navigation',
      'Night and day themes from one set of tokens',
      'Storage behind a three-function interface',
    ],
    stack: ['React', 'TypeScript', 'React Router', 'Tailwind', 'Vite'],
    shots: ['/work/odyssey-1.webp', '/work/odyssey-2.webp'],
    shotAlt: [
      'Odyssey home page with the headline “Great learning journeys start with curiosity”',
      'Odyssey course catalogue with subject filters',
    ],
    live: 'https://learnwithodysseygh.vercel.app',
  },
  {
    id: 'aura',
    name: 'Aura',
    kind: 'AI study partner',
    year: '2026',
    status: 'Open source',
    line: 'Chat, flashcards and a grade book that can explain itself.',
    about: [
      'Aura sits between a student, a teacher and a grade book. Ask who needs help this week and it answers from the scores, not from thin air.',
      'It shows the steps it took before the answer, so you can judge the reasoning as well as the result.',
    ],
    built: [
      'Streaming chat with a quick mode and a deep one',
      'Grade statistics worked out in code, not by the model',
      'Three AI providers behind one endpoint',
      'A server with no packages to install',
    ],
    stack: ['React', 'Node', 'Three.js', 'GSAP', 'Gemini', 'Groq'],
    shots: ['/work/aura-1.webp', '/work/aura-2.webp'],
    shotAlt: [
      'Aura dashboard with class average, grade distribution and subject averages, using sample data',
      'Aura grade book listing sample students with their averages',
    ],
    source: 'https://github.com/GGyartengApp/Aura-Ai',
  },
]

export const alsoBuilt = [
  {
    name: 'Church app',
    line: 'Bible reader, Sabbath School and events for a local congregation. React Native, Spring Boot, Flyway.',
  },
  {
    name: 'Gaussian calculator',
    line: 'Solves square systems in Java and shows every elimination step.',
    href: 'https://github.com/GGyartengApp/Java-Projects',
  },
]

export interface Decision {
  project: string
  question: string
  answer: string
  why: string
}

/** Real trade-offs from the projects above. */
export const decisions: Decision[] = [
  {
    project: 'orbit',
    question: 'Who gets the last word on the budget?',
    answer: 'The solver, not the AI.',
    why: 'Language is good for working out what someone needs and bad at arithmetic. So the text parser only produces a list of needs. A knapsack solver then picks the best product for each one, weighted by urgency, and cannot return a cart above the limit.',
  },
  {
    project: 'orbit',
    question: 'How do you stop one person faking a trend?',
    answer: 'Count them, but less each time.',
    why: 'Each person’s activity is square-rooted before it counts, so a hundred clicks weigh ten. Scores halve every two days, which keeps last week’s favourite from sitting on top forever.',
  },
  {
    project: 'aura',
    question: 'What happens when the AI provider goes down?',
    answer: 'The next one answers.',
    why: 'Gemini, Groq and OpenRouter sit behind one endpoint. A model that has disappeared is skipped for an hour, and paid models are rested when the credit runs out. The student just sees an answer.',
  },
  {
    project: 'odyssey',
    question: 'How do you build before the database is chosen?',
    answer: 'Make it three functions wide.',
    why: 'Load, save and remove. Every part of the platform goes through those, so the database can be picked on its merits later. Swapping it means rewriting one file.',
  },
]

export const about =
  'I started on iOS with Swift, moved to React Native to reach more phones, then followed the data down through the API to the database. I build for communities I can see: farmers, a campus, a congregation. What I like most is shipping things people actually use.'
