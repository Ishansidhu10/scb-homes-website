// Builds every page into scb-homes-site/. Run: node tools/build.mjs
// Add --draft --out <folder> for a private copy that shows red "needs your details" boxes.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { scene } from './scene.mjs';
import { pages } from './pages.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const live = path.join(here, '../scb-homes-site');
const arg = n => { const i = process.argv.indexOf(n); return i < 0 ? null : process.argv[i + 1]; };
const draft = process.argv.includes('--draft');
const out = arg('--out') || live;
if (draft && path.resolve(out) === path.resolve(live)) throw new Error('Draft pages must not be written into the public folder. Use --out.');

const info = JSON.parse(fs.readFileSync(path.join(here, 'site-info.json'), 'utf8'));
const SITE = 'https://scbhomesinc.com', TEL = '780-263-8610';
const ver = f => crypto.createHash('md5').update(fs.readFileSync(path.join(live, f))).digest('hex').slice(0, 8);
const css = ver('css/styles.css'), js = ver('js/main.js');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const call = () => `<a class="btn" href="tel:+17802638610">Call ${TEL}</a>`;
const mail = info.publicEmail ? `<a href="mailto:${esc(info.publicEmail)}">${esc(info.publicEmail)}</a>` : '';
const gap = (t, d) => draft ? `<div class="gap"><b>${t}</b>${d}</div>` : '';

const Q = [
  ['project', 'What are you planning?', ['Legal suite', 'Regular basement', 'Two units in one house', 'Not sure yet']],
  ['current_state', 'What is the basement like now?', ['Unfinished', 'Partly finished', 'Finished, needs redoing', 'Existing suite to make legal']],
  ['size', 'Roughly how big is it?', ['Under 600 sq ft', '600 to 900 sq ft', '900 to 1,200 sq ft', 'Over 1,200 sq ft', 'Not sure']],
  ['timeline', 'When would you like to start?', ['As soon as possible', 'In 1 to 3 months', 'In 3 to 6 months', 'Just planning']],
  ['budget', 'What budget do you have in mind?', ['Under $50,000', '$50,000 to $80,000', '$80,000 to $120,000', 'Over $120,000', 'Not sure yet']]
];
const form = () => `<form id="estimate-form" class="card" name="estimate" method="POST" action="/thank-you" data-netlify="true" netlify-honeypot="bot-field">
<input type="hidden" name="form-name" value="estimate"><input type="hidden" name="subject" value="New estimate request from the website"><input type="hidden" name="page" value="">
<p class="hp"><label>Leave this empty <input name="bot-field" tabindex="-1" autocomplete="off"></label></p>
<div class="progress" hidden><span class="small" aria-live="polite"></span><div class="bar"><i></i></div></div>
${Q.map(q => `<fieldset><legend>${q[1]}</legend><div class="choices">${q[2].map(o => `<label><input type="radio" name="${q[0]}" value="${o}" required>${o}</label>`).join('')}</div></fieldset>`).join('\n')}
<fieldset><legend>How can we reach you?</legend><div class="fields"><label>Full name<input name="name" autocomplete="name" required></label><label>Phone<input name="phone" type="tel" autocomplete="tel" required></label><label>Email<input name="email" type="email" autocomplete="email" required></label><label>Neighbourhood<input name="neighbourhood" required></label></div>
<p class="small" style="margin:16px 0 0">We'll use this to contact you about your project. See our <a href="/privacy">privacy page</a>.</p></fieldset>
<p class="err" role="alert"></p><div class="nav"><button type="button" class="btn back" hidden>Back</button><button class="btn go next">Send my request</button></div></form>`;
const estimate = () => `<section class="band sky" id="estimate"><div class="w two"><div><h2>Get your free estimate</h2><p>Answer six short questions so we can prepare before we call. We typically reply within 1 to 2 business days.</p><p>Your request stays with SCB Homes. We don't sell it or send it to other contractors to quote.</p>${call()}</div>${form()}</div></section>`;

const NAV = [['/legal-suites', 'Legal suites'], ['/basement-development', 'Basements'], ['/costs', 'Costs'], ['/permits', 'Permits and rules'], ['/areas', 'Areas'], ['/about', 'About']];
const business = {
  '@type': 'GeneralContractor', '@id': SITE + '/#business', name: 'SCB Homes Inc.', url: SITE + '/', telephone: '+1-780-263-8610',
  logo: SITE + '/assets/icon-512.png', image: SITE + '/assets/share.png',
  address: { '@type': 'PostalAddress', addressLocality: 'Edmonton', addressRegion: 'AB', addressCountry: 'CA' },
  areaServed: { '@type': 'City', name: 'Edmonton' }, knowsAbout: ['Legal basement suites', 'Basement development', 'Secondary suite permits'],
  ...(info.publicEmail ? { email: info.publicEmail } : {})
};

