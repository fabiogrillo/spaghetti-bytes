// The public origin, used for canonical links and share URLs. The apex domain
// redirects to www (Vercel), so www is canonical: a canonical URL must never
// point at a redirect.
export const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://www.spaghettibytes.blog').replace(/\/$/, '');
