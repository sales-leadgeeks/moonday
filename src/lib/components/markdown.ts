import { marked } from 'marked';

export const escapeHtml = (value: string) =>
	value.replace(
		/[&<>"']/g,
		(character) =>
			({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character] ??
			character
	);

function safeUrl(rawUrl: string | null | undefined) {
	const value = rawUrl?.trim() ?? '';
	if (/^(?:https?:|mailto:|tel:)/i.test(value)) return value;
	if (/^(?:\/(?!\/)|\.{1,2}\/|#)/.test(value)) return value;
	return null;
}

const renderer = new marked.Renderer();

// Assistant responses are untrusted model output. Keep Markdown formatting,
// but render raw HTML and unsafe links as text instead of executable markup.
renderer.html = ({ text }) => escapeHtml(text);
renderer.link = function ({ href, title, tokens }) {
	const label = this.parser.parseInline(tokens);
	const url = safeUrl(href);
	if (!url) return label;
	const titleAttribute = title ? ` title="${escapeHtml(title)}"` : '';
	return `<a href="${escapeHtml(url)}"${titleAttribute} rel="noreferrer noopener">${label}</a>`;
};
// Loading a remote image would tell its server that, and when, a private reply was read. The policy in
// `vite.config.ts` blocks it as well; a link leaves the choice to the user.
renderer.image = ({ href, text }) => {
	const url = safeUrl(href);
	const label = escapeHtml(text || 'image');
	return url ? `<a href="${escapeHtml(url)}" rel="noreferrer noopener">${label}</a>` : label;
};

export function renderSafeMarkdown(content: string) {
	return marked.parse(content, { breaks: true, gfm: true, renderer }) as string;
}
