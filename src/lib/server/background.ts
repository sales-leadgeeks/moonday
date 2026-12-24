import { logError } from './logging';

/**
 * Work that nobody waits for: it starts after the answer has gone out and may take a moment. It is kept
 * track of, so that the database is not closed underneath it.
 */
const running = new Set<Promise<void>>();

/** Starts `work` without waiting for it. A failure is logged; it must never matter to the user. */
export function runInBackground(operation: string, work: () => Promise<unknown>): void {
	const task = work()
		.then(() => {})
		.catch((error) => logError('background.failed', error, { operation }))
		.finally(() => running.delete(task));
	running.add(task);
}

/** Waits until everything started so far (and by it) has ended, but no longer than `limitMs`. */
export async function settleBackground(limitMs = 10_000): Promise<void> {
	let timer: ReturnType<typeof setTimeout> | undefined;
	const limit = new Promise<'late'>((resolve) => {
		timer = setTimeout(() => resolve('late'), limitMs);
	});
	try {
		while (running.size > 0) {
			if ((await Promise.race([Promise.all(running), limit])) === 'late') return;
		}
	} finally {
		clearTimeout(timer);
	}
}
