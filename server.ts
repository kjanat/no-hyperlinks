import { serve } from 'bun';
import adopt from './site/adopt.html';
import faq from './site/faq.html';
import home from './site/index.html';
import spec from './site/spec.html';

const server = serve({
	port: 3001,
	routes: {
		// ** HTML imports **
		// Bundle & route index.html to "/". This uses HTMLRewriter to scan
		// the HTML for `<script>` and `<link>` tags, runs Bun's JavaScript
		// & CSS bundler on them, transpiles any TypeScript, JSX, and TSX,
		// downlevels CSS with Bun's CSS parser and serves the result.
		'/': home,
		'/adopt': adopt,
		'/faq': faq,
		'/spec': spec,
	},

	// Enable development mode for:
	// - Detailed error messages
	// - Hot reloading (Bun v1.2.3+ required)
	development: true,
});

console.log(`Listening on ${server.url}`);
