import { describe, expect, it } from 'vitest';
import { whileItMoves } from '../lib/server/net/download';

/** Sends one letter every few milliseconds, and then nothing more, or the end. */
const slowly = (letters: number, everyMs: number, ends: boolean) => (signal: AbortSignal) => {
	const body = new ReadableStream<Uint8Array>({
		async start(controller) {
			signal.addEventListener('abort', () => controller.error(signal.reason));
			for (let sent = 0; sent < letters; sent++) {
				await new Promise((resolve) => setTimeout(resolve, everyMs));
				controller.enqueue(new TextEncoder().encode('x'));
			}
			if (ends) controller.close();
		}
	});
	return Promise.resolve(new Response(body, { status: 206, headers: { 'x-part': 'one' } }));
};

describe('a large download', () => {
	it('may take longer than the limit while something comes', async () => {
		const response = await whileItMoves(slowly(12, 15, true), 80);
		expect([response.status, response.headers.get('x-part')]).toEqual([206, 'one']);
		expect(await response.text()).toBe('x'.repeat(12));
	});

	it('ends when it stands still, before or after it began', async () => {
		const response = await whileItMoves(slowly(2, 5, false), 60);
		await expect(response.text()).rejects.toMatchObject({ name: 'TimeoutError' });
		const never = (signal: AbortSignal) =>
			new Promise<Response>((_, reject) =>
				signal.addEventListener('abort', () => reject(signal.reason as Error))
			);
		await expect(whileItMoves(never, 20)).rejects.toMatchObject({ name: 'TimeoutError' });
	});
});
