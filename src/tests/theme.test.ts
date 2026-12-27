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
	it('sets data-theme on the document element, and colours the bar around the page', () => {
		const bar = { content: '' };
		const doc = {
			documentElement: { dataset: {} as Record<string, string> },
			querySelector: () => bar
		} as unknown as Document;
		applyTheme(doc, 'light');
		expect([doc.documentElement.dataset.theme, bar.content]).toEqual(['light', '#f3f7f6']);
		applyTheme(doc, 'dark');
		expect([doc.documentElement.dataset.theme, bar.content]).toEqual(['dark', '#061716']);
	});
});
