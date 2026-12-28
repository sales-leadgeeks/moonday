import * as readline from 'node:readline';
import { desc, eq } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { classifyDatabaseError } from '$lib/server/db/errors';
import { messages } from '$lib/server/db/schema';
import { aiRouter } from '$lib/server/ai/router';
import { LOCAL_PROVIDER } from '../lib/config/provider-defaults';
import { getConfig } from '$lib/server/config';
import type { AIProviderName } from '$lib/server/ai/types';
import type { ExecutionContext } from '$lib/server/capabilities';
import { formatConfiguredChatDefault, inspectConfiguredChatDefaults, PROVIDER_NAMES } from './args';
import { CliError, redactSensitiveText, toCliError } from './errors';
import { goals, mood, search } from './notes';
import { askedFor, supportLines } from './support';
import { forTerminal } from './terminal';
import { parseDoctorCommandArgs, renderDoctorReport, runDoctor } from './doctor';
import {
	formatConversationHistory,
	formatRelativeTime,
	isKeptLocal,
	listRecentConversations,
	ownEmergencyNumber,
	resolveConversation,
	runTurnToStdout,
	showSupportFor
} from './session';

/**
 * Interactive terminal conversation. This is a thin client of the shared chat
 * turn service: it owns prompts, slash commands, and Ctrl+C/EOF handling —
 * never provider calls, persistence, or memory logic of its own.
 */

export type ReplSession = {
	conversationId?: string;
	/** It was meant for the model on this machine, and stays with it when it is deleted somewhere else meanwhile. */
	isKeptLocal?: boolean;
	provider?: AIProviderName;
	model?: string;
	memory: boolean;
	debug: boolean;
	/** Transient context (e.g. --file) applied to the first user turn only. */
	initialContext?: { text: string; label: string };
	initialExecutionContext?: ExecutionContext;
};

const INTERACTIVE_HELP = `Commands:
  /help                 Show this help
  /new                  Start a new conversation
  /history              List recent conversations
  /continue [id]        Continue a conversation (latest if omitted)
  /mood [feeling] [..]  Check in, or see today's check-ins
  /goals [add|done ..]  What is still open
  /search <words>       Find words in everything you wrote or kept
  /support              People and numbers to turn to
  /model [name]         Show or override the model for this session
  /provider [name]      Show or override the provider for this session
  /doctor [options]     Verify provider/model health without generating
  /memory [on|off]      Show or toggle memory recall for this session
  /clear                Clear the screen
  /exit                 Leave Moonday (Ctrl+D also works)

Ctrl+C cancels the current response; nothing partial is saved.`;

const PROMPT = '> ';
const CONTINUATION_PROMPT = '... ';

function currentModelLabel(session: ReplSession): string {
	return session.model ?? 'auto';
}

function printHeader(session: ReplSession) {
	console.log('MOONDAY');
	console.log('');
	console.log(`provider ${session.provider ?? 'auto'}`);
	console.log(`model   ${currentModelLabel(session)}`);
	console.log('mode    chat');
	console.log(`memory  ${session.memory ? 'on' : 'off'}`);
	if (session.initialContext) {
		console.log(`context ${session.initialContext.label} (first message only)`);
	}
	console.log('');
}

/** Lines that are pasted arrive one right after the other; somebody who types needs longer. */
const PASTE_MS = 60;

/**
 * Keeps every line, also those that arrive while nobody asks for one: the rest of something that was pasted, or what is
 * typed while a reply is still being written. `readline.question` would drop them without a word.
 */
export class Lines {
	private readonly waiting: string[] = [];
	private isClosed = false;
	private wake = () => {};

	constructor(private readonly rl: readline.Interface) {
		rl.on('line', (line) => {
			this.waiting.push(line);
			this.wake();
		});
		rl.on('close', () => {
			this.isClosed = true;
			this.wake();
		});
	}

	private async next(prompt: string): Promise<string | null> {
		while (this.waiting.length === 0) {
			if (this.isClosed) return null;
			this.rl.setPrompt(prompt);
			// What is on the line already stays, with the cursor behind it.
			this.rl.prompt(true);
			await new Promise<void>((resolve) => (this.wake = resolve));
		}
		return this.waiting.shift()!;
	}

	/** One message: a line, with those that were pasted along with it, or that a backslash at the end asks for. */
	async ask(): Promise<string | null> {
		let message = await this.next(PROMPT);
		if (message === null || message.startsWith('/')) return message;
		for (;;) {
			if (message.endsWith('\\')) {
				const more = await this.next(CONTINUATION_PROMPT);
				message = message.slice(0, -1);
				if (more === null) return message;
				message += `\n${more}`;
				continue;
			}
			await new Promise((resolve) => setTimeout(resolve, PASTE_MS));
			// A command is one of its own.
			if (this.waiting.length === 0 || this.waiting[0].startsWith('/')) return message;
			while (this.waiting.length > 0 && !this.waiting[0].startsWith('/')) {
				message += `\n${this.waiting.shift()}`;
			}
		}
	}
}

