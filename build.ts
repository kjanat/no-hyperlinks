import process from 'node:process';
import tailwind from 'bun-plugin-tailwind';
import pkg from './package.json' with { type: 'json' };
import toml from './wrangler.toml' with { type: 'toml' };

const SITE_URL = `https://${toml.routes[0].pattern}/`;

const HTML_EXTENSION_PATTERN = /\.html$/;
const TITLE_PATTERN = /<title>([^<]*)<\/title>/;
const DESCRIPTION_PATTERN = /<meta\s+name="description"\s+content="([^"]*)"/s;
const CANONICAL_PATTERN = /<link rel="canonical" href="([^"]*)"/;
const MAIN_PATTERN = /<main[^>]*>([\s\S]*)<\/main>/;
const LEADING_BANNER_COMMENT_PATTERN = /^\/\*![\s\S]*?\*\/\s*/;

const MARKDOWN_PAGES = {
	'README.md': 'index.md',
	'docs/adoption.md': 'adopt.md',
	'docs/faq.md': 'faq.md',
	'docs/spec.md': 'spec.md',
} as const;

const isDev = Bun.env['DEV'] !== undefined;
const isPreviewDeployment = Bun.env['WORKERS_CI_BRANCH'] !== 'master';
if (!isDev) await Bun.$`rm -rf dist/`;

const glob = new Bun.Glob('site/*.html');
const entrypoints = Array.from(glob.scanSync('.'));

const result = await Bun.build({
	entrypoints,
	minify: true,
	plugins: [tailwind],
	publicPath: (isDev || isPreviewDeployment) ? undefined : SITE_URL,
	target: 'browser',
});

if (!result.success) {
	for (const log of result.logs) console.error(log);
	process.exit(1);
}

const dropped = new Set(result.outputs.filter((output) => output.size === 0).map((output) => assetName(output.path)));
const written = result.outputs.filter((output) => output.size > 0);

await Promise.all(written.map((output) => writeOutput(output, dropped)));

await Promise.all([
	writeLlmsFiles(entrypoints.filter((path) => !path.endsWith('/404.html'))),
	writeSitemap(entrypoints.filter((path) => !path.endsWith('/404.html'))),
	writeMarkdownPages(),
	copyPublicFiles(),
]);

console.log(`Built ${written.length} files`);

interface Page {
	title: string;
	description: string;
	canonical: string;
	body: string;
}

async function copyPublicFiles(): Promise<void> {
	const publicGlob = new Bun.Glob('site/public/**/*');
	const paths = Array.from(publicGlob.scanSync('.'));
	await Promise.all(
		paths.map((path) => Bun.write(`dist/${path.slice('site/public/'.length)}`, Bun.file(path))),
	);
}

async function writeMarkdownPages(): Promise<void> {
	await Promise.all(
		Object.entries(MARKDOWN_PAGES).map(([source, output]) => Bun.write(`dist/raw/${output}`, Bun.file(source))),
	);
}

async function writeSitemap(paths: string[]): Promise<void> {
	const pages = await Promise.all(paths.map(readPage));
	const urls = pages.map((page) => page.canonical);
	const sitemap = `\
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...urls.flatMap((url) => [`\t<url><loc>${escapeXml(url)}</loc></url>`])].join('\n')}
</urlset>
`;

	await Bun.write('dist/sitemap.xml', sitemap);
}

async function writeOutput(o: Bun.BuildArtifact, d: Set<string>): Promise<void> {
	const path = `dist/${assetName(o.path)}`;

	if (path.endsWith('.css')) {
		const css = (await o.text()).replace(LEADING_BANNER_COMMENT_PATTERN, '');
		await Bun.write(path, css);
		return;
	}

	if (!path.endsWith('.html')) {
		await Bun.write(path, o);
		return;
	}

	const html = new HTMLRewriter()
		.on('script[src]', {
			element(el) {
				const src = el.getAttribute('src');
				if (src && d.has(assetName(src))) {
					el.remove();
				}
			},
		})
		.on('a[href]', {
			element(el) {
				const href = el.getAttribute('href');
				if (href) {
					el.setAttribute('href', toCleanPath(href));
				}
			},
		})
		.transform(await o.text());

	await Bun.write(path, html);
}

function assetName(pathOrUrl: string): string {
	return pathOrUrl.split('/').pop() ?? pathOrUrl;
}

function toCleanPath(href: string): string {
	if (!href.endsWith('.html')) return href;
	const name = href.replace(HTML_EXTENSION_PATTERN, '');
	return name === 'index' ? '/' : `/${name}`;
}

