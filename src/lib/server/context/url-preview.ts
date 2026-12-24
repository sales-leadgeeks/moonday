import { say } from '$lib/server/messages';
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
			throw new InvalidPreviewUrlError(say.refusals.invalidLink);
		}
		throw new InvalidPreviewUrlError(
			isIPv4(new URL(value).hostname) ? say.refusals.privateLink : say.refusals.publicLinksOnly
		);
	}
}

export interface LinkPreview {
	url: string;
	title: string;
	content: string;
}

const FAILURE_MESSAGES: Record<PublicFetchFailure, () => string> = {
	invalid_url: () => say.refusals.linkCannotOpen,
	not_public: () => say.refusals.linkNotPublic,
	unreachable: () => say.refusals.linkUnreachable,
	timeout: () => say.refusals.linkTimeout,
	too_many_redirects: () => say.refusals.linkRedirects,
	too_large: () => say.refusals.linkTooLarge,
	unsupported_type: () => say.refusals.linkNoText,
	refused: () => say.refusals.linkRefused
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
		throw new ApiError(422, 'PREVIEW_UNAVAILABLE', FAILURE_MESSAGES[error.reason]());
	}
}