function page(p) {
  const url = SITE + p.url;
  const cur = u => p.url === u ? ' aria-current="page"' : '';
  const graph = [business];
  if (p.service) graph.push({ '@type': 'Service', name: p.service, provider: { '@id': SITE + '/#business' }, areaServed: { '@type': 'City', name: 'Edmonton' }, url });
  const trail = p.parent ? [['/', 'Home'], ...(p.parent === true ? [] : [p.parent]), [p.url, p.name]] : null;
  if (trail) graph.push({ '@type': 'BreadcrumbList', itemListElement: trail.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t[1], item: SITE + t[0] })) });
  const hasForm = p.form !== false, go = hasForm ? '#estimate' : '/#estimate';
  const kind = p.kind ? ` data-kind="${p.kind}"` : '';
  const ctx = { info, gap, draft, call, scene, esc, mail };
  const crumbs = trail ? `<div class="w crumb">${trail.slice(0, -1).map(t => `<a href="${t[0]}">${t[1]}</a> / `).join('')}${p.name}</div>` : '';
  const aside = p.aside === false ? '' : `<aside><h2 style="margin-top:0;font-size:26px">${p.ask || 'Not sure what your basement needs?'}</h2><p>Tell us what you have. We'll check the height, windows and entrance before we price it.</p><a class="btn go" href="${go}"${kind}>Get my free estimate</a>${call()}</aside>`;
  const main = p.home ? p.body(ctx) : `${crumbs}<div class="w page"><article>${p.body(ctx)}</article>${aside}</div>`;
  const links = NAV.map(n => `<a href="${n[0]}"${cur(n[0])}>${n[1]}</a>`).join('');
  return `<!doctype html>
<html lang="en-CA"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)}</title><meta name="description" content="${esc(p.desc)}">
${p.noindex || draft ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<meta property="og:type" content="website"><meta property="og:site_name" content="SCB Homes"><meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(p.desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}/assets/share.png"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#2c4450"><link rel="icon" href="/assets/mark.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/assets/icon-512.png">
<link rel="preload" href="/fonts/fraunces.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/css/styles.css?v=${css}">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script></head>
<body><a class="skip" href="#main">Skip to content</a>
<header><div class="w"><a class="logo" href="/" aria-label="SCB Homes home"><img src="/assets/logo.svg" alt="SCB Homes" width="164" height="35"></a><nav class="top" aria-label="Main">${links}</nav><a class="btn" href="tel:+17802638610">${TEL}</a>
<details class="menu"><summary>Menu</summary><div>${links}<a href="/contact">Contact</a></div></details></div></header>
<main id="main">${main}${hasForm ? estimate() : ''}</main>
<footer><div class="w"><div><b>SCB Homes Inc.</b><p>Basement development and legal suites in Edmonton, Alberta.</p><a href="tel:+17802638610">${TEL}</a>${mail}${draft && !mail ? gap('Public email', 'The address to show on the site.') : ''}</div>
<div><b>Basements</b><a href="/legal-suites">Legal suites</a><a href="/basement-development">Basement development</a><a href="/costs">Costs</a><a href="/permits">Permits and suite rules</a></div>
<div><b>Areas</b>${pages.filter(x => x.area).map(x => `<a href="${x.url}">${x.name}</a>`).join('')}</div>
<div><b>Company</b><a href="/about">About</a><a href="/services">All services</a><a href="/multi-family-building">Multi-family building</a><a href="/single-family-building">Single-family building</a><a href="/contact">Contact</a><a href="/privacy">Privacy</a></div>
<p class="end">&copy; ${new Date().getFullYear()} SCB Homes Inc.${info.businessLicence ? ` City of Edmonton business licence ${esc(info.businessLicence)}.` : ''}</p></div></footer>
<div class="dock"><a class="btn" href="tel:+17802638610">Call</a><a class="btn go" href="${go}"${kind}>Get my free estimate</a></div>
<script src="/js/main.js?v=${js}" defer></script></body></html>
`;
}

if (out !== live) for (const d of ['assets', 'css', 'js', 'fonts']) fs.cpSync(path.join(live, d), path.join(out, d), { recursive: true });
for (const p of pages) {
  const f = path.join(out, p.url === '/' ? 'index.html' : p.url.slice(1) + '.html');
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, page(p));
}
const today = new Date().toLocaleDateString('en-CA');
fs.writeFileSync(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.filter(p => !p.noindex).map(p => `  <url><loc>${SITE}${p.url}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`${pages.length} pages written to ${out}${draft ? ' (draft)' : ''}`);
