import { describe, expect, it } from 'vitest';
import { renderSafeMarkdown } from '$lib/components/markdown';

describe('safe assistant markdown', () => {
	it('renders formatting while escaping raw HTML', () => {
		const html = renderSafeMarkdown('**hello** <img src=x onerror=alert(1)>');

		expect(html).toContain('<strong>hello</strong>');
		expect(html).not.toContain('<img');
		expect(html).toContain('&lt;img');
	});

	it('lets no HTML through that it did not write itself, however the pieces are put together', () => {
		// `marked` took everything behind `<kbd>` for finished HTML.
		expect(renderSafeMarkdown('a <kbd><img/src=x class=y> b')).toContain('&lt;img/src=x');
		const pieces = [
			...['<kbd>', '</kbd>', '<code>', '<pre>', '<script>', '<style>', '<!--', '<![CDATA[', '<'],
			...['<img/src=x', ' onerror=alert(1)', '>', '<svg/onload=1>', '<form/action=/api/data id=x>'],
			...[
				'**',
				'*',
				'`',
				'```\n',
				'[a](',
				')',
				'![b](',
				'"',
				"'",
				'|a|b|\n|-|-|\n|',
				'\n\n',
				'\n',
				'- '
			],
			...[
				'&lt;',
				'&#60;',
				'&',
				'\\\\',
				'\\\\<',
				'https://a.test/?q=<b>',
				'javascript:alert(1)',
				'words ',
				'~~',
				'> '
			]
		];
		const OWN =
			/^<(?:\/?(?:p|strong|em|del|code|pre|ul|ol|li|blockquote|h[1-6]|table|thead|tbody|tr)|br|hr|\/a|\/t[hd]|t[hd](?: align="(?:left|right|center)")?|ol start="\d+"|code class="language-[^"<>]*"|input (?:checked="" )?disabled="" type="checkbox"|a href="(?:https?:|mailto:|tel:|\/(?!\/)|\.{1,2}\/|#)[^"<>]*"(?: title="[^"<>]*")?(?: target="_blank")? rel="noreferrer noopener")>$/;
		let seed = 11;
		const next = (most: number) => (seed = (seed * 48_271) % 2_147_483_647) % most;
		for (let round = 0; round < 6_000; round++) {
			const text = Array.from({ length: 2 + next(9) }, () => pieces[next(pieces.length)]).join('');
			const html = renderSafeMarkdown(text);
			const foreign = (html.match(/<[^>]*>?/g) ?? []).filter((tag) => !OWN.test(tag));
			expect(foreign, JSON.stringify(text)).toEqual([]);
		}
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

	it('sees another website behind an address that looks like a page of MOONDAY', () => {
		for (const address of ['//evil.example/x', '/\\\\evil.example/x', '</\t/evil.example/x>']) {
			expect(renderSafeMarkdown(`[here](${address})`), address).not.toContain('<a ');
		}
		expect(renderSafeMarkdown('[here](/journal)')).toContain('href="/journal"');
	});
});
