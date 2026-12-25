import { sharingTexts } from '$lib/i18n/sharing-page';
import { formatList } from '$lib/i18n';
import { CO_VIEWER_MODES, type CoViewerMode } from '$lib/types/co-viewer';
import type { ImageAttachment, UrlContext } from '$lib/types/multimodal';

export interface CoViewerSubmission {
	content: string;
	mode: CoViewerMode;
	images: ImageAttachment[];
	urlContext?: UrlContext | null;
}

export interface CoViewerPayload {
	message: string;
	options: {
		doNotRemember: true;
		coViewerMode: CoViewerMode;
		images?: ImageAttachment[];
		urlContext?: UrlContext;
	};
}

/** Mirrors the `message` max length in the `/api/chat` request schema. */
export const MAX_CHAT_MESSAGE_LENGTH = 5000;

function textPrefix(mode: CoViewerMode): string {
	return `${sharingTexts.coViewing.brought} ${sharingTexts.coViewing[`${mode}_ask`]}\n\n`;
}

/** Every line marked as quoted, so that it never passes for something the user said. */
const asQuote = (text: string) =>
	text
		.split(/\r\n|[\n\r\u2028\u2029]/)
		.map((line) => `> ${line}`)
		.join('\n');

/** Room for the marks in front of the lines. */
const QUOTE_MARKS_LENGTH = 300;

/**
 * The longest pasted text that still fits the chat message limit once the
 * longest mode prefix is added.
 */
export const coViewerMaxContentLength = () =>
	MAX_CHAT_MESSAGE_LENGTH -
	QUOTE_MARKS_LENGTH -
	Math.max(...CO_VIEWER_MODES.map((mode) => textPrefix(mode).length));

function attachmentPhrase(imageCount: number, hasLink: boolean): string {
	const parts: string[] = [];
	if (imageCount > 0) parts.push(sharingTexts.coViewing.screenshots(imageCount));
	if (hasLink) parts.push(sharingTexts.coViewing.aLink);
	return formatList(parts, 'and');
}

/**
 * Build the `chatStore.sendMessage` arguments for "Bring something you saw".
 * Pure: attachments the user removed are simply absent from the submission, so
 * they are omitted from the request. Returns null when there is nothing to send.
 */
export function buildCoViewerPayload({
	content,
	mode,
	images,
	urlContext
}: CoViewerSubmission): CoViewerPayload | null {
	const text = content.trim().slice(0, coViewerMaxContentLength());
	const hasLink = Boolean(urlContext);
	if (!text && !images.length && !hasLink) return null;

	const shared = attachmentPhrase(images.length, hasLink);
	const message = text
		? `${textPrefix(mode)}${asQuote(text)}`.slice(0, MAX_CHAT_MESSAGE_LENGTH)
		: `${sharingTexts.coViewing.broughtAttached(shared)} ${sharingTexts.coViewing[`${mode}_ask`]}`;

	return {
		message,
		options: {
			doNotRemember: true,
			coViewerMode: mode,
			...(images.length ? { images } : {}),
			...(urlContext ? { urlContext } : {})
		}
	};
}
