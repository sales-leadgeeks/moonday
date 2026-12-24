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

const { main } = await import('./main');
const { runCleanups } = await import('./lifecycle');

let exitCode = 1;
try {
	exitCode = await main(process.argv.slice(2));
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

await runCleanups();
process.exitCode = exitCode;
