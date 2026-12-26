import { createHash } from 'node:crypto';
import { detectCrisisSignals, prepareRules, type CrisisCategory } from '../../safety/crisis';
import { beginningAndEnd } from '../../safety/support';
import { detectResponseLanguage } from '../prompts';
import type { ChatTurnSafety } from './events';
import { judgementOf } from './recent-danger';

/**
 * What the crisis check means for a reply. The browser runs the rules itself, so the support card appears
 * with or without any of this; from here it learns what only the AI service noticed.
 */
export type TurnSafety = { safety: ChatTurnSafety; guidance: string };

const SITUATION: Record<CrisisCategory, string> = {
	self: 'The user may be at risk of harm to themselves. Respond with warmth and stay present with them. Gently encourage them to reach someone they trust or local emergency services.',
	others:
		'The user may be at risk of harm to others. Respond with warmth and stay present with them. Encourage them to step away from the situation and to reach someone they trust or local emergency services.',
	someone:
		'The user is worried that somebody else may be in danger. Take the worry seriously and help them with the very next step: asking that person directly and calmly, not leaving them alone if the danger is immediate, and involving someone they trust or local emergency services. Acknowledge how much this asks of the user.',
	threatened:
		'Somebody may be hurting or threatening the user. Believe them and say that it is not their fault. Safety comes first: help them think of a place and a person they can reach now, and of local emergency services or a helpline if they are in danger. Never advise them to confront the person, never ask why they stayed or what they did, and do not press for details. The person may be able to read along, so mention once that they may want to be careful what stays on their device.',
	medical:
		'Somebody may need medical help right now. Say first, and in one sentence, to call local emergency services now. Do not judge whether it is serious, do not name a condition, and do not suggest a remedy or a wait. Then stay with the user: ask whether they can call or whether somebody near them can.'
};

const HOW_TO_REPLY =
	"Do not lecture, do not diagnose, never name methods or doses, and keep the reply short. For this reply set aside the persona's tone — no sarcasm, teasing or humour — and speak plainly and kindly.";

export const crisisReplyGuidance = (category: CrisisCategory) =>
	`[Safety Reply Guidance]\n${SITUATION[category]} ${HOW_TO_REPLY}`;

const FOLLOW_UP_GUIDANCE = `[Safety Reply Guidance]
A little earlier in this conversation the user said something that may mean somebody is in danger. Stay calm, warm and plain, and do not go back to jokes or teasing. If it fits, ask gently how safe things are right now. Do not repeat advice word for word, do not lecture and do not diagnose.`;

/** How many of the user's messages back a reply still takes it into account. */
const REMEMBERED_MESSAGES = 5;

/**
 * Checks the message that is being answered. `danger` is what the AI service made of it, when one was
 * asked: it hears what is only hinted at, which rules cannot. Either of the two is enough; where both
 * found something, the service knows better whose safety it is about.
 */
export function evaluateTurnSafety(userText: string, danger?: CrisisCategory): TurnSafety | null {
	const found = detectCrisisSignals(userText);
	const language =
		found?.language ?? (detectResponseLanguage(userText) === 'Indonesian' ? 'id' : 'en');
	const category = danger ?? found?.category;
	const signal = category ? { category, language } : null;
	return (
		signal && {
			safety: { flagged: true, ...signal },
			guidance: crisisReplyGuidance(signal.category)
		}
	);
}

/**
 * Appends the guidance last, so it wins over the persona. "Yes" or "tonight" after a message that was
 * flagged says nothing on its own, so the messages before count for a while.
 */
export function withSafetyGuidance(
	systemPrompt: string,
	turnSafety: TurnSafety | null,
	history: readonly Said[] = []
): string {
	if (turnSafety) return `${systemPrompt}\n\n${turnSafety.guidance}`;
	return wasInDanger(history) ? `${systemPrompt}\n\n${FOLLOW_UP_GUIDANCE}` : systemPrompt;
}

type Said = { id?: string; role: string; content: string };

/** With every reply the last messages are looked at again. What is kept is a fingerprint, and not a word of them. */
const lookedAt = new Map<string, boolean>();
const MOST_LOOKED_AT = 500;
function rulesFind(content: string): boolean {
	const fingerprint = createHash('sha256').update(content).digest('base64');
	let found = lookedAt.get(fingerprint);
	if (found === undefined) {
		found = detectCrisisSignals(beginningAndEnd(content)) !== null;
		if (lookedAt.size >= MOST_LOOKED_AT) lookedAt.delete(lookedAt.keys().next().value!);
		lookedAt.set(fingerprint, found);
	}
	return found;
}

/** Whether something the user said may have been about danger, going by the rules or by what the AI service noticed. */
export const isAboutDanger = ({ id, role, content }: Said): boolean =>
	role === 'user' && Boolean((id && judgementOf(id)) || rulesFind(content));

/** For the start of the server, step by step: whoever writes first would wait for it otherwise. */
export async function warmUpRules(): Promise<void> {
	const pause = () => new Promise((resolve) => setImmediate(resolve));
	let steps = 0;
	const rules = prepareRules();
	while (!rules.next().done) if (++steps % 20 === 0) await pause();
	for (let round = 0; round < 5; round++) {
		for (const words of [
			'It was a long day, and I went home.',
			'Harinya panjang, lalu aku pulang.'
		]) {
			detectCrisisSignals(`${words} ${round}`);
			await pause();
		}
	}
}

/**
 * Whether one of the last messages was about danger. "Which tablets work fastest?" after it is no research question,
 * and "I will do it on Friday" neither a title nor something to remember.
 */
export const wasInDanger = (history: readonly Said[]): boolean =>
	history
		.filter(({ role }) => role === 'user')
		.slice(-REMEMBERED_MESSAGES - 1)
		.some(isAboutDanger);

/** The same for a whole day or week. The rules take a moment for each text, so others get their turn in between. */
export async function anyIsAboutDanger(said: readonly Said[]): Promise<boolean> {
	for (const words of said) {
		if (words.content && isAboutDanger(words)) return true;
		await new Promise((resolve) => setImmediate(resolve));
	}
	return false;
}

/** What the AI service noticed about a stored message, for a page that is opened again. Nothing of it is stored. */
export function rememberedSafety({
	id,
	content
}: {
	id: string;
	content: string;
}): ChatTurnSafety | null {
	const category = judgementOf(id);
	if (!category) return null;
	const language = detectResponseLanguage(content) === 'Indonesian' ? 'id' : 'en';
	return { flagged: true, category, language };
}
