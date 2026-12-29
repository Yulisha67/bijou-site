// Forwards form submissions (POST /) to a Telegram chat; serves static assets otherwise.
// Secrets/vars (set in Cloudflare, never in the repo): TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID (optional),
// RESEND_API_KEY, ORDER_EMAIL_TO, ORDER_EMAIL_FROM (optional; FROM must be a domain verified in Resend).
// The fields of the order form, in the order they appear in the email. Nothing else is forwarded.
const FIELDS = [
  ['names', 'Імена'], ['contact', 'Контакт'], ['event', 'Подія'], ['date', 'Дата'], ['guests', 'Гостей'],
  ['design', 'Дизайн'], ['paket', 'Пакет'], ['message', 'Повідомлення'], ['lang', 'Мова сайту'],
];
const MOVED = {
  '/shablon/love': '/shablon/noir/',
  '/en/shablon/love': '/en/shablon/noir/',
  '/demo/love.html': '/demo/noir.html',
};

const BOTS = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|whatsapp|telegram|viber|lighthouse|pagespeed|headless|preview/i;
const NO_EN = /^\/(en|demo|css|js|img|covers|fonts|art|_astro)(\/|$)/;

async function englishFor(request, url, env) {
  const country = request.cf && request.cf.country;
  if (!country || country === 'UA' || country === 'XX' || country === 'T1') return null;
  if (BOTS.test(request.headers.get('User-Agent') || '')) return null;
  const p = url.pathname;
  if (NO_EN.test(p) || (/\.[a-z0-9]+$/i.test(p) && !p.endsWith('.html'))) return null;
  const target = new URL('/en' + (p === '/' ? '/' : p) + url.search, url.origin);
  const res = await env.ASSETS.fetch(new Request(target.toString(), { method: 'HEAD' }));
  return res.status < 400 ? target.toString() : null;
}

// In Ukraine the Ukrainian version opens first: an English page reached from outside (search, a shared
// link) goes to its Ukrainian twin, unless the visitor picked English with the switch.
async function ukrainianFor(request, url, env) {
  const country = request.cf && request.cf.country;
  if (country !== 'UA') return null;
  if (BOTS.test(request.headers.get('User-Agent') || '')) return null;
  if (/(?:^|;\s*)bijou_lang=en/.test(request.headers.get('Cookie') || '')) return null;
  const p = url.pathname;
  if (!/^\/en(\/|$)/.test(p) || (/\.[a-z0-9]+$/i.test(p) && !p.endsWith('.html'))) return null;
  const target = new URL((p.replace(/^\/en/, '') || '/') + url.search, url.origin);
  const res = await env.ASSETS.fetch(new Request(target.toString(), { method: 'HEAD' }));
  return res.status < 400 ? target.toString() : null;
}

// What the visitor chose with the language switch. A click from one of our pages to the other
// language is a choice: it is remembered in a cookie. Returns null when there is no choice yet.
function langChoice(request, url) {
  const isEn = /^\/en(\/|$)/.test(url.pathname);
  const cookie = (request.headers.get('Cookie') || '').match(/(?:^|;\s*)bijou_lang=(uk|en)/);
  let from = null;
  try { from = new URL(request.headers.get('Referer') || ''); } catch (e) {}
  const internal = from && from.origin === url.origin;
  const fromEn = internal && /^\/en(\/|$)/.test(from.pathname);
  if (internal && fromEn && !isEn) return { set: 'uk' };   // clicked UA on an English page
  if (internal && !fromEn && isEn) return { set: 'en' };   // clicked EN on a Ukrainian page
  if (cookie && cookie[1] === 'uk') return { keep: true };
  if (internal && !isEn) return { keep: true };           // moving around the Ukrainian site
  return null;
}

