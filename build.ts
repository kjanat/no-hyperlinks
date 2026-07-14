import tailwind from 'bun-plugin-tailwind';

if (!import.meta.env.DEV) {
	await Bun.$`rm -rf dist/`;
}

const glob = new Bun.Glob('site/*.html');
const entrypoints = Array.from(glob.scanSync('.'));

const result = await Bun.build({
	entrypoints,
	outdir: './dist',
	minify: true,
	plugins: [tailwind],
});

if (!result.success) {
	for (const log of result.logs) {
		console.error(log);
	}
	process.exit(1);
}

for (const output of result.outputs) {
	if (output.path.endsWith('.js') && output.size === 0) {
		await Bun.$`rm ${output.path}`;
	}
}

await Bun.write('dist/llms.txt', Bun.file('site/llms.txt'));

console.log(`Built ${result.outputs.length} files`);
