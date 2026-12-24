import { json } from '@sveltejs/kit';
import { getConfig } from '$lib/server/config';
import { ApiError, apiRoute } from '$lib/server/http';
import { assertDeclaredSize } from '$lib/server/http/body';
import { outboundFetch } from '$lib/server/net/outbound';

const MAX_AUDIO_BYTES = 12 * 1024 * 1024;
const MULTIPART_OVERHEAD_BYTES = 64 * 1024;
const AUDIO_TYPES = ['audio/webm', 'audio/ogg', 'audio/mp4'];

/** Sends a recording to the transcription provider and returns its text; the audio is not kept. */
export const POST = apiRoute(
	{
		operation: 'speech.transcribe',
		rateLimit: 'transcription',
		failure: {
			code: 'TRANSCRIPTION_ERROR',
			message: 'Unable to transcribe audio. Please try again.'
		}
	},
	async ({ event: { request } }) => {
		const { ai } = getConfig();
		const { apiKey, baseUrl } = ai.providers.groq;
		if (!apiKey) {
			throw new ApiError(
				503,
				'TRANSCRIPTION_UNAVAILABLE',
				'Dictation needs Groq, which is not set up here.'
			);
		}

		assertDeclaredSize(request, MAX_AUDIO_BYTES + MULTIPART_OVERHEAD_BYTES);
		const invalid = (message: string) => new ApiError(400, 'INVALID_AUDIO', message);
		let form: FormData;
		try {
			form = await request.formData();
		} catch {
			throw invalid('Record audio before requesting a transcript.');
		}
		const audio = form.get('audio');
		const language = form.get('language');
		if (!(audio instanceof File) || !audio.size) {
			throw invalid('Record audio before requesting a transcript.');
		}
		if (audio.size > MAX_AUDIO_BYTES || !AUDIO_TYPES.includes(audio.type.split(';')[0])) {
			throw invalid('Use a WebM, OGG, or MP4 recording smaller than 12 MB.');
		}
		if (ai.fake) return json({ text: 'This is a scripted transcript.' });

		const upstream = new FormData();
		upstream.append('file', audio, 'dictation.webm');
		upstream.append('model', 'whisper-large-v3');
		upstream.append('response_format', 'json');
		if (language === 'en' || language === 'id') upstream.append('language', language);
		const response = await outboundFetch(`${baseUrl}/audio/transcriptions`, {
			method: 'POST',
			headers: { Authorization: `Bearer ${apiKey}` },
			body: upstream,
			signal: request.signal
		});
		if (!response.ok) {
			throw new ApiError(
				502,
				'TRANSCRIPTION_FAILED',
				'Groq could not transcribe this recording. Please try again.'
			);
		}
		const data = (await response.json()) as { text?: unknown };
		return json({ text: typeof data.text === 'string' ? data.text : '' });
	}
);
