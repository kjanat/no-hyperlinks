import { parseArgs } from 'node:util';
import fourOhFour from './site/404.html';
import adopt from './site/adopt.html';
import faq from './site/faq.html';
import home from './site/index.html';
import spec from './site/spec.html';

const HTML_EXTENSION_PATTERN = /\.html$/;
const CANONICAL_PATTERN = /<link rel="canonical" href="([^"]*)"/;
const MOVED_PERMANENTLY = 301;
const FOUND = 302;
const DISCOVERY_PAGE_PATHS = [
	'site/index.html',
	'site/spec.html',
	'site/adopt.html',
	'site/faq.html',
];

const sitemap = [
	'<?xml version="1.0" encoding="UTF-8"?>',
	'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
	...await Promise.all(
		DISCOVERY_PAGE_PATHS.map(async (path) => {
			const html = await Bun.file(path).text();
			const canonical = html.match(CANONICAL_PATTERN)?.[1];
			if (!canonical) throw new Error(`no canonical URL found in ${path}`);
			return `  <url>\n    <loc>${canonical}</loc>\n  </url>`;
		}),
	),
	'</urlset>',
	'',
].join('\n');

const { values } = parseArgs({
	options: {
		port: {
			type: 'string',
			short: 'p',
			default: Bun.env['PORT'] ?? '3001',
		},
	},
});
const { port } = values;

const server = Bun.serve({
	port,
	routes: {
		'/': home,
		'/spec': spec,
		'/adopt': adopt,
		'/faq': faq,
		'/robots.txt': new Response(Bun.file('site/public/robots.txt'), {
			headers: { 'Content-Type': 'text/plain; charset=utf-8' },
		}),
		'/sitemap.xml': new Response(sitemap, {
			headers: { 'Content-Type': 'application/xml; charset=utf-8' },
		}),
		'/*': (req) => {
			const { pathname } = new URL(req.url);
			if (!pathname.endsWith('.html')) {
				return Response.redirect('/404', FOUND);
			}
			const clean = pathname === '/index.html' ? '/' : pathname.replace(HTML_EXTENSION_PATTERN, '');
			return Response.redirect(clean, MOVED_PERMANENTLY);
		},
		'/404': fourOhFour,
	},
	development: { hmr: true, console: true },
});

console.log(`Listening on ${server.url}`);
