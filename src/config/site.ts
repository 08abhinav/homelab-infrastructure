export const SITE = {
  name: 'Homelab',
  author: 'Abhinav Negi',
  portfolio: 'https://abhinavnegi.site',
  repo: 'https://github.com/08abhinav/homelab-infrastructure',
} as const;

export const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Docs', href: '/docs/' }
] as const;

export const FOOTER_LINKS = [
  { label: 'About me', href: SITE.portfolio, external: true },
  { label: 'Contribute', href: '/contribute/', external: false },
] as const;

export const SOCIALS = [
  { name: 'GitHub', icon: 'github', href: 'https://github.com/08abhinav' },
  { name: 'LinkedIn', icon: 'linkedin', href: 'https://linkedin.com/in/08abhinav' },
  { name: 'X', icon: 'x.com', href: 'http://x.com/08_aabhi' },
] as const;
