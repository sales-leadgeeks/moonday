import { LOCAL_PROVIDER, PROVIDER_NAMES } from '../config/provider-defaults';
import type { AiOffer } from '../types/ai';
import type { ExternalServices } from '../types/privacy';
import { aiRouter } from './ai/router';
import type { AIProviderName } from './ai/types';
import { getConfig, PROVIDER_FALLBACK_ORDER } from './config';
import { PROVIDER_CATALOG } from './config/catalog';
import { DEFAULT_PROVIDER_BASE_URLS } from './config/constants';
import { getRuntimeEnvironment } from './config/runtime';
import { isLocalHost } from './net/outbound';

/** What the browser needs to know to offer only what works here. */
export function describeAiOffer(): AiOffer {
	const { ai, localOnly } = getConfig();
	const providers = PROVIDER_NAMES.filter((name) => ai.providers[name].enabled).map((name) => ({
		name,
		label: PROVIDER_CATALOG[name].displayName,
		model: name === ai.defaultProvider ? ai.defaultModel : ai.providers[name].model,
		searchesWeb: !localOnly && PROVIDER_CATALOG[name].searchesWeb
	}));
	const isEnabled = (name: AIProviderName) => ai.providers[name].enabled;
	const reflects = aiRouter.route('reflection_deep').provider;
	const usual = [ai.defaultProvider, ...PROVIDER_FALLBACK_ORDER].find(isEnabled) ?? null;
	return {
		localOnly,
		usual,
		deeper: isEnabled(reflects) ? reflects : usual,
		providers,
		dictation: isEnabled('groq')
	};
}

/** Where that is, unless it is this machine. */
function hostElsewhere(address: string): string | null {
	if (!URL.canParse(address)) return address;
	const { host, hostname } = new URL(address);
	return /^(?:localhost|127\..*|\[::1\])$/.test(hostname) ? null : host;
}

/** Which outside services this installation can send something to, by name only. */
export async function describeExternalServices(): Promise<ExternalServices> {
	const { ai, localOnly } = getConfig();
	const environment = getRuntimeEnvironment();
	const configured = (Object.keys(PROVIDER_CATALOG) as AIProviderName[])
		// Scripted replies answer for every provider without contacting any.
		.filter((name) => !ai.fake && aiRouter.isProviderAvailable(name))
		.sort((a, b) => Number(b === ai.defaultProvider) - Number(a === ai.defaultProvider));
	/** With its address, where that is not the usual one: a gateway in between reads along. */
	const labelOf = (name: AIProviderName) => {
		const { displayName } = PROVIDER_CATALOG[name];
		const { baseUrl } = ai.providers[name];
		const elsewhere = hostElsewhere(baseUrl);
		return !elsewhere || elsewhere === new URL(DEFAULT_PROVIDER_BASE_URLS[name]).host
			? displayName
			: `${displayName} (${elsewhere})`;
	};
	const { SEARXNG_BASE_URL, KOKORO_TTS_URL } = environment;
	const searxng = SEARXNG_BASE_URL && hostElsewhere(SEARXNG_BASE_URL);
	let voice = KOKORO_TTS_URL ? hostElsewhere(KOKORO_TTS_URL) : null;
	// In this mode one that is not at home is never asked.
	if (voice && localOnly && !(await isLocalHost(voice.replace(/:\d+$/, '')))) voice = null;
	const labels = (names: AIProviderName[]) =>
		configured.filter((name) => names.includes(name)).map(labelOf);
	return {
		localOnly,
		staysWith:
			ai.defaultProvider === LOCAL_PROVIDER ? PROVIDER_CATALOG[LOCAL_PROVIDER].displayName : null,
		ai: labels(configured),
		// The same rules as `providerFor`.
		images: labels(['claude', 'kiwi', LOCAL_PROVIDER]),
		videos: labels(['kiwi']),
		webSearch: [
			SEARXNG_BASE_URL && (searxng ? `SearXNG (${searxng})` : 'SearXNG'),
			environment.TAVILY_API_KEY && 'Tavily',
			environment.BRAVE_SEARCH_API_KEY && 'Brave Search'
		].filter((name): name is string => !localOnly && Boolean(name)),
		transcription: configured.includes('groq') ? PROVIDER_CATALOG.groq.displayName : null,
		voiceElsewhere: voice
	};
}
