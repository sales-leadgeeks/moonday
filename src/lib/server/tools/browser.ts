import { assertNotLocalOnly, outboundFetch } from '../net/outbound';
import { fetchPublicPage } from '../net/public-fetch';
import { extractPageText, type PageText } from '../net/page-text';
import {
	DEFAULT_CHAT_EXECUTION_CONTEXT,
	assertToolRequestAllowed,
	assertCapabilitiesAllowed,
	CapabilityRequestError,
	type ExecutionContext
} from '../capabilities';
import { getRuntimeEnvironment } from '../config/runtime';
import { logError, logWarn } from '../logging';
import { toolResult } from '../prompts/untrusted';

export interface SearchResult {
	title: string;
	url: string;
	snippet: string;
}

export interface SearXNGResult {
	title: string;
	url: string;
	content?: string;
	snippet?: string;
}

/** A reply waits for the results. */
const SEARCH_TIMEOUT_MS = 6_000;

/** Asks the SearXNG that was set up. There is no default: the privacy page names every service that is asked. */
export async function fetchFromSearXNG(query: string): Promise<SearchResult[]> {
	const baseUrl = getRuntimeEnvironment().SEARXNG_BASE_URL;
	if (!baseUrl) throw new Error('SEARXNG_BASE_URL is not configured');
	const url = `${baseUrl}/search?q=${encodeURIComponent(query)}&format=json&categories=general`;

	const controller = new AbortController();
	const timeoutId = setTimeout(() => {
		controller.abort();
	}, SEARCH_TIMEOUT_MS);

	try {
		const res = await outboundFetch(url, {
			signal: controller.signal,
			headers: {
				Accept: 'application/json'
			}
		});

		if (!res.ok) {
			throw new Error(`SearXNG returned status ${res.status}: ${res.statusText}`);
		}

		const data = (await res.json()) as { results?: SearXNGResult[] };
		const results = data.results || [];

		// Ambil 3 hasil teratas (slice(0, 3)) dan mapping ke format standar
		return results.slice(0, 3).map((r) => ({
			title: r.title || 'Untitled',
			url: r.url || '',
			snippet: r.content || r.snippet || ''
		}));
	} finally {
		clearTimeout(timeoutId);
	}
}

/**
 * Fetch search results from Tavily Search API.
 */
export async function fetchFromTavily(query: string): Promise<SearchResult[]> {
	const tavilyKey = getRuntimeEnvironment().TAVILY_API_KEY;
	if (!tavilyKey) {
		throw new Error('TAVILY_API_KEY is not configured');
	}

	const res = await outboundFetch('https://api.tavily.com/search', {
		method: 'POST',
		signal: AbortSignal.timeout(SEARCH_TIMEOUT_MS),
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({
			api_key: tavilyKey,
			query,
			search_depth: 'basic',
			max_results: 5
		})
	});

	if (!res.ok) {
		throw new Error(`Tavily search API responded with status ${res.status}: ${res.statusText}`);
	}

	const data = (await res.json()) as unknown;
	if (
		data &&
		typeof data === 'object' &&
		'results' in data &&
		Array.isArray((data as { results: unknown[] }).results)
	) {
		return (
			data as {
				results: Array<{ title?: string; url?: string; content?: string; snippet?: string }>;
			}
		).results.map((r) => ({
			title: r.title || 'Untitled',
			url: r.url || '',
			snippet: r.content || r.snippet || ''
		}));
	}
	return [];
}

/**
 * Fetch search results from Brave Search API.
 */
export async function fetchFromBrave(query: string): Promise<SearchResult[]> {
	const braveKey = getRuntimeEnvironment().BRAVE_SEARCH_API_KEY;
	if (!braveKey) {
		throw new Error('BRAVE_SEARCH_API_KEY is not configured');
	}

	const url = new URL('https://api.search.brave.com/res/v1/web/search');
	url.searchParams.set('q', query);
	url.searchParams.set('count', '5');

	const res = await outboundFetch(url.toString(), {
		signal: AbortSignal.timeout(SEARCH_TIMEOUT_MS),
		headers: {
			Accept: 'application/json',
			'X-Subscription-Token': braveKey
		}
	});

	if (!res.ok) {
		throw new Error(`Brave search API responded with status ${res.status}: ${res.statusText}`);
	}

	const data = (await res.json()) as unknown;
	if (
		data &&
		typeof data === 'object' &&
		'web' in data &&
		Array.isArray((data as { web: { results: unknown[] } }).web.results)
	) {
		return (
			data as {
				web: {
					results: Array<{ title?: string; url?: string; description?: string; snippet?: string }>;
				};
			}
		).web.results.map((r) => ({
			title: r.title || 'Untitled',
			url: r.url || '',
			snippet: r.description || r.snippet || ''
		}));
	}
	return [];
}

