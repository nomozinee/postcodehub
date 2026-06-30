export const SITE = {
  name: 'Postcodehub',
  legalName: 'Postcodehub',
  /** Must match `site` in astro.config.mjs */
  url: 'https://postcodehub.com.ng',
  tagline: 'Nigeria’s most detailed postal code directory',
  description:
    'Search and verify Nigerian postal codes by state, LGA, town and street. Free, fast and authoritative — every code mapped to its local government area with address context.',
  locale: 'en_NG',
  country: 'Nigeria',
  countryCode: 'NG',
  twitter: '@postcodehub',
  themeColor: '#0d9488',
  email: 'hello@postcodehub.com.ng',
};

export const NAV = [
  { label: 'Browse Nigeria', href: '/nigeria/' },
  { label: 'States', href: '/nigeria/' },
  { label: 'Search', href: '/search/' },
  { label: 'How it works', href: '/faq/' },
  { label: 'About', href: '/about/' },
];

export const FOOTER_STATES = [
  'Lagos', 'Abia', 'FCT', 'Kano', 'Rivers', 'Kaduna',
  'Oyo', 'Enugu', 'Delta', 'Anambra', 'Ogun', 'Edo',
];
