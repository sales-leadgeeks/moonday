import { marked } from 'marked';

export const escapeHtml = (value: string) =>
	value.replace(
		/[&<>"']/g,
		(character) =>
			({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character] ??
			character
	);

function safeUrl(rawUrl: string | null | undefined) {
	// Browsers leave out line breaks and tabs, and read `/\host` as `//host`, which is another website.
	const value = rawUrl?.replace(/[\t\n\r]/g, '').trim() ?? '';
	if (/^(?:https?:|mailto:|tel:)/i.test(value)) return value;
	if (/^(?:\/(?![/\\])|\.{1,2}\/|#)/.test(value)) return value;
	return null;
}

/** Another website opens beside the conversation and not in its place. */
function linkTo(url: string, label: string, attributes = '') {
	const target = /^https?:/i.test(url) ? ' target="_blank"' : '';
	return `<a href="${escapeHtml(url)}"${attributes}${target} rel="noreferrer noopener">${label}</a>`;
}

const renderer = new marked.Renderer();

// Assistant responses are untrusted model output. Keep Markdown formatting,
// but render raw HTML and unsafe links as text instead of executable markup.
renderer.html = ({ text }) => escapeHtml(text);
/**
 * Behind a tag such as `<kbd>`, which opens nothing here, `marked` takes all text for finished HTML and leaves it as it is.
 * So whatever it says about that, text is escaped; only what is an entity already stays one.
 */
renderer.text = function (token) {
	if ('tokens' in token && token.tokens) return this.parser.parseInline(token.tokens);
	return token.text.replace(/&(?!(?:#\d{1,7}|#x[\da-f]{1,6}|\w+);)|[<>"']/gi, escapeHtml);
};
renderer.link = function ({ href, title, tokens }) {
	const label = this.parser.parseInline(tokens);
	const url = safeUrl(href);
	if (!url) return label;
	const titleAttribute = title ? ` title="${escapeHtml(title)}"` : '';
	return linkTo(url, label, titleAttribute);
};
// Loading a remote image would tell its server that, and when, a private reply was read. The policy in
// `vite.config.ts` blocks it as well; a link leaves the choice to the user.
renderer.image = ({ href, text }) => {
	const url = safeUrl(href);
	const label = escapeHtml(text || 'image');
	return url ? linkTo(url, label) : label;
};

/** `marked` takes time that grows with the square of a line like `- - - - …`. Three of them draw the same line. */
const LONG_RULE = /^([ \t]{0,3})([-*_])(?:[ \t]*\2){8,}[ \t]*$/gm;

export function renderSafeMarkdown(content: string) {
	return marked.parse(content.replace(LONG_RULE, '$1$2$2$2'), {
		breaks: true,
		gfm: true,
		renderer
	}) as string;
}
