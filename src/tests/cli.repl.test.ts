import { PassThrough } from 'node:stream';
import { createInterface } from 'node:readline';
import { describe, expect, it, vi } from 'vitest';

vi.mock('$lib/server/db', () => ({ db: {} }));
vi.mock('../cli/session', () => ({}));
vi.mock('../cli/notes', () => ({}));

import { Lines } from '../cli/repl';

describe('what is typed or pasted at the prompt', () => {
	const open = () => {
		const input = new PassThrough();
		const lines = new Lines(createInterface({ input, output: new PassThrough() }));
		return { input, lines };
	};

	it('keeps every line that was pasted, as one message', async () => {
		const { input, lines } = open();
		const message = lines.ask();
		input.write('Hari ini capek banget.\nTadi ribut di kantor.\nPengen cerita.\n');
		expect(await message).toBe('Hari ini capek banget.\nTadi ribut di kantor.\nPengen cerita.');
	});

	it('does not wait for each line of a long paste', async () => {
		const { input, lines } = open();
		const message = lines.ask();
		const pasted = Array.from({ length: 200 }, (_, index) => `line ${index}`).join('\n');
		const begun = performance.now();
		input.write(`${pasted}\n`);
		expect(await message).toBe(pasted);
		expect(performance.now() - begun).toBeLessThan(1_500);
	});

	it('loses nothing that arrives behind a command or while nobody asks', async () => {
		const { input, lines } = open();
		const command = lines.ask();
		input.write('/help\nAnd this one.\n');
		expect(await command).toBe('/help');
		expect(await lines.ask()).toBe('And this one.');
		// While a reply is being written.
		input.write('Typed too early.\n/history\n');
		await new Promise((resolve) => setTimeout(resolve, 20));
		expect(await lines.ask()).toBe('Typed too early.');
		expect(await lines.ask()).toBe('/history');
	});

	it('goes on after a backslash, and ends with the input', async () => {
		const { input, lines } = open();
		const message = lines.ask();
		input.write('First \\\n');
		await new Promise((resolve) => setTimeout(resolve, 100));
		input.write('second\n');
		expect(await message).toBe('First \nsecond');
		input.end();
		expect(await lines.ask()).toBeNull();
	});
});
