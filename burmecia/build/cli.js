#!/usr/bin/env node

/* Run a generate script by name, e.g. burmecia src */
/* Note: scripts read and write the project's files relative to the current folder, so run this from the project root (npm scripts do) */
const commands = {
	dist: 'dist-generate.js',
	public: 'public-generate.js',
	sitemap: 'sitemap-generate.js',
	src: 'src-generate.js',
};

/* Commands run from another package, by module name */
const packageCommands = {
	tokens: '@displaycoffee/common/tokens-generate',
};

const [command] = process.argv.slice(2);
const script = commands[command];
const packageScript = packageCommands[command];

if (script) {
	await import(`./scripts/${script}`);
} else if (packageScript) {
	await import(packageScript);
} else {
	console.error(
		`❌ Error: unknown command "${command ?? ''}". Use one of: ${[...Object.keys(commands), ...Object.keys(packageCommands)].join(', ')}.`,
	);
	process.exitCode = 1;
}
