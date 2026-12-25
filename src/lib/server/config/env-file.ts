import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseEnv } from 'node:util';

/** Keys of services, and the addresses that words are sent to. */
const WHERE_WORDS_GO =
	/^(?:DEEPSEEK|ANTHROPIC|GROQ|KIWI|KIWILLM|OLLAMA|TAVILY|BRAVE_SEARCH|SEARXNG|KOKORO_TTS)_(?:API_KEY|BASE_URL|URL)$/;

/**
 * Where there is an `.env`, only it says to which services words may go.
 *
 * Usually the environment counts more. But people have the keys and addresses of other programs exported in their shell, and
 * a companion would send its first message to a service, or to a company's address, that nobody chose for it. Whoever means it
 * sets `MOONDAY_ENV_WINS=true`. On a server without the file, the environment is all there is.
 *
 * Returns the names with what counts for them; an empty one is not used. The files are read in Bun's order.
 */
export function placesInEnvFile(
	directory: string,
	environment: Readonly<Record<string, string | undefined>>
): Record<string, string> {
	const files = ['.env', `.env.${environment.NODE_ENV || 'development'}`, '.env.local']
		.map((name) => join(directory, name))
		.filter((path) => existsSync(path));
	if (files.length === 0 || environment.MOONDAY_ENV_WINS === 'true') return {};
	const isPlace = ([name]: [string, unknown]) => WHERE_WORDS_GO.test(name);
	const unused = Object.entries(environment)
		.filter(isPlace)
		.map(([name]) => [name, '']);
	const chosen = files.flatMap((path) =>
		Object.entries(parseEnv(readFileSync(path, 'utf8'))).filter(isPlace)
	);
	return Object.fromEntries([...unused, ...chosen]);
}