async function showProviders(session: ReplSession) {
	const route = aiRouter.route('daily_chat');
	const defaults = inspectConfiguredChatDefaults(route);
	console.log('');
	console.log(`  configured default  ${formatConfiguredChatDefault(defaults)}`);
	for (const warning of getConfig().warnings) console.log(`  configuration warning  ${warning}`);
	for (const name of PROVIDER_NAMES) {
		const configured = aiRouter.isProviderAvailable(name);
		const notes: string[] = [];
		if (name === route.provider) notes.push('router route');
		if (name === defaults.configuredProvider) notes.push('configured default');
		if (name === session.provider) notes.push('current');
		console.log(
			`  ${name.padEnd(10)} ${(configured ? 'set up' : 'not set up').padEnd(12)}${notes.length ? ` ${notes.join(', ')}` : ''}`
		);
	}
	if (!session.provider) console.log('  current    auto (router decides)');
	console.log('  note       Use /doctor to run a non-generation health check.');
	console.log('');
}

async function showModel(session: ReplSession) {
	const route = aiRouter.route('daily_chat');
	const defaults = inspectConfiguredChatDefaults(route);
	console.log('');
	console.log(`  current provider   ${session.provider ?? 'auto'}`);
	console.log(`  current model      ${currentModelLabel(session)}`);
	console.log(`  configured default ${formatConfiguredChatDefault(defaults)}`);
	console.log(`  router route       daily_chat → ${route.provider}/${route.model}`);
	for (const warning of getConfig().warnings) console.log(`  configuration warning ${warning}`);
	console.log('  note               Use /doctor to run a non-generation health check.');
	console.log('');
}

async function showDoctor(session: ReplSession, argv: string[]) {
	const parsed = parseDoctorCommandArgs(argv);
	const config = getConfig();
	const options = {
		...parsed,
		provider: parsed.all ? undefined : (parsed.provider ?? session.provider),
		model: parsed.all ? undefined : (parsed.model ?? session.model),
		debug: session.debug
	};
	const report = await runDoctor(config, options);
	const output = renderDoctorReport(report, session.debug);
	console.log(`\n${output.stdout}\n`);
	if (output.stderr) console.error(output.stderr);
}

export async function continueConversation(session: ReplSession, ref?: string) {
	const conversation = await resolveConversation(ref);
	session.conversationId = conversation.id;
	session.isKeptLocal = await isKeptLocal(conversation.id);
	console.log(
		`\nContinuing: ${forTerminal(conversation.title || '(untitled)')} (${conversation.id.slice(0, 8)}, ${formatRelativeTime(conversation.updatedAt)})\n`
	);

	const recent = await db
		.select()
		.from(messages)
		.where(eq(messages.conversationId, conversation.id))
		.orderBy(desc(messages.createdAt))
		.limit(6);
	for (const message of recent.reverse()) {
		const speaker = message.role === 'user' ? 'you' : 'moonday';
		const singleLine = forTerminal(message.content).replace(/\s+/g, ' ').trim();
		const preview = singleLine.length > 100 ? `${singleLine.slice(0, 99)}…` : singleLine;
		console.log(`  ${speaker}: ${preview}`);
	}
	if (recent.length) console.log('');
}

async function handleCommand(input: string, session: ReplSession): Promise<boolean> {
	const [command, ...rest] = input.slice(1).split(/\s+/);
	const words = rest.filter(Boolean);
	const arg = words.join(' ') || undefined;
	// Words are often typed where a name or a number was asked for. These three look for themselves.
	if (arg && !['mood', 'goals', 'search'].includes(command)) await showSupportFor(arg);

	switch (command) {
		case 'help':
			console.log(`\n${INTERACTIVE_HELP}\n`);
			return true;
		case 'new':
			session.conversationId = undefined;
			session.isKeptLocal = false;
			session.initialContext = undefined;
			session.initialExecutionContext = undefined;
			console.log('\nStarted a new conversation.\n');
			return true;
		case 'history':
			console.log(`\n${formatConversationHistory(await listRecentConversations())}\n`);
			return true;
		case 'continue':
			await continueConversation(session, arg);
			if (session.isKeptLocal && session.provider && session.provider !== LOCAL_PROVIDER) {
				console.log(
					`This conversation was meant for the model on this machine, so the provider override "${session.provider}" is off. ` +
						'`/provider <name>` sets it again.\n'
				);
				session.provider = session.model = undefined;
			}
			return true;
		case 'mood':
			console.log(`\n${await mood(words)}\n`);
			return true;
		case 'goals':
			console.log(`\n${await goals(words)}\n`);
			return true;
		case 'search':
			console.log(`\n${await search(words)}\n`);
			return true;
		case 'support':
			console.log(`\n${supportLines(askedFor(), await ownEmergencyNumber())}\n`);
			return true;
		case 'model':
			if (arg) {
				session.model = arg;
				console.log(`\nModel override set to "${arg}" for this session.\n`);
			} else {
				await showModel(session);
			}
			return true;
		case 'provider':
			if (arg) {
				if (!PROVIDER_NAMES.includes(arg as AIProviderName)) {
					console.error(
						`Unknown provider "${redactSensitiveText(arg)}". Available: ${PROVIDER_NAMES.join(', ')}.`
					);
				} else if (!aiRouter.isProviderAvailable(arg as AIProviderName)) {
					console.error(
						arg === LOCAL_PROVIDER
							? 'No local model is set up. Name one in OLLAMA_MODEL (docs/local-ai.md).'
							: `Provider "${arg}" has no API key configured.`
					);
				} else {
					session.provider = arg as AIProviderName;
					console.log(`\nProvider override set to "${arg}" for this session.\n`);
				}
			} else {
				await showProviders(session);
			}
			return true;
		case 'doctor':
			await showDoctor(session, rest);
			return true;
		case 'memory':
			if (arg === 'on' || arg === 'off') {
				session.memory = arg === 'on';
				console.log(`\nMemory recall ${arg} for this session.\n`);
			} else if (arg) {
				console.error('Usage: /memory [on|off]');
			} else {
				console.log(`\nmemory  ${session.memory ? 'on' : 'off'}\n`);
			}
			return true;
		case 'clear':
			console.clear();
			return true;
		case 'exit':
		case 'quit':
			return false;
		default:
			console.error(`Unknown command: /${redactSensitiveText(command)}. Type /help for commands.`);
			await showSupportFor(input.slice(1));
			return true;
	}
}