const GONE = /^\/(en\/)?(shablon\/(cupid|fiesta|sage|olive)\/?(index\.html)?|demo\/?)$/;
function canonicalRedirect(url) {
  let host = url.hostname, path = url.pathname, changed = false;
  // The apex domain and the *.workers.dev copy both move to the one public address, so Google sees a single site.
  if (host === 'bijou-invitations.com' || host.endsWith('.workers.dev')) { host = 'www.bijou-invitations.com'; changed = true; }
  if (url.protocol === 'http:' && host.endsWith('bijou-invitations.com')) changed = true;
  const gone = path.match(GONE);
  if (gone) { path = (gone[1] ? '/en' : '') + '/katalog/'; changed = true; }
  else if (/\/index\.html$/.test(path)) { path = path.replace(/index\.html$/, ''); changed = true; }
  if (!changed) return null;
  if (host !== url.hostname && host.endsWith('bijou-invitations.com') === false) return null;
  return 'https://' + host + path + url.search;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // Pages moved from the Love template to Noir: permanent redirects keep old links working.
    const path = url.pathname.replace(/\/$/, '');
    if ((request.method === 'GET' || request.method === 'HEAD') && MOVED[path]) {
      return Response.redirect(new URL(MOVED[path] + url.search, url.origin).toString(), 301);
    }
    // One address for Google: everything moves to www, old template pages go to the catalogue.
    if (request.method === 'GET' || request.method === 'HEAD') {
      const moved = canonicalRedirect(url);
      if (moved) return Response.redirect(moved, 301);
    }
    // Outside Ukraine the English version opens by default, in Ukraine the Ukrainian one; the UA/EN switch still works and is remembered.
    if (request.method === 'GET' || request.method === 'HEAD') {
      const choice = langChoice(request, url);
      if (!choice) {
        const en = await englishFor(request, url, env);
        if (en) return new Response(null, { status: 302, headers: { Location: en, 'Cache-Control': 'no-store' } });
        const uk = await ukrainianFor(request, url, env);
        if (uk) return new Response(null, { status: 302, headers: { Location: uk, 'Cache-Control': 'no-store' } });
      } else if (choice.set) {
        const res = await env.ASSETS.fetch(request);
        const out = new Response(res.body, res);
        out.headers.append('Set-Cookie', `bijou_lang=${choice.set}; Path=/; Max-Age=31536000; SameSite=Lax; Secure`);
        return out;
      }
    }
    if (request.method !== 'POST' || url.pathname !== '/') {
      return env.ASSETS.fetch(request);
    }
    // Only real requests from our own order form get through; anything else is dropped quietly.
    const origin = request.headers.get('Origin') || request.headers.get('Referer') || '';
    if (!/^https:\/\/(www\.)?bijou-invitations\.com(\/|$)/.test(origin)) {
      return new Response('forbidden', { status: 403 });
    }
    let form;
    try { form = await request.formData(); } catch (e) { return new Response('bad request', { status: 400 }); }
    if (String(form.get('bot-field') || '').trim()) return new Response('ok', { status: 200 });
    const names = String(form.get('names') || '').trim();
    const contact = String(form.get('contact') || '').trim();
    if (names.length < 2 || contact.length < 3) return new Response('bad request', { status: 400 });
    const lines = ['Нова заявка з сайту'];
    for (const [key, label] of FIELDS) {
      const value = String(form.get(key) || '').trim();
      if (value) lines.push(`${label}: ${value.slice(0, key === 'message' ? 1500 : 200)}`);
    }
    const text = lines.join('\n').slice(0, 4000);
    const sends = [];
    if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
      sends.push(fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: '🆕 ' + text }),
      }));
    }
    if (env.RESEND_API_KEY && env.ORDER_EMAIL_TO && env.ORDER_EMAIL_FROM) {
      sends.push(fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: env.ORDER_EMAIL_FROM, to: [env.ORDER_EMAIL_TO], subject: 'Нова заявка з сайту Bijou', text }),
      }));
    }
    if (!sends.length) return new Response('not configured', { status: 500 });
    const results = await Promise.all(sends);
    // Any failure makes the page fall back to its mailto link.
    const ok = results.every((r) => r.ok);
    return new Response(ok ? 'ok' : 'send error', { status: ok ? 200 : 502 });
  },
};
