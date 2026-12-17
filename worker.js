// Forwards form submissions (POST /) to a Telegram chat; serves static assets otherwise.
// Secrets/vars (set in Cloudflare, never in the repo): TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID (optional),
// RESEND_API_KEY, ORDER_EMAIL_TO, ORDER_EMAIL_FROM (optional; FROM must be a domain verified in Resend).
const SKIP = new Set(['lang', 'viewport', 'order', 'bot-field']);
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

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // Pages moved from the Love template to Noir: permanent redirects keep old links working.
    const path = url.pathname.replace(/\/$/, '');
    if ((request.method === 'GET' || request.method === 'HEAD') && MOVED[path]) {
      return Response.redirect(new URL(MOVED[path] + url.search, url.origin).toString(), 301);
    }
    // Visitors outside Ukraine always get the English version of a page (when one exists).
    if (request.method === 'GET' || request.method === 'HEAD') {
      const en = await englishFor(request, url, env);
      if (en) return new Response(null, { status: 302, headers: { Location: en, 'Cache-Control': 'no-store', Vary: 'CF-IPCountry' } });
    }
    if (request.method !== 'POST' || url.pathname !== '/') {
      return env.ASSETS.fetch(request);
    }
    const form = await request.formData();
    const lines = ['Нова заявка з сайту'];
    for (const [key, value] of form) {
      if (SKIP.has(key) || !String(value).trim()) continue;
      lines.push(`${key}: ${String(value).slice(0, 500)}`);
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
