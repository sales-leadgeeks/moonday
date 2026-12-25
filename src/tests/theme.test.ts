import { describe, expect, it } from 'vitest';
import { applyTheme, resolveTheme } from '$lib/theme/theme';

describe('resolveTheme', () => {
	it('honours explicit preferences regardless of the system', () => {
		expect(resolveTheme('dark', true)).toBe('dark');
		expect(resolveTheme('light', false)).toBe('light');
	});

	it('follows the system when the preference is system', () => {
		expect(resolveTheme('system', true)).toBe('light');
		expect(resolveTheme('system', false)).toBe('dark');
	});
});

describe('applyTheme', () => {
	it('sets data-theme on the document element', () => {
		const doc = {
			documentElement: { dataset: {} as Record<string, string> }
		} as unknown as Document;
		applyTheme(doc, 'light');
		expect(doc.documentElement.dataset.theme).toBe('light');
		applyTheme(doc, 'dark');
		expect(doc.documentElement.dataset.theme).toBe('dark');
	});
});
