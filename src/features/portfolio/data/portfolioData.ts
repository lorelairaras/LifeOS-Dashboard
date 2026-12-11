import type { SkillTag, PortfolioProject, CaseStudy, ExperienceItem } from '@/types'

export const skills: SkillTag[] = [
  { name: 'React', category: 'Frontend' },
  { name: 'TypeScript', category: 'Frontend' },
  { name: 'Tailwind CSS', category: 'Frontend' },
  { name: 'Vite', category: 'Frontend' },
  { name: 'React Router', category: 'Frontend' },
  { name: 'HTML5 / CSS3', category: 'Frontend' },
  { name: 'Git / GitHub', category: 'Tools & Platform' },
  { name: 'Playwright', category: 'Tools & Platform' },
  { name: 'Vitest', category: 'Tools & Platform' },
  { name: 'ESLint / Prettier', category: 'Tools & Platform' },
  { name: 'Vercel', category: 'Tools & Platform' },
  { name: 'Business Analysis', category: 'Business & Product' },
  { name: 'Product Thinking', category: 'Business & Product' },
  { name: 'Requirements Writing', category: 'Business & Product' },
  { name: 'QA Planning', category: 'Business & Product' },
  { name: 'Documentation', category: 'Business & Product' },
  { name: 'AI Workflow', category: 'Business & Product' },
]

export const projects: PortfolioProject[] = [
  {
    id: 'lifeos',
    title: 'LifeOS Portfolio Dashboard',
    description:
      'A personal operating system - public portfolio and private productivity dashboard in one React application. Built with Vite, TypeScript, and Tailwind CSS. Includes task tracking, prompt library, job tracker, budget tracker, and projects.',
    techStack: ['React', 'TypeScript', 'Tailwind CSS', 'Vite', 'Playwright'],
    githubUrl: 'https://github.com/lorelairaras/LifeOS-Dashboard',
    liveDemoUrl: 'https://lorelairaras.github.io/LifeOS-Dashboard/',
    featured: true,
  },
]

export const caseStudies: CaseStudy[] = [
  {
    id: 'lifeos-case-study',
    title: 'Building LifeOS',
    summary: 'A public landing page that is also the front door to a workspace used every day.',
    problem:
      'Most developer portfolios go stale quickly because they serve only a passive showcase purpose. A portfolio with no daily utility gets no daily maintenance.',
    solution:
      'Combine the public portfolio with a private productivity dashboard so the system earns daily use and stays current.',
    techStack: ['React', 'TypeScript', 'Tailwind CSS', 'Vite', 'Playwright', 'GitHub Pages'],
    highlights: [],
    process: [
      {
        step: 'Discovery',
        detail:
          'Compared how Notion and Obsidian handle pages, views, linking and search, and kept the patterns that suit a one-person workspace.',
      },
      {
        step: 'Design',
        detail:
          'One quiet look throughout: a warm paper background, a sage accent and editorial headings, built on shared colour and spacing tokens for light and dark themes.',
      },
      {
        step: 'Architecture',
        detail:
          'React, TypeScript and Vite, served from GitHub Pages. There is no server or account: records are stored in the browser. The optional AI prompt helper, off on the public site, sends only the prompt you choose to its provider.',
      },
      {
        step: 'Iteration',
        detail:
          'Each feature gets its own branch, a written specification, unit and browser tests, and a review by a separate reviewer before it is merged. The browser suite runs more than 300 checks at desktop and phone sizes.',
      },
    ],
    githubUrl: 'https://github.com/lorelairaras/LifeOS-Dashboard',
    liveDemoUrl: 'https://lorelairaras.github.io/LifeOS-Dashboard/',
    featured: true,
  },
]

export const experience: ExperienceItem[] = [
  {
    role: 'Your Current Role',
    company: 'Your Company',
    startDate: 'Jan 2024',
    endDate: 'Present',
    bullets: [
      'Replace with real responsibilities using strong action verbs',
      'Include measurable outcomes where possible',
    ],
  },
  {
    role: 'Previous Role',
    company: 'Previous Company',
    startDate: 'Jun 2021',
    endDate: 'Dec 2023',
    bullets: ['Describe key responsibilities and achievements', 'Quantify impact where possible'],
  },
]

export const skillCategories = [...new Set(skills.map((s) => s.category))]
