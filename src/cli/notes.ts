import { emotionDisplay, EMOTION_LABELS, isEmotionLabel } from '$lib/emotion/palette';
import { MOOD_SCORES } from '$lib/emotion/moods';
import { detectCrisisSignals } from '$lib/safety/crisis';
import { formatScore } from '$lib/journal/score';
import { closeDatabase } from '$lib/server/db/client';
import { getMemoriesByUserId, listOngoing, updateMemory } from '$lib/server/db/queries/memories';
import { createMoodLog, getMoodLogsInDateRange } from '$lib/server/db/queries/mood';
import { saveMemory } from '$lib/server/memory/save';
import { say } from '$lib/server/messages';
import { searchEverything } from '$lib/server/search/search';
import { addDays, dayIn, localTimeZone, startOfDay } from '$lib/time/day';
import { isOngoingType } from '$lib/types/memory';
import type { SearchHit, SearchPlace } from '$lib/types/search';
import { CliError, CliUsageError, redactSensitiveText } from './errors';
import { registerCleanup } from './lifecycle';
import { whoIsHere } from './person';
import { findByRef, shortIds } from './refs';
import { forTerminal } from './terminal';
import { showSupportFor } from './session';

/**
 * Check-ins, goals and search in the terminal. The user types these commands; MOONDAY cannot, and a reply can
 * neither run them nor see what they print. Each resolves to what belongs on stdout.
 */
registerCleanup(() => closeDatabase());

const MAX_NOTE = 1_000;
const line = (text: string, length = 90) => {
	const single = redactSensitiveText(forTerminal(text).replace(/\s+/g, ' ').trim());
	return single.length > length ? `${single.slice(0, length - 1)}…` : single;
};

/* ---------- mood ---------- */

export type MoodDetails = { energy?: number; stress?: number };

async function todaysCheckIns(userId: string): Promise<string> {
	const timeZone = localTimeZone();
	const today = dayIn(timeZone);
	const start = startOfDay(today, timeZone);
	const end = new Date(startOfDay(addDays(today, 1), timeZone).getTime() - 1);
	const logs = (await getMoodLogsInDateRange(userId, start, end)).reverse();
	const time = new Intl.DateTimeFormat('en-GB', { timeStyle: 'short', timeZone });
	const lines = logs.map(
		({ createdAt, moodLabel, moodScore, note }) =>
			`${time.format(createdAt)}  ${line(moodLabel)} (${formatScore(moodScore)})${note ? `  ${line(note)}` : ''}`
	);
	return [
		lines.length ? 'Today:' : 'No check-in yet today.',
		...lines,
		'',
		`Feelings: ${EMOTION_LABELS.join(', ')}`,
		'Check in with: moonday mood <feeling> [a few words]'
	].join('\n');
}

export async function mood(words: string[], { energy, stress }: MoodDetails = {}): Promise<string> {
	// Before anything that can fail.
	await showSupportFor(words.join(' '));
	const { id: userId } = await whoIsHere();
	const [given, ...rest] = words;
	if (!given) return todaysCheckIns(userId);
	const feeling = given.toLowerCase();
	if (!isEmotionLabel(feeling)) {
		throw new CliUsageError(
			`"${redactSensitiveText(given)}" is not one of the feelings: ${EMOTION_LABELS.join(', ')}.\nIf this was a question, put it in quotes.`
		);
	}
	const note = rest.join(' ').trim();
	if (note.length > MAX_NOTE) throw new CliUsageError(say.refusals.noteTooLong);
	await createMoodLog({
		userId,
		moodLabel: feeling,
		moodScore: MOOD_SCORES[feeling],
		energyLevel: energy ?? null,
		stressLevel: stress ?? null,
		note: note || null
	});
	return `Checked in: ${emotionDisplay(feeling)} (${formatScore(MOOD_SCORES[feeling])}).`;
}

/* ---------- goals ---------- */

export const GOAL_ACTIONS = ['list', 'add', 'done', 'reopen'] as const;
export type GoalAction = (typeof GOAL_ACTIONS)[number];
const isGoalAction = (value: string): value is GoalAction =>
	(GOAL_ACTIONS as readonly string[]).includes(value);

const KIND: Record<string, string> = {
	personal_goal: 'goal',
	project_memory: 'project',
	open_thread: 'open'
};

