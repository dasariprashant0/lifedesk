// Serves the static Astro build (dist/). Two extras over plain assets:
// - Content negotiation: a request that prefers text/markdown gets the page's Markdown copy.
// - Headers: Markdown copies are noindex (the HTML page is canonical), and every response gets
//   basic security headers and a cache policy.
const SECURITY = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
  'strict-transport-security': 'max-age=31536000',
};

const wantsMarkdown = (req) => {
  const accept = req.headers.get('accept') || '';
  return /text\/markdown/.test(accept) && !/text\/html/.test(accept.split(',')[0]);
};

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const page = !/\.[a-z0-9]+$/i.test(url.pathname);
    let res;

    if (page && wantsMarkdown(req)) {
      const path = url.pathname === '/' ? '/index' : url.pathname.replace(/\/$/, '');
      const md = await env.ASSETS.fetch(new URL(path + '.md', url));
      if (md.ok) res = md;
    }
    res ??= await env.ASSETS.fetch(req);

    const out = new Response(res.body, res);
    for (const [k, v] of Object.entries(SECURITY)) out.headers.set(k, v);
    const type = out.headers.get('content-type') || '';

    if (url.pathname.endsWith('.md') || (page && type.startsWith('text/markdown'))) {
      out.headers.set('content-type', 'text/markdown; charset=utf-8');
      out.headers.set('x-robots-tag', 'noindex');
      const html = url.pathname.replace(/\.md$/, '').replace(/^\/index$/, '/');
      out.headers.set('link', `<${url.origin}${html}>; rel="canonical"`);
    }
    if (page) {
      out.headers.append('vary', 'accept');
      const md = url.pathname === '/' ? '/index.md' : url.pathname.replace(/\/$/, '') + '.md';
      if (type.startsWith('text/html'))
        out.headers.set('link', `<${md}>; rel="alternate"; type="text/markdown"`);
    }
    // Astro fingerprints everything under /assets/, so those files never change under the same name.
    if (url.pathname.startsWith('/assets/'))
      out.headers.set('cache-control', 'public, max-age=31536000, immutable');
    else if (/\.(webp|png|ico)$/.test(url.pathname))
      out.headers.set('cache-control', 'public, max-age=604800');
    return out;
  },
};
