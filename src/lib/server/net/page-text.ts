/**
 * Turns a web page into a title and readable text. It is a single pass over the markup rather than a
 * set of patterns, so a hostile page cannot make it slow, and nothing it returns is ever markup.
 */

/** Their content is never part of what a reader would call the text of the page. */
const SKIPPED = new Set([
	'script',
	'style',
	'noscript',
	'template',
	'svg',
	'iframe',
	'nav',
	'footer',
	'form',
	'aside'
]);
/** Their content is raw text up to the matching end tag. */
const RAW = new Set(['script', 'style', 'noscript', 'template', 'iframe', 'textarea', 'title']);
const BLOCKS =
	/^(p|div|section|article|main|header|h[1-6]|li|ul|ol|tr|table|blockquote|pre|br|hr|figcaption)$/;

const ENTITIES: Record<string, string> = {
	amp: '&',
	lt: '<',
	gt: '>',
	quot: '"',
	apos: "'",
	nbsp: ' ',
	mdash: '—',
	ndash: '–',
	hellip: '…',
	lsquo: '‘',
	rsquo: '’',
	ldquo: '“',
	rdquo: '”'
};

export function decodeEntities(text: string): string {
	return text.replace(/&(#x[0-9a-f]{1,6}|#\d{1,7}|[a-z]{2,8});/gi, (match, body: string) => {
		if (body[0] !== '#') return ENTITIES[body.toLowerCase()] ?? match;
		const code = /^#x/i.test(body) ? parseInt(body.slice(2), 16) : Number(body.slice(1));
		return code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff)
			? String.fromCodePoint(code)
			: '';
	});
}

const MAX_TITLE = 500;

const tidy = (text: string) => decodeEntities(text).replace(/\s+/g, ' ').trim();

function attributes(tag: string): Record<string, string> {
	const found: Record<string, string> = {};
	// The value is optional so that a name without one is stepped over whole. Requiring it would make the
	// search start again at every letter of a very long name.
	for (const [, name, value, double, single, bare] of tag.matchAll(
		/([\w:-]+)(\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g
	)) {
		if (value) found[name.toLowerCase()] = double ?? single ?? bare ?? '';
	}
	return found;
}

export interface PageText {
	title: string;
	description: string;
	text: string;
}

export function extractPageText(html: string, maxCharacters = 20_000): PageText {
	// Only ASCII letters: lower-casing others can change their length, and positions must agree.
	const lower = html.replace(/[A-Z]+/g, (letters) => letters.toLowerCase());
	const meta: Record<string, string> = {};
	const out: string[] = [];
	let title = '';
	let length = 0;
	let position = 0;
	let skipping: { name: string; depth: number } | null = null;

	while (position < html.length && length < maxCharacters) {
		const open = html.indexOf('<', position);
		const text = html.slice(position, open === -1 ? undefined : open);
		if (!skipping && text) {
			out.push(text);
			length += text.length;
		}
		if (open === -1) break;

		if (lower.startsWith('<!--', open)) {
			const end = html.indexOf('-->', open + 4);
			position = end === -1 ? html.length : end + 3;
			continue;
		}
		const close = html.indexOf('>', open + 1);
		if (close === -1) break;
		const name = /^<\/?([a-z][a-z0-9]*)/.exec(lower.slice(open, open + 24))?.[1];
		const isEnd = lower[open + 1] === '/';
		position = close + 1;
		if (!name) continue;

		if (skipping) {
			if (name === skipping.name) skipping.depth += isEnd ? -1 : 1;
			if (skipping.depth === 0) skipping = null;
			continue;
		}
		if (!isEnd && RAW.has(name)) {
			const end = lower.indexOf(`</${name}`, position);
			const content = html.slice(position, end === -1 ? undefined : end);
			if (name === 'title' && !title) title = tidy(content);
			const after = end === -1 ? -1 : html.indexOf('>', end);
			position = after === -1 ? html.length : after + 1;
			continue;
		}
		if (!isEnd && SKIPPED.has(name)) {
			skipping = { name, depth: 1 };
			continue;
		}
		if (!isEnd && name === 'meta') {
			const { property, name: metaName, content } = attributes(html.slice(open, close));
			const key = (property ?? metaName ?? '').toLowerCase();
			if (key && content && !meta[key]) meta[key] = tidy(content.slice(0, 2000));
		}
		if (BLOCKS.test(name)) out.push('\n');
	}

	const paragraphs = out
		.join('')
		.split('\n')
		.map(tidy)
		.filter((line) => line.length > 0);
	return {
		title: (meta['og:title'] || title || meta['twitter:title'] || '').slice(0, MAX_TITLE),
		description: meta['og:description'] || meta['description'] || '',
		text: paragraphs.join('\n').slice(0, maxCharacters)
	};
}