async function listGoals(userId: string): Promise<string> {
	const goals = await listOngoing(userId, 100);
	if (goals.length === 0) {
		return 'Nothing is open. Add something with: moonday goals add <what you are working on>';
	}
	const ids = shortIds(goals.map(({ id }) => id));
	const width = Math.max(...ids.map(({ length }) => length));
	return goals
		.map(
			({ type, title, content }, index) =>
				`${ids[index].padEnd(width)}  ${KIND[type].padEnd(7)}  ${line(title === content ? title : `${title}: ${content}`)}`
		)
		.join('\n');
}

async function addGoal(userId: string, words: string): Promise<string> {
	if (!words) throw new CliUsageError('Usage: moonday goals add <what you are working on>');
	if (words.length > 5_000) throw new CliUsageError(say.refusals.contentTooLong);
	await showSupportFor(words);
	const title = words.length > 80 ? `${words.slice(0, 79)}…` : words;
	const result = await saveMemory({
		userId,
		type: 'personal_goal',
		title,
		content: words,
		importance: 5,
		confidence: 1
	});
	if (result.saved) return `MOONDAY will keep this in mind: ${line(title)}`;
	throw new CliError(
		result.known
			? `That is there already: ${line(result.known.title)}`
			: detectCrisisSignals(words)
				? say.refusals.memoryAboutDanger
				: say.refusals.sensitiveMemory
	);
}

async function setGoal(userId: string, isDone: boolean, ref: string | undefined): Promise<string> {
	const action = isDone ? 'done' : 'reopen';
	if (!ref) throw new CliUsageError(`Usage: moonday goals ${action} <id>`);
	const goals = (await getMemoriesByUserId(userId)).filter(
		({ type, isSensitive }) => isOngoingType(type) && !isSensitive
	);
	const goal = findByRef(goals, ref, { thing: 'Goal', listedBy: 'moonday goals' });
	const completedAt = isDone ? (goal.completedAt ?? new Date()) : null;
	const updated = await updateMemory(userId, goal.id, { completedAt });
	if (!updated) throw new CliError('That goal is no longer there.');
	return `${isDone ? 'Done' : 'Open again'}: ${line(goal.title)}`;
}

export async function goals(words: string[]): Promise<string> {
	if (!isGoalAction(words[0] ?? 'list')) await showSupportFor(words.join(' '));
	const { id: userId } = await whoIsHere();
	const [action = 'list', ...rest] = words;
	if (!isGoalAction(action)) {
		throw new CliUsageError(
			`Unknown goals command "${redactSensitiveText(action)}". Use one of: ${GOAL_ACTIONS.join(', ')}.\nIf this was a question, put it in quotes.`
		);
	}
	switch (action) {
		case 'list':
			return listGoals(userId);
		case 'add':
			return addGoal(userId, rest.join(' ').trim());
		case 'done':
		case 'reopen':
			return setGoal(userId, action === 'done', rest[0]);
	}
}

/* ---------- search ---------- */

const ENOUGH_HITS = 40;
const WHERE: Record<SearchHit['kind'], string> = {
	conversation: 'conversation',
	message: 'message',
	memory: 'memory',
	entry: 'journal',
	checkIn: 'check-in'
};

export async function search(words: string[], signal?: AbortSignal): Promise<string> {
	const query = words.join(' ').trim();
	if (!query) throw new CliUsageError('Usage: moonday search <words>');
	await showSupportFor(query);
	const { id: userId } = await whoIsHere();
	const hits: SearchHit[] = [];
	let after: SearchPlace | undefined;
	do {
		const found = await searchEverything(userId, query, { after, signal });
		hits.push(...found.hits);
		after = found.next ?? undefined;
	} while (after && hits.length < ENOUGH_HITS);
	if (hits.length === 0) return 'Nothing with these words.';
	// An entry has a day of its own. Everything else has a moment, which is a day only somewhere.
	const day = ({ kind, at }: SearchHit) =>
		kind === 'entry' ? at.slice(0, 10) : dayIn(localTimeZone(), new Date(at));
	const rows = hits.map((hit) => {
		const { kind, title, excerpt, id, conversationId, role } = hit;
		const what = kind === 'message' && role === 'assistant' ? 'moonday' : WHERE[kind];
		const where = conversationId ?? (kind === 'conversation' ? id : null);
		return [
			`${day(hit)}  ${what}${title ? `  ${line(title, 50)}` : ''}${where ? `  (${where.slice(0, 8)})` : ''}`,
			`    ${line(excerpt, 160)}`
		].join('\n');
	});
	return [
		...rows,
		...(after ? ['', 'There is more further back. More words narrow it down.'] : [])
	].join('\n');
}
