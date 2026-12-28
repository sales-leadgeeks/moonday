import { memoryTypeLabel } from '$lib/memory/labels';
import { guideFor } from '$lib/reflections/guides';
import { say } from '$lib/server/messages';
import type { BackupMessage, UserBackup } from './format';
import { SYNCED_PREFERENCE_KEYS, sanitizePreferences } from '$lib/settings/preferences';

/**
 * Pure Markdown rendering of a user export. No I/O; deterministic for a given
 * input. Collections are sorted by their timestamp/date key only; entries with
 * equal keys keep the collector's order (stable sort), never a random-id order.
 *
 * Stored text is user- or model-written and must not be able to change the
 * document's structure or smuggle markup:
 * - `&`, `<` and `>` are entity-escaped (`&` first) so a viewer that renders
 *   inline HTML never interprets stored text as markup or as an entity.
 * - Single-line fields (headings, list items, labels) collapse line breaks to
 *   a space, so they cannot start a new line.
 * - Multi-line bodies (message and memory content, summaries) are rendered as
 *   a block quote with every line prefixed by `> `, so no stored line starts
 *   at column 0 (no fake headings or speaker labels).
 * - Link targets (inline `](…)` and reference `]: …`) whose scheme is not
 *   http(s), mailto, tel or relative are neutralised by escaping the bracket
 *   syntax, so they render as plain text.
 */
