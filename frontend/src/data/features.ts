import { Wand2, Layout, Lightbulb, Download, Users } from 'lucide-react';

export const features = [
  {
    id: 'ai-gen',
    title: 'AI Generation',
    description: "Go from a single sentence to a fully structured, designed 10-slide deck in under 15 seconds. It's basically magic.",
    icon: Wand2,
    color: 'primary',
    large: true,
    visual: 'slides'
  },
  {
    id: 'themes',
    title: 'Beautiful Themes',
    description: 'Say goodbye to boring templates. 20+ stunning presets.',
    icon: Layout,
    color: 'secondary',
    visual: 'colors'
  },
  {
    id: 'suggestions',
    title: 'Smart Suggestions',
    description: 'Real-time design and content improvements as you edit.',
    icon: Lightbulb,
    color: 'blue-400'
  },
  {
    id: 'export',
    title: 'Export Anywhere',
    description: 'Download as PDF, PPTX, or share a live link instantly.',
    icon: Download,
    color: 'green-400'
  },
  {
    id: 'collab',
    title: 'Collaborate',
    description: 'Edit in real-time with your team or classmates.',
    icon: Users,
    color: 'primary',
    pro: true
  }
];
