/**
 * Centralized site configuration
 * Contains social media URLs, contact info, and site metadata
 */

export const SITE_CONFIG = {
  name: 'Checkmate Arena',
  url: 'https://checkmate-arena.com',
  tagline: 'Compete. Win. Earn.',
  description: 'The skill-based chess platform where your moves make money. Compete in real-money matches, climb the leaderboard, and cash out your winnings with crypto.',

  social: {
    instagram: 'https://www.instagram.com/checkmatearena',
    tiktok: 'https://www.tiktok.com/@checkmate.arena?_r=1&_t=ZT-94owNBaQKC5',
    x: 'https://x.com/checkmate_arena',
  },

  contact: {
    email: 'support@checkmate-arena.com',
  },

  links: {
    terms: '/terms',
    privacy: '/privacy',
    competitionPolicy: '/competition-policy',
  },
} as const;