export function escapeMarkdownText(value: string): string {
	return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** Same allow-list as `safeUrl` in `src/lib/components/markdown.ts`. */
function isSafeLinkTarget(rawUrl: string): boolean {
	const value = rawUrl.trim();
	if (/^(?:https?:|mailto:|tel:)/i.test(value)) return true;
	return /^(?:\/(?!\/)|\.{1,2}\/|#)/.test(value);
}

/**
 * Escapes `](` / `]:` before a target outside the allow-list (`\\(` / `\\:` render literally).
 * The target is read with a lookahead so every occurrence is checked on its own
 * (momus round 2: consecutive links must not hide a later `javascript:` target).
 */
export function neutraliseUnsafeLinks(value: string): string {
	return value.replace(
		/\]([(:])(?=(\s*)(\S*))/g,
		(match, opener: string, _space: string, target: string) =>
			isSafeLinkTarget(target) ? match : `]\\${opener}`
	);
}

const LINE_BREAKS = /(?:\r\n|\r|\n)+/g;
const isEmpty = (value: string | null | undefined): value is null | undefined | '' =>
	value == null || value.trim() === '';
/** A picture would be loaded from wherever it is as soon as somebody opens the file. As a link it waits to be asked for. */
const withoutPictures = (value: string) =>
	// With a backslash in front it is no picture yet, and another one would make it one.
	value.replace(/(\\*)!(?=\[)/g, (mark, before: string) =>
		before.length % 2 ? mark : `${before}\\!`
	);
const safeText = (value: string) =>
	withoutPictures(neutraliseUnsafeLinks(escapeMarkdownText(value)));

/** Single-line field: line breaks collapse to one space. */
const text = (value: string | null | undefined): string =>
	isEmpty(value) ? '—' : safeText(value.replace(LINE_BREAKS, ' '));

/** Multi-line body: every line is quoted so none can start at column 0. */
function quoted(value: string | null | undefined): string[] {
	if (isEmpty(value)) return ['> —'];
	return safeText(value)
		.split(/\r\n|\r|\n/)
		.map((line) => (line.trim() === '' ? '>' : `> ${line}`));
}

/** Stable order by the given key; equal keys keep the input order. */
function sortBy<T>(items: T[], key: (item: T) => string): T[] {
	return [...items].sort((a, b) => {
		const ka = key(a);
		const kb = key(b);
		return ka === kb ? 0 : ka < kb ? -1 : 1;
	});
}

const day = (isoString: string) => isoString.slice(0, 10);

function formatPreference(value: unknown): string {
	if (typeof value === 'boolean') return value ? say.exported.yes : say.exported.no;
	if (value === '') return say.exported.cleared;
	return String(value);
}

function speaker(role: string): string {
	if (role === 'user') return say.exported.you;
	if (role === 'assistant') return 'MOONDAY';
	return text(role.charAt(0).toUpperCase() + role.slice(1));
}

function renderMessage(message: BackupMessage): string[] {
	return [`**${speaker(message.role)}:**`, ...quoted(message.content)];
}

export function renderExportMarkdown(data: UserBackup): string {
	const lines: string[] = [];
	const section = (title: string, count: number) => {
		lines.push(`## ${title} (${count})`, '');
		if (count === 0) lines.push(say.exported.none, '');
	};

	lines.push(`# ${say.exported.title}`, '');
	lines.push(`- ${say.exported.exportedAt}: ${data.exportedAt}`);
	lines.push(`- ${say.exported.schemaVersion}: ${data.app.schemaVersion}`);
	if (data.undecryptableRows > 0) {
		lines.push(`- ${say.exported.undecryptable(data.undecryptableRows)}`);
	}
	lines.push('', say.exported.keepSafe, '');

	lines.push(`## ${say.exported.profile}`, '');
	lines.push(`- ${say.exported.name}: ${text(data.profile.name)}`);
	lines.push(`- ${say.exported.bio}: ${text(data.profile.bio)}`);
	lines.push(`- ${say.exported.occupation}: ${text(data.profile.occupation)}`, '');

	// Synced keys only, in a fixed order; anything else in the object is ignored.
	const preferences = sanitizePreferences(data.profile.preferences);
	const preferenceLines = SYNCED_PREFERENCE_KEYS.filter((key) => key in preferences).map(
		(key) => `- ${say.exported[key]}: ${text(formatPreference(preferences[key]))}`
	);
	lines.push(`## ${say.exported.preferences}`, '');
	lines.push(...(preferenceLines.length > 0 ? preferenceLines : [say.exported.noneSet]), '');

	section(say.exported.memories, data.memories.length);
	for (const memory of sortBy(data.memories, (m) => m.createdAt)) {
		lines.push(`### ${text(memory.title)}`, '');
		lines.push(
			`- ${say.exported.type}: ${text(memoryTypeLabel(memory.type))}`,
			`- ${say.exported.importance}: ${memory.importance}`,
			`- ${say.exported.confidence}: ${memory.confidence}`,
			`- ${say.exported.sensitive}: ${memory.isSensitive ? say.exported.yes : say.exported.no}`,
			`- ${say.exported.created}: ${memory.createdAt}`,
			`- ${say.exported.updated}: ${memory.updatedAt}`,
			...(memory.completedAt ? [`- ${say.exported.done}: ${memory.completedAt}`] : []),
			'',
			...quoted(memory.content),
			''
		);
	}

	section(say.exported.moodLogs, data.moodLogs.length);
	for (const log of sortBy(data.moodLogs, (m) => m.createdAt)) {
		const parts = [`${log.createdAt}: ${text(log.moodLabel)} (${log.moodScore})`];
		if (log.energyLevel !== null) parts.push(`${say.exported.energy} ${log.energyLevel}`);
		if (log.stressLevel !== null) parts.push(`${say.exported.stress} ${log.stressLevel}`);
		if (log.note) parts.push(`${say.exported.note}: ${text(log.note)}`);
		lines.push(`- ${parts.join(', ')}`);
	}
	if (data.moodLogs.length > 0) lines.push('');

	section(say.exported.dailyReflections, data.dailyReflections.length);
	for (const reflection of sortBy(data.dailyReflections, (r) => r.date)) {
		lines.push(`### ${text(reflection.date)}`, '');
		lines.push(
			`- ${say.exported.mood}: ${text(reflection.moodSummary)}`,
			`- ${say.exported.emotionalSummary}: ${text(reflection.emotionalSummary)}`,
			`- ${say.exported.importantEvents}: ${text(reflection.importantEvents)}`,
			`- ${say.exported.suggestedFocus}: ${text(reflection.suggestedFocus)}`,
			''
		);
	}

	section(say.exported.weeklyReflections, data.weeklyReflections.length);
	for (const reflection of sortBy(data.weeklyReflections, (r) => r.weekStart)) {
		lines.push(`### ${say.exported.weekOf} ${text(reflection.weekStart)}`, '');
		lines.push(
			`- ${say.exported.summary}: ${text(reflection.summary)}`,
			`- ${say.exported.whatHelped}: ${text(reflection.whatHelped)}`,
			`- ${say.exported.whatFeltHeavy}: ${text(reflection.whatFeltHeavy)}`,
			`- ${say.exported.suggestedFocus}: ${text(reflection.suggestedFocus)}`,
			`- ${say.exported.status}: ${text(reflection.status)}`
		);
		if (reflection.correction)
			lines.push(`- ${say.exported.correction}: ${text(reflection.correction)}`);
		lines.push('');
	}

	section(say.exported.characters, data.characters.length);
	for (const character of sortBy(data.characters, (c) => c.createdAt)) {
		lines.push(`### ${text(character.name)}`, '');
		if (!isEmpty(character.description)) lines.push(...quoted(character.description), '');
		const traits = Object.entries(character.traits).map(([key, value]) => `${key} ${value}`);
		if (traits.length > 0) lines.push(`- ${say.exported.traits}: ${text(traits.join(', '))}`, '');
		if (!isEmpty(character.guide)) lines.push(...quoted(character.guide), '');
	}

	section(say.exported.journalEntries, data.journalEntries.length);
	for (const entry of sortBy(data.journalEntries, (e) => `${e.day} ${e.createdAt}`)) {
		lines.push(
			`### ${text(entry.title || guideFor(entry.kind)?.title || say.exported.withoutTitle)} (${text(entry.day)})`,
			''
		);
		if (entry.isDraft) lines.push(say.exported.draft, '');
		lines.push(...quoted(entry.content), '');
	}

	section(say.exported.dismissedPatterns, data.dismissedPatterns.length);
	for (const { pattern, createdAt } of sortBy(data.dismissedPatterns, (p) => p.createdAt)) {
		lines.push(`- ${createdAt}: ${text(pattern)}`);
	}
	if (data.dismissedPatterns.length > 0) lines.push('');

	section(say.exported.conversations, data.conversations.length);
	for (const conversation of sortBy(data.conversations, (c) => c.createdAt)) {
		lines.push(`### ${text(conversation.title)} (${day(conversation.createdAt)})`, '');
		if (!isEmpty(conversation.summary)) {
			lines.push(`_${say.exported.summary}:_`, ...quoted(conversation.summary), '');
		}
		for (const message of sortBy(conversation.messages, (m) => m.createdAt)) {
			lines.push(...renderMessage(message), '');
		}
	}

	return `${lines.join('\n').trimEnd()}\n`;
}
