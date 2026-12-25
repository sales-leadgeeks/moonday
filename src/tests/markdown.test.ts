import { describe, expect, it } from 'vitest';
import { renderSafeMarkdown } from '$lib/components/markdown';

describe('safe assistant markdown', () => {
	it('renders formatting while escaping raw HTML', () => {
		const html = renderSafeMarkdown('**hello** <img src=x onerror=alert(1)>');

		expect(html).toContain('<strong>hello</strong>');
		expect(html).not.toContain('<img');
		expect(html).toContain('&lt;img');
	});

	it('removes executable and tracking-prone URLs', () => {
		const html = renderSafeMarkdown(
			'[run](javascript:alert(1)) ![pixel](data:image/svg+xml,<svg>)'
		);

		expect(html).not.toContain('javascript:');
		expect(html).not.toContain('<img');
		expect(html).toContain('run');
	});

	it('keeps ordinary HTTPS links with safe attributes', () => {
		const html = renderSafeMarkdown('[MOONDAY](https://example.com)');

		expect(html).toContain('href="https://example.com"');
		expect(html).toContain('rel="noreferrer noopener"');
	});

	it('turns a remote image into a link instead of loading it', () => {
		const html = renderSafeMarkdown('![a "pixel"](https://tracker.example/p.png?id=1&u=2)');
		expect(html).not.toContain('<img');
		expect(html).toContain('<a href="https://tracker.example/p.png?id=1&amp;u=2"');
		expect(html).toContain('a &quot;pixel&quot;</a>');
	});

	it('draws a rule however long its line is, and takes no time over it', () => {
		const started = performance.now();
		for (const line of ['- '.repeat(20_000), '*'.repeat(20_000), '  _ _ _ _ _ _ _ _ _ _ _ _']) {
			expect(renderSafeMarkdown(`One\n\n${line}\n\nTwo`)).toMatch(
				/<p>One<\/p>\s*<hr>\s*<p>Two<\/p>/
			);
		}
		expect(performance.now() - started).toBeLessThan(500);
		// A short list of dashes, bold text and a table stay what they are.
		expect(renderSafeMarkdown('- one\n- two')).toContain('<li>two</li>');
		expect(renderSafeMarkdown('| a |\n| ---------------- |\n| b |')).toContain('<table>');
	});
});
