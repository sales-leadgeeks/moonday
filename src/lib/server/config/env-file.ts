import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseEnv } from 'node:util';

/** The switches that protect. */
const PROTECTIONS = ['MOONDAY_LOCAL_ONLY', 'MOONDAY_REQUIRE_LOGIN'];

/** Keys of services, and the addresses that words are sent to. */
const WHERE_WORDS_GO =
	/^(?:DEEPSEEK|ANTHROPIC|GROQ|KIWI|KIWILLM|OLLAMA|TAVILY|BRAVE_SEARCH|SEARXNG|KOKORO_TTS)_(?:API_KEY|BASE_URL|URL)$/;

type Environment = Readonly<Record<string, string | undefined>>;

/** What the files say, read in Bun's order; `null` where there is none. */
function readEnvFiles(directory: string, environment: Environment): Record<string, string> | null {
	const mode = environment.NODE_ENV || 'development';
	const files = ['.env', `.env.${mode}`, '.env.local', `.env.${mode}.local`]
		.map((name) => join(directory, name))
		.filter((path) => existsSync(path));
	if (files.length === 0) return null;
	const found: Record<string, string> = Object.assign(
		{},
		// Some editors begin a file with a mark that nobody sees, and the first name in it would be another one.
		...files.map((path) => parseEnv(readFileSync(path, 'utf8').replace(/^\uFEFF/, '')))
	);
	// One may name another, `${LIKE_THIS}`, as Bun reads them too.
	const filled = (value: string) =>
		value.replace(
			/\\\$|\$\{(\w+)(?::-([^}]*))?\}|\$(\w+)/g,
			(whole, name = '', otherwise = '', bare = '') =>
				whole === '\\$' ? '$' : environment[name || bare] || found[name || bare] || otherwise
		);
	return Object.fromEntries(Object.entries(found).map(([name, value]) => [name, filled(value)]));
}

/**
 * Where there is an `.env`, only it says to which services words may go.
 *
 * Usually the environment counts more. But people have the keys and addresses of other programs exported in their shell, and
 * a companion would send its first message to a service, or to a company's address, that nobody chose for it. Whoever means it
 * sets `MOONDAY_ENV_WINS=true`. On a server without the file, the environment is all there is.
 *
 * A switch that protects is another matter: what the environment says about it counts, but with nothing in it, it says nothing,
 * and must not turn off what the file turns on.
 *
 * Returns the names with what counts for them; an empty one is not used.
 */
export function placesInEnvFile(
	directory: string,
	environment: Environment
): Record<string, string> {
	const chosen = readEnvFiles(directory, environment);
	if (!chosen) return {};
	const protections = PROTECTIONS.filter((name) => chosen[name] && !environment[name]?.trim()).map(
		(name) => [name, chosen[name]]
	);
	if (environment.MOONDAY_ENV_WINS === 'true') return Object.fromEntries(protections);
	const isPlace = ([name]: [string, unknown]) => WHERE_WORDS_GO.test(name);
	const unused = Object.entries(environment)
		.filter(isPlace)
		.map(([name]) => [name, '']);
	return Object.fromEntries([...unused, ...Object.entries(chosen).filter(isPlace), ...protections]);
}

/**
 * The database, the key, who answers, who can reach MOONDAY and the switches that protect, where the shell has something else than the file. The shell
 * counts for these, because commands are told that way which database they are for. But it may be meant for another project.
 */
export function overruledByShell(directory: string, environment: Environment): string[] {
	const chosen = readEnvFiles(directory, environment) ?? {};
	return ['DATABASE_URL', 'ENCRYPTION_KEY', 'DEFAULT_AI_PROVIDER', 'HOST', ...PROTECTIONS].filter(
		(name) =>
			chosen[name] &&
			// An empty switch that protects is put right (`placesInEnvFile`). An empty name of a service is not.
			(environment[name] || (name === 'DEFAULT_AI_PROVIDER' && environment[name] === '')) &&
			chosen[name] !== environment[name]
	);
}