/** Asks one service after the other. `null` when none of them answered, which is not the same as finding nothing. */
async function askSearchServices(query: string): Promise<SearchResult[] | null> {
	const { SEARXNG_BASE_URL, TAVILY_API_KEY, BRAVE_SEARCH_API_KEY } = getRuntimeEnvironment();
	const services = [
		{ name: 'searxng', isSetUp: SEARXNG_BASE_URL, ask: fetchFromSearXNG },
		{ name: 'tavily', isSetUp: TAVILY_API_KEY, ask: fetchFromTavily },
		{ name: 'brave', isSetUp: BRAVE_SEARCH_API_KEY, ask: fetchFromBrave }
	];
	let isAnswered = false;
	for (const { name, isSetUp, ask } of services) {
		if (!isSetUp) continue;
		try {
			const results = await ask(query);
			// One's own search engine asks others, and finds nothing when those refuse it.
			if (results.length > 0 || name !== 'searxng') return results;
			isAnswered = true;
		} catch {
			logWarn('web_search.provider_failed', { operation: name });
		}
	}
	if (isAnswered) return [];
	logWarn('web_search.unavailable', { operation: 'provider_chain' });
	return null;
}

export async function webSearch(
	query: string,
	executionContext: ExecutionContext = DEFAULT_CHAT_EXECUTION_CONTEXT
): Promise<SearchResult[]> {
	assertToolRequestAllowed(executionContext, { requiredCapabilities: ['browser'] });
	return (await askSearchServices(query)) ?? [];
}

const MAX_PAGE_CHARACTERS = 6_000;

/** Reads a public web page as plain text. Pages are fetched directly, without a relay service. */
export async function deepRead(
	url: string,
	executionContext: ExecutionContext = DEFAULT_CHAT_EXECUTION_CONTEXT,
	signal?: AbortSignal
): Promise<PageText & { url: string }> {
	assertToolRequestAllowed(executionContext, { requiredCapabilities: ['browser'] });
	const page = await fetchPublicPage(url, {}, signal);
	const content = page.contentType.startsWith('text/plain')
		? { title: '', description: '', text: page.text.slice(0, MAX_PAGE_CHARACTERS) }
		: extractPageText(page.text, MAX_PAGE_CHARACTERS);
	return { url: page.url, ...content };
}

/**
 * OpenAI Tool Specification for Groq
 */
export const searchToolsSpecification = [
	{
		type: 'function',
		function: {
			name: 'web_search',
			description:
				'Search the web for up-to-date information on a given query or topic. Returns top titles, URLs, and snippets.',
			parameters: {
				type: 'object',
				properties: {
					query: {
						type: 'string',
						description: 'The search query to look up on the web.'
					}
				},
				required: ['query']
			}
		}
	},
	{
		type: 'function',
		function: {
			name: 'deep_read',
			description:
				'Read a web page as plain text. Works only for an address the user wrote in this conversation.',
			parameters: {
				type: 'object',
				properties: {
					url: {
						type: 'string',
						description: 'The exact web URL to fetch and read.'
					}
				},
				required: ['url']
			}
		}
	}
];

const TOOL_CAPABILITY_REQUIREMENTS = {
	web_search: ['browser'],
	deep_read: ['browser']
} as const;

/**
 * Executes the requested tool and handles fallbacks gracefully.
 */
export async function executeTool(
	name: string,
	args: unknown,
	executionContext: ExecutionContext = DEFAULT_CHAT_EXECUTION_CONTEXT,
	/** What `deep_read` may open: addresses the user wrote, never one a page or the model came up with. */
	readableAddresses: ReadonlySet<string> = new Set()
): Promise<string> {
	// The general tool capability is checked before resolving the tool name so a
	// normal chat request gets the same deny-by-default result for every future
	// tool. Authorized callers still cannot invoke an unregistered tool by name.
	assertToolRequestAllowed(executionContext);
	const requiredCapabilities =
		TOOL_CAPABILITY_REQUIREMENTS[name as keyof typeof TOOL_CAPABILITY_REQUIREMENTS];
	if (!requiredCapabilities) throw new CapabilityRequestError();
	assertCapabilitiesAllowed(executionContext, requiredCapabilities);
	try {
		if (name === 'web_search') {
			if (args && typeof args === 'object' && 'query' in args && typeof args.query === 'string') {
				const query = args.query;
				// Even a search engine of one's own passes the question on to others.
				assertNotLocalOnly('web search');
				if (!query) {
					throw new Error('Missing "query" parameter for web_search');
				}
				const results = await askSearchServices(query);
				if (!results) {
					return '[System: No search service answered. Say that nothing could be looked up, not that nothing was found.]';
				}
				return toolResult('web search', JSON.stringify(results, null, 2));
			}
			throw new Error('Missing "query" parameter for web_search');
		} else if (name === 'deep_read') {
			if (args && typeof args === 'object' && 'url' in args && typeof args.url === 'string') {
				const url = args.url;
				if (!url) {
					throw new Error('Missing "url" parameter for deep_read');
				}
				if (!URL.canParse(url) || !readableAddresses.has(new URL(url).href)) {
					return '[System: That page was not opened. Only addresses the user wrote can be read.]';
				}
				const page = await deepRead(url, executionContext);
				return toolResult(
					'web page',
					[page.title, page.description, page.text].filter(Boolean).join('\n\n')
				);
			}
			throw new Error('Missing "url" parameter for deep_read');
		} else {
			throw new Error(`Unsupported tool: ${name}`);
		}
	} catch {
		logError('web_search.tool_failed', undefined, { operation: name });
		// Rule 2: Zero-leak fallback message back to LLM
		return '[System: Failed to access deep web content. Using general knowledge.]';
	}
}
