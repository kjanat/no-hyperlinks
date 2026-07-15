import { parseArgs } from 'node:util';
import fourOhFour from './site/404.html';
import adopt from './site/adopt.html';
import faq from './site/faq.html';
import home from './site/index.html';
import spec from './site/spec.html';

const HTML_EXTENSION_PATTERN = /\.html$/;
const MOVED_PERMANENTLY = 301;
const FOUND = 302;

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
