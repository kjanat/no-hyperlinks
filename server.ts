import { serve } from 'bun';
import * as site from './site';

const server = serve({
	port: 3001,
	routes: {
		// ** HTML imports **
		// Bundle & route index.html to "/". This uses HTMLRewriter to scan
		// the HTML for `<script>` and `<link>` tags, runs Bun's JavaScript
		// & CSS bundler on them, transpiles any TypeScript, JSX, and TSX,
		// downlevels CSS with Bun's CSS parser and serves the result.
		'/': site.home,
		'/adopt': site.adopt,
		'/faq': site.faq,
		'/spec': site.spec,
	},

	// Enable development mode for:
	// - Detailed error messages
	// - Hot reloading (Bun v1.2.3+ required)
	development: true,
});

console.log(`Listening on ${server.url}`);
