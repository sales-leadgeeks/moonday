import { say } from '$lib/server/messages';
import { z } from 'zod';
import { ApiError, apiRoute } from '$lib/server/http';
import { getRuntimeEnvironment } from '$lib/server/config/runtime';
import { logWarn } from '$lib/server/logging';
import { outboundFetch } from '$lib/server/net/outbound';

const DEFAULT_KOKORO_URL = 'http://127.0.0.1:8880';
const DEFAULT_TIMEOUT_MS = 60_000;

function relayTimeoutMs(configured: string | undefined): number {
	const requested = Number(configured || DEFAULT_TIMEOUT_MS);
	return Number.isFinite(requested)
		? Math.min(Math.max(requested, 5_000), 120_000)
		: DEFAULT_TIMEOUT_MS;
}

/** Relays text to the local Kokoro service and streams its audio back; neither is kept. */
export const POST = apiRoute(
	{
		operation: 'speech.synthesize',
		rateLimit: 'speech',
		body: z.object({
			text: z.string().trim().min(1).max(2_000),
			voice: z.string().trim().min(1).max(64).optional(),
			speed: z.number().min(0.5).max(1.5).optional(),
			lang: z.literal('en-us'),
			/** The words are not to go anywhere else. Then a service that is not on this machine or network gets none. */
			mustStay: z.boolean().default(false)
		})
	},
	async ({ event, body: { mustStay, ...asked } }) => {
		const env = getRuntimeEnvironment();
		const timeout = AbortSignal.timeout(relayTimeoutMs(env.KOKORO_TTS_TIMEOUT_MS));
		let response: Response;
		try {
			response = await outboundFetch(
				`${env.KOKORO_TTS_URL || DEFAULT_KOKORO_URL}/v1/audio/speech`,
				{
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({
						...asked,
						voice: asked.voice || env.KOKORO_TTS_VOICE || 'af_sarah'
					}),
					// Interrupting playback in the browser also stops the synthesis.
					signal: AbortSignal.any([timeout, event.request.signal])
				},
				{ mustBeLocal: mustStay }
			);
		} catch {
			logWarn('speech.local_relay_unavailable', { route: '/api/speech', operation: 'relay' });
			throw timeout.aborted
				? new ApiError(504, 'LOCAL_TTS_TIMEOUT', say.refusals.speechTimeout)
				: new ApiError(503, 'LOCAL_TTS_UNAVAILABLE', say.refusals.speechUnavailable);
		}
		if (!response.ok) {
			throw new ApiError(502, 'LOCAL_TTS_FAILED', say.refusals.speechFailed);
		}
		return new Response(response.body, {
			headers: {
				'Content-Type': response.headers.get('content-type') || 'audio/wav',
				'Cache-Control': 'no-store'
			}
		});
	}
);
