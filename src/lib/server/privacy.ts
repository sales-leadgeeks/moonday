import type { ExternalServices } from '../types/privacy';
import { aiRouter } from './ai/router';
import type { AIProviderName } from './ai/types';
import { getConfig } from './config';
import { PROVIDER_CATALOG } from './config/catalog';
import { getRuntimeEnvironment } from './config/runtime';

/** Which outside services this installation can send something to, by name only. */
export function describeExternalServices(): ExternalServices {
	const { ai } = getConfig();
	const environment = getRuntimeEnvironment();
	const configured = (Object.keys(PROVIDER_CATALOG) as AIProviderName[])
		// Scripted replies answer for every provider without contacting any.
		.filter((name) => !ai.fake && aiRouter.isProviderAvailable(name))
		.sort((a, b) => Number(b === ai.defaultProvider) - Number(a === ai.defaultProvider));
	const labels = (names: AIProviderName[]) =>
		configured
			.filter((name) => names.includes(name))
			.map((name) => PROVIDER_CATALOG[name].displayName);
	return {
		ai: labels(configured),
		// The same rules as `assertMediaSupported`.
		images: labels(['claude', 'kiwi']),
		videos: labels(['kiwi']),
		webSearch: [
			environment.SEARXNG_BASE_URL && 'SearXNG',
			environment.TAVILY_API_KEY && 'Tavily',
			environment.BRAVE_SEARCH_API_KEY && 'Brave Search'
		].filter((name): name is string => Boolean(name)),
		transcription: configured.includes('groq') ? PROVIDER_CATALOG.groq.displayName : null
	};
}