export async function startRepl(session: ReplSession): Promise<number> {
	const rl = readline.createInterface({
		input: process.stdin,
		output: process.stdout,
		terminal: true
	});

	let generating = false;
	let lastSigintAt = 0;
	let activeAbort: AbortController | null = null;

	// Ctrl+C reaches us through two channels: readline emits SIGINT while it
	// holds the pty in raw mode (awaiting input), and the OS delivers SIGINT to
	// the process when input is paused mid-generation. Route both to the same
	// place depending on state.
	rl.on('SIGINT', () => {
		if (generating) {
			activeAbort?.abort();
			return;
		}
		const now = Date.now();
		if (now - lastSigintAt < 1500) {
			rl.close();
			return;
		}
		lastSigintAt = now;
		console.log('\n(Ctrl+C again to exit, or Ctrl+D)');
		rl.prompt(true);
	});

	printHeader(session);
	const lines = new Lines(rl);

	try {
		for (;;) {
			const input = await lines.ask();
			if (input === null) break; // Ctrl+D — clean exit
			const trimmed = input.trim();
			if (!trimmed) continue;

			if (trimmed.startsWith('/')) {
				let keepGoing: boolean;
				try {
					keepGoing = await handleCommand(trimmed, session);
				} catch (error) {
					// The database may be back for the next one.
					if (!(error instanceof CliError) && !classifyDatabaseError(error)) throw error;
					console.error(`Error: ${toCliError(error).message}`);
					continue;
				}
				if (!keepGoing) break;
				continue;
			}

			generating = true;
			rl.pause();
			// Paused, readline would leave the terminal in raw mode, where Ctrl+C is only another key that nobody reads.
			if (process.stdin.isTTY) process.stdin.setRawMode(false);
			const abort = new AbortController();
			activeAbort = abort;
			const onSigint = () => abort.abort();
			process.once('SIGINT', onSigint);
			console.log('');

			let outcome;
			try {
				const transient = session.initialContext;
				outcome = await runTurnToStdout(
					{
						conversationId: session.conversationId,
						message: trimmed,
						provider: session.provider ?? (session.isKeptLocal ? LOCAL_PROVIDER : undefined),
						// Another one than this is forgotten when a conversation is opened that belongs to the local model.
						isChosenHere: true,
						model: session.model,
						enableMemoryRetrieval: session.memory,
						transientContext: transient?.text,
						transientContextLabel: transient?.label,
						executionContext: session.initialExecutionContext
					},
					{ debug: session.debug, signal: abort.signal }
				);
			} finally {
				process.removeListener('SIGINT', onSigint);
				activeAbort = null;
				generating = false;
				if (process.stdin.isTTY) process.stdin.setRawMode(true);
				rl.resume();
			}

			// Asked again after a failure, it still needs to know what the question is about.
			if (outcome.ok) {
				session.initialContext = undefined;
				session.initialExecutionContext = undefined;
			}
			if (outcome.cancelled) {
				console.error('(^C: the reply was stopped and is not saved; your message is)');
				if (session.initialContext) {
					console.error(`(${session.initialContext.label} goes along with the next one as well)`);
				}
			}
			if (outcome.conversationId) {
				if (session.conversationId && session.conversationId !== outcome.conversationId) {
					console.error('(that conversation was deleted somewhere else; this is a new one)');
				}
				session.conversationId = outcome.conversationId;
				// The database may have gone in the meantime. That is said where it matters, and is no reason to leave.
				session.isKeptLocal = await isKeptLocal(outcome.conversationId).catch(
					() => session.isKeptLocal
				);
			}
			console.log('');
		}
	} catch (error) {
		const cliError = toCliError(error);
		console.error(`Error: ${cliError.message}`);
		return cliError.exitCode;
	} finally {
		rl.close();
	}

	return 0;
}
