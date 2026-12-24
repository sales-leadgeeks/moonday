import { say } from '$lib/server/messages';
import { ApiError } from './errors';

export const DEFAULT_MAX_BODY_BYTES = 64 * 1024;

function tooLarge(): ApiError {
	return new ApiError(413, 'PAYLOAD_TOO_LARGE', say.refusals.payloadTooLarge);
}

/** Rejects by the declared length before anything is read. */
export function assertDeclaredSize(request: Request, maxBytes: number): void {
	const declared = Number(request.headers.get('content-length'));
	if (Number.isFinite(declared) && declared > maxBytes) throw tooLarge();
}

/** Reads the body as text, stopping as soon as it exceeds the limit rather than after buffering it. */
export async function readLimitedText(request: Request, maxBytes: number): Promise<string> {
	assertDeclaredSize(request, maxBytes);
	if (!request.body) return '';

	const reader = request.body.getReader();
	const decoder = new TextDecoder();
	let text = '';
	let size = 0;
	try {
		while (true) {
			const { done, value } = await reader.read();
			if (done) return text + decoder.decode();
			size += value.byteLength;
			if (size > maxBytes) throw tooLarge();
			text += decoder.decode(value, { stream: true });
		}
	} catch (error) {
		void reader.cancel().catch(() => {});
		if (error instanceof ApiError) throw error;
		throw new ApiError(400, 'BAD_REQUEST', say.refusals.bodyUnreadable);
	}
}

export async function readJsonBody(
	request: Request,
	{ maxBytes = DEFAULT_MAX_BODY_BYTES, optional = false } = {}
): Promise<unknown> {
	const text = await readLimitedText(request, maxBytes);
	if (!text.trim()) {
		if (optional) return {};
		throw new ApiError(400, 'BAD_REQUEST', say.refusals.bodyEmpty);
	}
	try {
		return JSON.parse(text);
	} catch {
		throw new ApiError(400, 'MALFORMED_JSON', say.refusals.bodyNotJson);
	}
}
