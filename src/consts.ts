import type { SocialLink, Site } from '@/types'

export const SITE: Site = {
  title: 'romophic',
  description: 'Personal site and technical notes by romophic.',
  href: 'https://romophic.com',
  author: 'romophic',
  locale: 'ja-JP',
  featuredPostCount: 5,
  postsPerPage: 20,
}

export const NAV_LINKS: SocialLink[] = [
  {
    href: '/',
    label: 'Home',
  },
  {
    href: '/blog',
    label: 'Blog',
  },
  {
    href: '/photos',
    label: 'Photos',
  },
  {
    href: '/tools',
    label: 'Tools',
  },
  {
    href: '/tags',
    label: 'Tags',
  },
  {
    href: '/about',
    label: 'About',
  },
]

export const SOCIAL_LINKS: SocialLink[] = [
  {
    href: 'https://github.com/romophic',
    label: 'GitHub',
  },
  {
    href: 'mailto:nariyu.pub@gmail.com',
    label: 'Email',
  },
  {
    href: '/rss.xml',
    label: 'RSS',
  },
]

export const ICON_MAP = {
  Website: 'lucide:globe',
  GitHub: 'lucide:github',
  LinkedIn: 'lucide:linkedin',
  Twitter: 'lucide:twitter',
  Email: 'lucide:mail',
  RSS: 'lucide:rss',
} as const satisfies Record<string, string>

/** Maps a social link label to its icon name, falling back to a generic link. */
export function getSocialIcon(label: string): string {
  return (ICON_MAP as Record<string, string>)[label] ?? ICONS.link
}

export const GISCUS_CONFIG = {
  repo: 'romophic/romophic.com',
  repoId: 'R_kgDOQil8lA',
  category: 'Announcements',
  categoryId: 'DIC_kwDOQil8lM4Czpc3',
  mapping: 'pathname',
  strict: '0',
  reactionsEnabled: '1',
  emitMetadata: '0',
  inputPosition: 'bottom',
  lang: 'ja',
  loading: 'lazy',
}

export const GRAPH_CONFIG = {
  physics: {
    linkDistance: 60,
    chargeStrength: -150,
    centerStrength: 0.15,
    collideRadius: 15,
    initialRadius: 10,
    alphaTarget: 0.3,
  },
  theme: {
    light: {
      nodeDefault: '#2c4a5e',
      link: 'rgba(17, 21, 24, 0.09)',
      linkHighlight: '#2c4a5e',
      grid: 'rgba(17, 21, 24, 0.03)',
      glowIntensity: 5,
      glowIntensityHover: 12,
    },
    // Refined mineral palette anchored in the Color System (Water / Moss / Slate)
    // with sufficient hue separation so tag clusters remain immediately legible
    palettes: {
      light: [
        '#2c4a5e', // Water
        '#3a5543', // Moss
        '#6b859e', // Slate
        '#8f5d47', // Driftwood
        '#54507a', // Mineral Indigo
        '#2f6f6a', // Deep Reed
        '#7c6d45', // Ochre Stone
      ],
    },
  },
  interaction: {
    hitRadius: 12,
    zoomExtent: [0.1, 8] as [number, number],
    lodThreshold: 1.8,
    importantDegree: 6,
  },
}

export const ICONS = {
  arrowUp: 'lucide:arrow-up',
  arrowRight: 'lucide:arrow-right',
  arrowLeft: 'lucide:arrow-left',
  bookOpen: 'lucide:book-open',
  bookOpenText: 'lucide:book-open-text',
  calendar: 'lucide:calendar',
  chevronDown: 'lucide:chevron-down',
  cornerLeftUp: 'lucide:corner-left-up',
  file: 'lucide:file',
  fileText: 'lucide:file-text',
  hash: 'lucide:hash',
  link: 'lucide:link',
  messageCircleQuestion: 'lucide:message-circle-question',
  moon: 'lucide:moon',
  search: 'lucide:search',
  sun: 'lucide:sun',
} as const satisfies Record<string, string>
