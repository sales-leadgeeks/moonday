import { describe, expect, it } from 'vitest';
import { audioFormat } from '../lib/server/audio-format';

const blob = (...parts: Array<string | number[]>) =>
	new Blob(parts.map((part) => (typeof part === 'string' ? part : new Uint8Array(part))));

describe('what a recording is', () => {
	it('is told by its first bytes', async () => {
		expect(await audioFormat(blob([0x1a, 0x45, 0xdf, 0xa3], 'sound'))).toBe('webm');
		expect(await audioFormat(blob('OggS', 'sound'))).toBe('ogg');
		expect(await audioFormat(blob([0, 0, 0, 24], 'ftypM4A sound'))).toBe('m4a');
	});

	it('is not told by what it is called', async () => {
		expect(await audioFormat(new File(['<svg/>'], 'a.webm', { type: 'audio/webm' }))).toBeNull();
		expect(await audioFormat(blob(''))).toBeNull();
	});
});
