import { logWarn } from '$lib/server/logging';
import { say } from '$lib/server/messages';
import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { LOCAL_PROVIDER, PROVIDER_NAMES } from '$lib/config/provider-defaults';
import { chosenFor } from '$lib/server/chat/who-answers';
import { describeAiOffer } from '$lib/server/privacy';
import { getConfig } from '$lib/server/config';
import { ApiError, userRoute } from '$lib/server/http';
import { assertDeclaredSize } from '$lib/server/http/body';
import { audioFormat } from '$lib/server/audio-format';
import { outboundFetch } from '$lib/server/net/outbound';

const whoSchema = z.object({
	conversationId: z.uuid().optional(),
	provider: z.enum(PROVIDER_NAMES).optional(),
	isChosenHere: z.stringbool().default(false)
});

const MAX_AUDIO_BYTES = 12 * 1024 * 1024;
const MULTIPART_OVERHEAD_BYTES = 64 * 1024;
/** Sends a recording to the transcription provider and returns its text; the audio is not kept. */
const TIME_LIMIT_MS = 60_000;

export const POST = userRoute(
	{
		operation: 'speech.transcribe',
		rateLimit: 'transcription',
		// Nothing is stored.
		onlyReads: true,
		failure: {
			code: 'TRANSCRIPTION_ERROR',
			message: () => say.refusals.transcriptionFailed
		}
	},
	async ({ user, event: { request } }) => {
		const { ai } = getConfig();
		const { apiKey, baseUrl } = ai.providers.groq;
		if (!apiKey) {
			throw new ApiError(503, 'TRANSCRIPTION_UNAVAILABLE', say.refusals.dictationNotSetUp);
		}

		assertDeclaredSize(request, MAX_AUDIO_BYTES + MULTIPART_OVERHEAD_BYTES);
		const invalid = (message: string) => new ApiError(400, 'INVALID_AUDIO', message);
		let form: FormData;
		try {
			form = await request.formData();
		} catch {
			throw invalid(say.refusals.recordFirst);
		}
		const audio = form.get('audio');
		const language = form.get('language');
		if (!(audio instanceof File) || !audio.size) {
			throw invalid(say.refusals.recordFirst);
		}
		const extension = await audioFormat(audio);
		if (audio.size > MAX_AUDIO_BYTES || !extension) {
			throw invalid(say.refusals.wrongRecording);
		}
		// The browser does not offer it either, but cannot know what another device has chosen since.
		const { data: asked } = whoSchema.safeParse(Object.fromEntries(form));
		if (!asked) throw invalid(say.refusals.wrongRecording);
		const { conversationId, provider, isChosenHere } = asked;
		const chosen = await chosenFor(user.id, conversationId, provider, isChosenHere);
		const answering = chosen ?? describeAiOffer().usual;
		if (answering === LOCAL_PROVIDER) {
			throw new ApiError(409, 'DICTATION_LEAVES', say.refusals.dictationLeaves);
		}
		if (ai.fake) return json({ text: 'This is a scripted transcript.' });

		const upstream = new FormData();
		upstream.append('file', audio, `dictation.${extension}`);
		upstream.append('model', 'whisper-large-v3');
		upstream.append('response_format', 'json');
		if (language === 'en' || language === 'id') upstream.append('language', language);
		const response = await outboundFetch(`${baseUrl}/audio/transcriptions`, {
			method: 'POST',
			headers: { Authorization: `Bearer ${apiKey}` },
			body: upstream,
			// A minute of speech takes a few seconds.
			signal: AbortSignal.any([request.signal, AbortSignal.timeout(TIME_LIMIT_MS)])
		}).catch((error: unknown) => {
			if (request.signal.aborted) throw error;
			logWarn('transcribe.no_answer', { operation: 'transcribe' });
			throw new ApiError(502, 'TRANSCRIPTION_FAILED', say.refusals.transcriptionFailed);
		});
		if (!response.ok) {
			throw new ApiError(502, 'TRANSCRIPTION_FAILED', say.refusals.transcriptionFailed);
		}
		const data = (await response.json()) as { text?: unknown };
		return json({ text: typeof data.text === 'string' ? data.text : '' });
	}
);
