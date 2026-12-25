#!/usr/bin/env bun
/**
 * MOONDAY terminal client entrypoint.
 *
 * The import order matters: the env shim must register SvelteKit's `$env/*`
 * virtual modules before any `$lib/server` module is resolved, so the real CLI
 * is pulled in with a dynamic import.
 */
import './env-shim';

import { redactSensitiveText, safeErrorMessage } from './errors';
import { supportAfterFailure } from './support';

// What the shared core logs is for whoever runs a server. Here it would end up between somebody's own lines, and
// the informative part even on stdout. With --debug all of it goes to stderr.
const log = process.argv.includes('--debug') ? console.error.bind(console) : () => {};
console.info = log;
console.warn = log;

const argv = process.argv.slice(2);
let exitCode = 1;
try {
	const { main } = await import('./main');
	exitCode = await main(argv);
} catch (error) {
	// Last-resort guard: ordinary user errors are handled inside main; this is
	// for truly unexpected failures. No stack traces unless --debug is on.
	const debug = process.argv.includes('--debug');
	if (debug) {
		// The stack starts with the message, which can hold private text; only the frames are printed.
		const frames = error instanceof Error ? (error.stack ?? '').match(/^\s+at .+$/gm) : null;
		console.error(redactSensitiveText([safeErrorMessage(error), ...(frames ?? [])].join('\n')));
	} else {
		console.error(`Error: ${safeErrorMessage(error)}`);
	}
}

// Whatever went wrong, and above all when the database is in use by the web app.
if (exitCode !== 0) supportAfterFailure(argv);

const { runCleanups } = await import('./lifecycle');
await runCleanups();
process.exitCode = exitCode;
