import {
  Code2,
  Database,
  PenTool,
  LayoutDashboard,
  Headset,
  Bot,
  ClipboardCheck,
  Workflow,
} from 'lucide-react'
import type { Service } from '@/types'

// ============================================================
// Services offered. Rendered from data by ServicesSection.
// To add, edit, or remove a service, change this array only.
// Keep benefit lines plain and outcome-led.
// ============================================================

export const services: Service[] = [
  {
    id: 'web-development',
    tag: 'Build',
    title: 'Web Development',
    benefit: 'Fast, responsive, search-friendly websites that load quickly and are easy to use.',
    capabilities: [
      'React, Next.js, and modern TypeScript front ends',
      'Responsive layouts that work from phone to desktop',
      'SEO-aware structure and good performance scores',
      'Deployed and live on Vercel with a preview link per change',
    ],
    icon: Code2,
    featured: true,
  },
  {
    id: 'system-development',
    tag: 'Build',
    title: 'System Development',
    benefit: 'Database-driven panels and internal tools that make day-to-day work faster.',
    capabilities: [
      'Custom admin panels, dashboards, and record-management tools',
      'Role-based access and data-layer security, not just hidden buttons',
      'Reporting and exports your team can actually use',
      'Built on free-tier-friendly stacks such as Supabase and Postgres where possible',
    ],
    icon: Database,
  },
  {
    id: 'graphic-design',
    tag: 'Design',
    title: 'Graphic Design',
    benefit: 'A consistent visual identity that makes your brand look intentional.',
    capabilities: [
      'Logos, layout packages, and vector assets',
      'Social media kits and content templates',
      'Consistent type, colour, and spacing',
      'Source files handed over, not locked away',
    ],
    icon: PenTool,
  },
  {
    id: 'ui-ux-design',
    tag: 'Design',
    title: 'UI / UX Design',
    benefit: 'Interfaces that are easy to use because the journey is mapped before the pixels.',
    capabilities: [
      'User flows and journey maps that surface friction early',
      'High-fidelity wireframes and prototypes in Figma',
      'Accessible colour, contrast, and focus states (WCAG 2.1 AA)',
      'Developer-ready handoff specs: tokens, states, breakpoints',
    ],
    icon: LayoutDashboard,
  },
  {
    id: 'virtual-assistance',
    tag: 'Support',
    title: 'Virtual Assistance',
    benefit: 'Reliable help for the digital upkeep that quietly eats your week.',
    capabilities: [
      'Data entry, content publishing, and workspace upkeep',
      'Light server and account management',
      'Document and file organisation with sensible naming',
      'Clear status updates so nothing falls through the cracks',
    ],
    icon: Headset,
  },
  {
    id: 'chatbots-ai',
    tag: 'AI',
    title: 'Chatbots & AI Assistants',
    benefit: 'Answer common questions, capture leads, and reduce support load around the clock.',
    capabilities: [
      'FAQ and support bots that handle repetitive questions',
      'Lead-capture and booking assistants for your site',
      'Bots that answer from your own documents',
      'Embed on the web, or connect to messaging channels',
    ],
    icon: Bot,
    note: 'Built on free or low-cost tiers first, such as open models or free API quotas. Anything that needs paid API volume is agreed with you first, so there are no surprise bills.',
    featured: true,
  },
  {
    id: 'business-analysis',
    tag: 'Analysis',
    title: 'Business Systems Analysis',
    benefit:
      'Turn a vague idea into a spec engineers can build and QA can test, without rework later.',
    capabilities: [
      'Functional specifications written to a clear standard',
      'User stories, acceptance criteria, and Given/When/Then test cases',
      'Process maps, RACI, and step-by-step procedures',
      'Standards-readiness checks (ISO 9001, ISO 27001, DPTM, SOC 2)',
    ],
    icon: ClipboardCheck,
    featured: true,
  },
  {
    id: 'automation-integrations',
    tag: 'Automation',
    title: 'Automation & Integrations',
    benefit: 'Connect your tools and let the repetitive steps run themselves.',
    capabilities: [
      'API integrations between the apps you already use',
      'Automation for repetitive manual steps',
      'Vercel deployment pipelines with preview and production environments',
      'Lightweight data dashboards from your existing sources',
    ],
    icon: Workflow,
    note: 'Built on free tiers and your existing accounts where possible. Any paid connector is flagged and approved before use.',
  },
]