async function writeLlmsFiles(paths: string[]): Promise<void> {
	const pages = await Promise.all(paths.map(readPage));
	const home = pages.find((page) => new URL(page.canonical).pathname === '/');

	if (!home) throw new Error('no page has a canonical URL at the site root');

	const rest = pages.filter((page) => page !== home);

	const index = [
		`# ${pkg.name}`,
		'',
		`> ${home.description}`,
		'',
		'## Docs',
		'',
		...rest.map((page) => `- [${linkLabel(page.title)}](${page.canonical}): ${page.description}`),
		'',
	].join('\n');

	const full = [
		`# ${pkg.name} — Full Documentation`,
		'',
		`> ${home.description}`,
		...pages.flatMap((page) => [
			'',
			'---',
			'',
			`## ${page.title}`,
			'',
			`Source: ${page.canonical}`,
			'',
			page.body,
		]),
		'',
	].join('\n');

	await Bun.write('dist/llms.txt', fmtWithDprint(index));
	await Bun.write('dist/llms-full.txt', fmtWithDprint(full));
}

async function readPage(path: string): Promise<Page> {
	const html = await Bun.file(path).text();
	return {
		title: matchOne(html, TITLE_PATTERN),
		description: matchOne(html, DESCRIPTION_PATTERN),
		canonical: matchOne(html, CANONICAL_PATTERN),
		body: htmlToText(matchOne(html, MAIN_PATTERN)),
	};
}

function matchOne(html: string, pattern: RegExp): string {
	const match = html.match(pattern);
	if (!match?.[1]) {
		throw new Error(`pattern not found: ${pattern}`);
	}
	return match[1].trim();
}

function linkLabel(title: string): string {
	return title.split('|')[0]?.trim() ?? title;
}

function htmlToText(html: string): string {
	let text = html;
	const codeBlocks: string[] = [];

	text = text.replace(
		/<pre[^>]*><code[^>]*>([\s\S]*?)<\/code><\/pre>/g,
		(_match, code: string) => {
			const token = `@@CODE_BLOCK_${codeBlocks.length}@@`;
			codeBlocks.push(`\`\`\`\n${decodeEntities(code).trim()}\n\`\`\``);
			return `\n${token}\n`;
		},
	);
	text = text.replace(/<strong[^>]*>([\s\S]*?)<\/strong>/g, (_match, s: string) => `**${collapse(s)}**`);
	text = text.replace(/<code[^>]*>([\s\S]*?)<\/code>/g, (_match, s: string) => `\`${collapse(s)}\``);
	text = text.replace(
		/<a\s+[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g,
		(_match, href: string, label: string) => `[${collapse(label)}](${resolveUrl(href)})`,
	);
	text = text.replace(/<table[^>]*>([\s\S]*?)<\/table>/g, (_match, body: string) => {
		const rows = [...body.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map((row) =>
			[...(row[1] ?? '').matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/g)].map((cell) => collapse(cell[1] ?? ''))
		);
		const [header, ...body_] = rows;
		if (!header) {
			return '';
		}
		const separator = header.map(() => '---');
		const lines = [header, separator, ...body_].map((cells) => `| ${cells.join(' | ')} |`);
		return `\n${lines.join('\n')}\n`;
	});
	text = text.replace(/<h1[^>]*>([\s\S]*?)<\/h1>/g, (_match, s: string) => `\n# ${collapse(s)}\n`);
	text = text.replace(/<h2[^>]*>([\s\S]*?)<\/h2>/g, (_match, s: string) => `\n## ${collapse(s)}\n`);
	text = text.replace(/<h3[^>]*>([\s\S]*?)<\/h3>/g, (_match, s: string) => `\n### ${collapse(s)}\n`);
	text = text.replace(/<li[^>]*>([\s\S]*?)<\/li>/g, (_match, s: string) => `\n- ${collapse(s)}`);
	text = text.replace(/<p[^>]*>([\s\S]*?)<\/p>/g, (_match, s: string) => `\n${collapse(s)}\n`);

	text = text.replace(/<[^>]+>/g, '');
	text = decodeEntities(text);
	text = text.split('\n').map((line) => line.trim()).join('\n');
	text = text.replace(/\n{3,}/g, '\n\n').trim();

	for (const [index, block] of codeBlocks.entries()) {
		text = text.replace(`@@CODE_BLOCK_${index}@@`, block);
	}
	return text;
}

function collapse(s: string): string {
	return s.replace(/\s+/g, ' ').trim();
}

function decodeEntities(s: string): string {
	return s
		.replaceAll('&lt;', '<')
		.replaceAll('&gt;', '>')
		.replaceAll('&quot;', '"')
		.replaceAll('&#39;', "'")
		.replaceAll('&amp;', '&');
}

function resolveUrl(href: string): string {
	return href.startsWith('http') ? href : new URL(toCleanPath(href), SITE_URL).toString();
}

function escapeXml(s: string): string {
	return s
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&apos;');
}

function fmtWithDprint(s: string, parser = 'md'): string {
	const r = Bun.spawnSync({
		cmd: ['dprint', 'fmt', '--stdin', parser],
		stdin: new TextEncoder().encode(s),
	});
	if (r.exitCode !== 0) {
		throw new Error(`dprint failed: ${r.stderr}`);
	}
	return r.stdout.toString();
}

await Bun.$`bun svg-to-ico generate site/favicon.svg --out-dir dist`.cwd(import.meta.dir).quiet();
