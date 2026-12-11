// ============================================================
// Knowledge base for the demo chat widget.
// This is a scripted, client-side assistant (no API, no cost):
// it matches the visitor's message against keyword sets and
// returns a canned answer. It demonstrates the Chatbots service
// without needing an API key or paid model.
// ============================================================

export interface Intent {
  id: string
  keywords: string[]
  answer: string
}

export const CONTACT_EMAIL = 'lorelairaras@gmail.com'

export const greeting =
  "Hi! I'm a small demo assistant for LifeOS. Ask me what LifeOS is, what it does, the services on offer, or how to get in touch."

export const quickReplies = [
  'What is LifeOS?',
  'What services do you offer?',
  'Is it free?',
  'How do I get in touch?',
]

export const fallback =
  "I'm a scripted demo, so I only know a few things: LifeOS, what it does, the services on offer, and how to reach Rory. Try one of those, or email " +
  CONTACT_EMAIL +
  '.'

export const intents: Intent[] = [
  {
    id: 'greeting',
    keywords: ['hi', 'hello', 'hey', 'yo', 'good morning', 'good afternoon'],
    answer: greeting,
  },
  {
    id: 'what-is',
    keywords: ['what is lifeos', 'what is this', 'what is it', 'about lifeos', 'whats lifeos'],
    answer:
      'LifeOS is a personal operating system: one app that brings together tasks, prompts, job applications, budget, projects, habits, and notes. It runs entirely in your browser: no account, and what you write is saved on your device.',
  },
  {
    id: 'what-does',
    keywords: ['what does it do', 'features', 'modules', 'what can it do', 'functions'],
    answer:
      'LifeOS has seven modules: Tasks, Prompts, Job Tracker, Budget, Projects, Habits, and Notes. They share one layout, navigation, and command palette, so everything lives in one place.',
  },
  {
    id: 'how-helps',
    keywords: ['how does it help', 'why use', 'benefit', 'why lifeos', 'point of'],
    answer:
      'It keeps everything in one place, it is built to open every day, and it is private by default. Most dashboards go stale in a week; LifeOS is designed to stay in daily use.',
  },
  {
    id: 'pricing',
    keywords: ['free', 'cost', 'price', 'pricing', 'how much', 'pay', 'subscription'],
    answer:
      'LifeOS is free: a React, Vite, TypeScript and Tailwind app on GitHub Pages, with everything saved in your browser. There is nothing to pay for and no account to make.',
  },
  {
    id: 'services',
    keywords: ['services', 'what can you build', 'hire', 'work with', 'offer', 'help me build'],
    answer:
      'Services are listed on Rory’s professional portfolio (lorelairaras.github.io/Professional-Portfolio): web development, system development, graphic design, UI/UX design, virtual assistance, chatbots and AI assistants, business systems analysis, and automation. Want detail on any one?',
  },
  {
    id: 'chatbot-service',
    keywords: ['chatbot', 'chat bot', 'ai assistant', 'bot', 'this chat'],
    answer:
      'Yes! This widget is itself a demo. Chatbot work covers FAQ and support bots, lead-capture assistants, and bots that answer from your own documents. The starting point is free or low-cost tiers, with any paid usage agreed up front.',
  },
  {
    id: 'web-dev',
    keywords: ['web development', 'website', 'web dev', 'react', 'next'],
    answer:
      'Web Development covers fast, responsive, search-friendly sites in React, Next.js, and TypeScript, deployed on Vercel with a preview link for every change.',
  },
  {
    id: 'design',
    keywords: ['design', 'ui', 'ux', 'figma', 'logo', 'brand'],
    answer:
      'Design covers UI/UX (user flows, Figma prototypes, accessible and developer-ready specs) and graphic design (logos, layout packages, social kits, consistent type and colour).',
  },
  {
    id: 'bsa',
    keywords: ['business analysis', 'bsa', 'requirements', 'spec', 'analyst', 'documentation'],
    answer:
      'Business Systems Analysis turns a vague idea into a spec engineers can build and QA can test: functional specs, user stories, acceptance criteria, Given/When/Then test cases, process maps, and standards-readiness checks.',
  },
  {
    id: 'automation',
    keywords: ['automation', 'integration', 'integrate', 'api', 'connect tools', 'workflow'],
    answer:
      'Automation & Integrations connects the apps you already use, automates repetitive steps, and sets up Vercel deployment pipelines, built on free tiers where possible.',
  },
  {
    id: 'stack',
    keywords: ['tech stack', 'built with', 'technology', 'stack', 'how is it built'],
    answer:
      'LifeOS is built with React, Vite, TypeScript and Tailwind CSS and tested with Playwright. It runs entirely in your browser and is published on GitHub Pages.',
  },
  {
    id: 'demo',
    keywords: ['demo', 'try', 'dashboard', 'see it', 'live'],
    answer:
      'You can open the dashboard demo from the "Enter the Dashboard" button at the top. It runs on example data from a made-up persona, so no real personal information is shown.',
  },
  {
    id: 'about',
    keywords: ['who built', 'who made', 'rory', 'about you', 'developer'],
    answer:
      'LifeOS is built by Rory, a frontend developer and business analyst based in the Philippines who cares about the requirements doc and the QA plan as much as the code.',
  },
  {
    id: 'contact',
    keywords: ['contact', 'email', 'reach', 'get in touch', 'talk', 'message', 'hire you'],
    answer:
      'Easiest is email: ' +
      CONTACT_EMAIL +
      '. You can also use the contact section at the bottom of the page, or the GitHub and LinkedIn links in the header.',
  },
  {
    id: 'thanks',
    keywords: ['thanks', 'thank you', 'cheers', 'ty'],
    answer: 'Anytime. If you want to take it further, email ' + CONTACT_EMAIL + '.',
  },
]

/** Return the best-matching intent answer for a message, or the fallback. */
export function matchAnswer(message: string): string {
  const text = message.toLowerCase()
  let best: Intent | null = null
  let bestScore = 0
  for (const intent of intents) {
    let score = 0
    for (const kw of intent.keywords) {
      if (text.includes(kw)) score += kw.includes(' ') ? 2 : 1
    }
    if (score > bestScore) {
      bestScore = score
      best = intent
    }
  }
  return best && bestScore > 0 ? best.answer : fallback
}
