// The lab site's Worker. It serves the static site and handles two routes:
// - POST /api/subscribe passes a signup to beehiiv's API (decision 2026-11-21: no beehiiv script on the site).
// - GET /denver/tool/* serves the Denver tool from its own GitHub Pages build, so the tool runs on the lab's
//   address and always has that Monday's data (decision 2026-11-25-denver-stable-url).
//
// Secrets (set in the Cloudflare dashboard, never in code): BEEHIIV_API_KEY, BEEHIIV_PUBLICATION_ID.
// Var (wrangler.jsonc): SIGNUPS_OPEN. Until it is "true", signups are refused on the production
// domain and only work on preview links, where they are tagged utm_source "preview" for deletion.

const PRODUCTION_HOSTS = new Set(['unclebuckslab.com', 'www.unclebuckslab.com']);
// One list at launch: the lab dispatch (decision 2026-11-21-site-build).
const LISTS = new Set(['dispatch']);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const redirect = (url, path) => Response.redirect(new URL(path, url).toString(), 303);

export async function subscribe(request, env, fetchImpl = fetch) {
  const url = new URL(request.url);
  const isProduction = PRODUCTION_HOSTS.has(url.hostname);

  if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: { Allow: 'POST' } });

  // Only accept forms posted from this site.
  const origin = request.headers.get('Origin');
  if (origin && new URL(origin).host !== url.host) return new Response('Forbidden', { status: 403 });

  if (isProduction && env.SIGNUPS_OPEN !== 'true') return redirect(url, '/signup/closed');

  let form;
  try {
    form = await request.formData();
  } catch {
    return redirect(url, '/signup/error');
  }

  // Bots fill the hidden field. Pretend it worked and send nothing.
  if (form.get('website')) return redirect(url, '/signup/thanks');

  const email = String(form.get('email') ?? '').trim();
  const list = String(form.get('list') ?? 'dispatch');
  if (!EMAIL.test(email) || email.length > 254 || !LISTS.has(list)) return redirect(url, '/signup/error');

  if (!env.BEEHIIV_API_KEY || !env.BEEHIIV_PUBLICATION_ID) {
    // Lengths and types only, never values.
    const shape = (v) => (v === undefined ? 'undefined' : `${typeof v} length ${String(v).length}`);
    console.error(`subscribe: beehiiv secrets are not set (API key: ${shape(env.BEEHIIV_API_KEY)}; publication ID: ${shape(env.BEEHIIV_PUBLICATION_ID)}; env keys: ${Object.keys(env).join(', ')})`);
    return redirect(url, '/signup/error');
  }

  const res = await fetchImpl(`https://api.beehiiv.com/v2/publications/${env.BEEHIIV_PUBLICATION_ID}/subscriptions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.BEEHIIV_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email,
      reactivate_existing: false,
      send_welcome_email: true,
      utm_source: isProduction ? 'site' : 'preview',
      utm_medium: 'signup-form',
      utm_campaign: list,
      referring_site: url.origin,
    }),
  });

  if (!res.ok) {
    // Log beehiiv's error text for debugging, with any email address masked.
    const detail = (await res.text().catch(() => '')).slice(0, 500).replace(/[^\s"@]+@[^\s"@]+/g, '[email]');
    console.error(`subscribe: beehiiv returned ${res.status} ${detail}`);
    return redirect(url, '/signup/error');
  }
  return redirect(url, '/signup/thanks');
}

const DENVER = 'https://unclebuck20.github.io/denver-dashboard/';
// Only the files the tool is made of. Anything else is a 404.
const DENVER_FILES = /^(index\.html|map\.html|data\.json|neighborhoods\.geojson|js\/[\w.-]+\.js|vendor\/[\w.-]+\.(js|css|txt))$/;

const LIGHT = "<script>document.documentElement.dataset.theme='light';(m=>{window.matchMedia=q=>m.call(window,/scheme:\\s*dark/.test(q)?'not all':q)})(window.matchMedia)</script>";

export async function denver(request, env = {}, fetchImpl = fetch) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
  const file = new URL(request.url).pathname.slice('/denver/tool/'.length) || 'index.html';
  if (!DENVER_FILES.test(file)) return new Response('Not found', { status: 404 });

  const headers = {};
  const etag = request.headers.get('If-None-Match');
  if (etag) headers['If-None-Match'] = etag.replace('-light"', '"');
  let res;
  try {
    res = await fetchImpl((env.DENVER_ORIGIN ?? DENVER) + file, { headers, cf: { cacheEverything: true, cacheTtl: 900 } });
  } catch (e) {
    console.error(`denver: ${file} ${e}`);
  }
  if (!res || (!res.ok && res.status !== 304)) {
    console.error(`denver: ${file} returned ${res?.status ?? 'nothing'}`);
    return new Response('<!doctype html><html lang="en"><title>Denver tool</title><p style="font:16px/1.5 system-ui;padding:1rem">The Denver tool didn\'t load. Reload the page to try again.</p></html>', { status: 502, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
  }
  const out = new Headers({ 'Cache-Control': 'public, max-age=900', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex', 'Content-Security-Policy': "frame-ancestors 'self'" });
  for (const h of ['Content-Type', 'ETag', 'Last-Modified']) if (res.headers.get(h)) out.set(h, res.headers.get(h));
  const empty = request.method === 'HEAD' || res.status === 304;
  // The site has one light look, so the tool is told the visitor prefers light, before its own code runs.
  // Its pages change here, so their ETag has to as well.
  if (/\.html$/.test(file) && out.get('ETag')) out.set('ETag', out.get('ETag').replace(/"$/, '-light"'));
  const body = empty ? null : /\.html$/.test(file) ? (await res.text()).replace(/<head>/i, `<head>${LIGHT}`) : res.body;
  return new Response(body, { status: res.status, headers: out });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/subscribe') return subscribe(request, env);
    if (url.pathname.startsWith('/denver/tool/')) return denver(request, env);
    return env.ASSETS.fetch(request);
  },
};
