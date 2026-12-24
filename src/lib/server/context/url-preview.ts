import { isIPv4 } from 'node:net';
import { deepRead } from '../tools/browser';
import { createExecutionContext } from '../capabilities';
import { ApiError } from '../http/errors';
import { logWarn } from '../logging';
import { parsePublicUrl, PublicFetchError, type PublicFetchFailure } from '../net/public-fetch';

const MAX_PREVIEW_CHARACTERS = 5_000;

/** The URL itself is the problem; the message is written for the user. */
export class InvalidPreviewUrlError extends Error {
	constructor(message: string) {
		super(message);
		this.name = 'InvalidPreviewUrlError';
	}
}

/** Normalizes a link, or explains why it cannot be previewed. The network has the final say. */
export function validatePublicHttpUrl(value: string): string {
	try {
		return parsePublicUrl(value).toString();
	} catch (error) {
		if (!(error instanceof PublicFetchError)) throw error;
		if (error.reason === 'invalid_url') {
			throw new InvalidPreviewUrlError('Enter a valid public http(s) URL.');
		}
		throw new InvalidPreviewUrlError(
			isIPv4(new URL(value).hostname)
				? 'Private network URLs cannot be previewed.'
				: 'Only public http(s) URLs can be previewed.'
		);
	}
}

export interface LinkPreview {
	url: string;
	title: string;
	content: string;
}

const FAILURE_MESSAGES: Record<PublicFetchFailure, string> = {
	invalid_url: 'That link leads to an address MOONDAY cannot open.',
	not_public: 'That link leads to a private network, so MOONDAY did not open it.',
	unreachable: 'MOONDAY could not reach that site.',
	timeout: 'That site took too long to answer.',
	too_many_redirects: 'That link keeps redirecting.',
	too_large: 'That page is too large to preview.',
	unsupported_type: 'That link is not a page MOONDAY can read as text.',
	refused: 'That site did not let MOONDAY read the page.'
};

/** Fetches a link the user confirmed. The result goes back to them and is never stored. */
export async function previewLink(link: string, signal?: AbortSignal): Promise<LinkPreview> {
	let url: string;
	try {
		url = validatePublicHttpUrl(link);
	} catch (error) {
		if (!(error instanceof InvalidPreviewUrlError)) throw error;
		throw new ApiError(400, 'INVALID_PREVIEW_REQUEST', error.message);
	}

	try {
		const page = await deepRead(
			url,
			createExecutionContext({ capabilities: { tools: true, browser: true } }),
			signal
		);
		const content = [page.description, page.text].filter(Boolean).join('\n').trim();
		return {
			url,
			title: page.title.slice(0, 300) || new URL(page.url).hostname,
			content: content.replace(/\s+/g, ' ').slice(0, MAX_PREVIEW_CHARACTERS)
		};
	} catch (error) {
		if (!(error instanceof PublicFetchError)) throw error;
		// The reason only: a link can be as private as a message.
		logWarn('context.preview_failed', { operation: 'preview', code: error.reason });
		throw new ApiError(422, 'PREVIEW_UNAVAILABLE', FAILURE_MESSAGES[error.reason]);
	}
}
