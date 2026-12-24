import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiRequestError } from '../lib/api/client';
import { Autosave } from '../lib/journal/autosave.svelte';

describe('saving while somebody writes', () => {
	beforeEach(() => vi.useFakeTimers());
	afterEach(() => vi.useRealTimers());

	it('waits for a pause and then saves only the newest words', async () => {
		const saved: string[] = [];
		const autosave = new Autosave<string>(async (words) => void saved.push(words));
		for (const words of ['T', 'Th', 'The']) {
			autosave.change(words);
			await vi.advanceTimersByTimeAsync(300);
		}
		expect(saved).toEqual([]);
		expect(autosave.state).toBe('waiting');
		await vi.advanceTimersByTimeAsync(2_000);
		expect(saved).toEqual(['The']);
		expect(autosave.state).toBe('saved');
	});

	it('never has two saves under way, so an older version cannot win', async () => {
		const log: string[] = [];
		const answers: Array<() => void> = [];
		const autosave = new Autosave<string>((words) => {
			log.push(`start ${words}`);
			return new Promise((resolve) => answers.push(() => (log.push(`end ${words}`), resolve())));
		});
		autosave.change('one');
		await vi.advanceTimersByTimeAsync(1_000);
		autosave.change('two');
		const isSafe = autosave.flush();
		await vi.advanceTimersByTimeAsync(5_000);
		expect(log).toEqual(['start one']);
		answers[0]();
		await vi.advanceTimersByTimeAsync(0);
		answers[1]();
		expect(await isSafe).toBe(true);
		expect(log).toEqual(['start one', 'end one', 'start two', 'end two']);
	});

	it('keeps the words after a failure and tries again by itself', async () => {
		let isDown = true;
		const saved: string[] = [];
		const autosave = new Autosave<string>(async (words) => {
			if (isDown) throw new TypeError('fetch failed');
			saved.push(words);
		});
		autosave.change('Do not lose me');
		await vi.advanceTimersByTimeAsync(1_000);
		expect(autosave.state).toBe('failed');
		expect(await autosave.flush()).toBe(false);
		isDown = false;
		await vi.advanceTimersByTimeAsync(60_000);
		expect(saved).toEqual(['Do not lose me']);
		expect(autosave.state).toBe('saved');
		expect(autosave.failure).toBeNull();
	});

	it('does not repeat what the server refuses, until something changes', async () => {
		const save = vi.fn(async (words: string) => {
			if (words.length > 5) throw new ApiRequestError('VALIDATION_ERROR', 'Too long', 400);
		});
		const autosave = new Autosave<string>(save);
		autosave.change('Too long');
		await vi.advanceTimersByTimeAsync(120_000);
		expect(save).toHaveBeenCalledTimes(1);
		expect(autosave.state).toBe('failed');
		autosave.change('Short');
		await vi.advanceTimersByTimeAsync(1_000);
		expect(autosave.state).toBe('saved');
	});

	it('saves nothing more once it is discarded', async () => {
		const save = vi.fn(async () => {});
		const autosave = new Autosave<string>(save);
		autosave.change('Never mind');
		autosave.discard();
		await vi.advanceTimersByTimeAsync(60_000);
		expect(save).not.toHaveBeenCalled();
		expect(await autosave.flush()).toBe(true);
	});
});
