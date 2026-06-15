// Curated nail-salon-specific imagery for services. Keyed by lowercased keyword.
// Images are from Unsplash and chosen to feel premium, clean, and on-brand.
export const SERVICE_IMAGE_FALLBACKS: { match: RegExp; url: string }[] = [
  {
    match: /gel\s*mani|gel\s*polish|gel/i,
    url: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=1200&q=80',
  },
  {
    match: /classic\s*mani|manicure/i,
    url: 'https://images.unsplash.com/photo-1632345031435-8727f6897d53?auto=format&fit=crop&w=1200&q=80',
  },
  {
    match: /pedicure|pedi/i,
    url: 'https://images.unsplash.com/photo-1610992015734-2f4e0fb01fa6?auto=format&fit=crop&w=1200&q=80',
  },
  {
    match: /art|design/i,
    url: 'https://images.unsplash.com/photo-1607779097040-26e80aa78e66?auto=format&fit=crop&w=1200&q=80',
  },
  {
    match: /acrylic|full\s*set|extension/i,
    url: 'https://images.unsplash.com/photo-1604654894611-6973b376cbde?auto=format&fit=crop&w=1200&q=80',
  },
  {
    match: /polish|color|paint/i,
    url: 'https://images.unsplash.com/photo-1610992235683-e39abc5d4b32?auto=format&fit=crop&w=1200&q=80',
  },
  {
    match: /spa|luxe|deluxe/i,
    url: 'https://images.unsplash.com/photo-1583101362321-13c0c33c41a4?auto=format&fit=crop&w=1200&q=80',
  },
];

const GENERIC_FALLBACK =
  'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=1200&q=80';

export function imageForService(name: string): string {
  for (const entry of SERVICE_IMAGE_FALLBACKS) {
    if (entry.match.test(name)) return entry.url;
  }
  return GENERIC_FALLBACK;
}
