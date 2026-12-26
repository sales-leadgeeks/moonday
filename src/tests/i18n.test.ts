import { globSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MESSAGES, t } from '$lib/i18n';
import { chooseLocale, LOCALES } from '$lib/i18n/locale';
import { matchesDiagnosticLanguage } from '$lib/safety/blocklist';
import { inLocale } from '$lib/server/locale';
import { SERVER_MESSAGES, say } from '$lib/server/messages';
import { textInCode, textInTemplate, textReadOnImport } from './helpers/visible-text';

type Text = string | ((...values: unknown[]) => string);
/** Every page with texts of its own, so that a new one is looked at without being named here. */
const PAGES = import.meta.glob<Record<string, unknown>>('../lib/i18n/*-page.ts', { eager: true });
/** Next to its reader, each of them exports what it reads. */
const sectionsOf = (page: Record<string, unknown>) =>
	Object.entries(page).find(([name]) => name.endsWith('_MESSAGES'))?.[1] as object;
const entries = Object.entries({
	...MESSAGES,
	...Object.assign({}, ...Object.values(PAGES).map((page) => sectionsOf(page))),
	...SERVER_MESSAGES
}).flatMap(([section, texts]) =>
	Object.entries(texts as Record<string, Record<string, Text>>).map(
		([key, languages]) => [`${section}.${key}`, languages] as const
	)
);

/** How a text reads with something put into it. */
const read = (text: Text) => {
	if (typeof text === 'string') return text;
	return text(...Array.from({ length: text.length }, (_, index) => index + 3));
};

/** The same word in both languages, a name, or something to type. */
const SAME = new Set([
	'app.online',
	'builtin.mentor',
	'chat.video',
	'characters.formalityHigh',
	'settings.humor',
	'settings.onlineVoice',
	'characters.humor',
	'common.english',
	'common.indonesian',
	'exported.status',
	'exported.type'
]);

describe('the interface in two languages', () => {
	it('has every text in every language', () => {
		expect(entries.length).toBeGreaterThan(900);
		for (const [key, languages] of entries) {
			expect([key, Object.keys(languages).sort()]).toEqual([key, [...LOCALES].sort()]);
			for (const locale of LOCALES) {
				expect(read(languages[locale]).trim(), `${key} in ${locale}`).not.toBe('');
				expect(read(languages[locale]), `${key} in ${locale}`).not.toMatch(/undefined|\{\w+\}/);
			}
		}
	});

	it('does not leave a text in English by mistake', () => {
		const same = entries
			.filter(([key, { en, id }]) => read(en) === read(id) && !SAME.has(key))
			.map(([key]) => key);
		expect(same).toEqual([]);
	});

	it('puts the same things into a text in both languages', () => {
		for (const [key, { en, id }] of entries) {
			if (typeof en === 'string') continue;
			expect([key, typeof id, (id as () => string).length]).toEqual([key, 'function', en.length]);
		}
	});

	it('never diagnoses, in either language', () => {
		const ABOUT_DIAGNOSIS = /not a diagnosis|bukan diagnosis|does not diagnose|tidak mendiagnosis/i;
		for (const [key, languages] of entries) {
			for (const locale of LOCALES) {
				const text = read(languages[locale]);
				if (ABOUT_DIAGNOSIS.test(text)) continue;
				expect([key, matchesDiagnosticLanguage(text)]).toEqual([key, null]);
			}
		}
	});
});

describe('no text outside the messages', () => {
	const NAMES = /^(MOONDAY|· MOONDAY|\.env|bun run account password|English|Bahasa Indonesia)$/;
	const components = globSync('src/**/*.svelte');

	it('is written in a template', () => {
		expect(components.length).toBeGreaterThan(50);
		const found = components.flatMap((path) =>
			textInTemplate(path)
				.filter((text) => !NAMES.test(text) && !/^https?:/.test(text))
				.map((text) => `${path}: ${text}`)
		);
		expect(found).toEqual([]);
	});

	it('is written in the code of the interface', () => {
		const files = [
			...components,
			...globSync(
				'src/lib/{chat,stores,settings,api,auth,journal,memory,reflections,types,characters,voice,breathing,reminders,theme}/**/*.ts'
			)
		].filter((path) => !/\.test\.ts$|guides-(en|id)|pattern-words|characters\/builtin/.test(path));
		const found = files.flatMap((path) => textInCode(path).map((text) => `${path}: ${text}`));
		expect(
			found.filter((entry) => !ALLOWED_IN_CODE.some((allowed) => entry.includes(allowed)))
		).toEqual([]);
	});

	it('is read before the language of the request is known', () => {
		const files = globSync('src/{lib,routes,cli}/**/*.{ts,svelte}').filter(
			(path) => !/\.test\.ts$/.test(path)
		);
		const found = files.flatMap((path) => textReadOnImport(path).map((text) => `${path}: ${text}`));
		expect(found).toEqual([]);
	});
});

/** For developers, or not text at all. */
const ALLOWED_IN_CODE = [
	// Keys on the keyboard and what can have the focus.
	': Escape',
	': Enter',
	': Tab',
	'[tabindex]',
	// What the framework says in English, so that it is not shown.
	'ErrorPage.svelte: Internal Error',
	'ErrorPage.svelte: Not Found',
	// Names of voices.
	': Google',
	': Natural',
	': Zira',
	': Samantha',
	// What is stored, not what is shown.
	'communicationStyle.ts',
	// Stands in the database for a name nobody gave.
	'settings/profile.ts: Local User',
	'ProfileSection.svelte: Straightforward',
	'ProfileSection.svelte: Professional',
	'ProfileSection.svelte: Empathetic',
	'ProfileSection.svelte: Analytical',
	// Never reaches the screen as it is.
	'chat.svelte.ts: Streaming interrupted.',
	'chat.svelte.ts: Response body is not readable',
	'preferences.ts: Emergency number must contain at least one digit',
	'schedule.ts: No check-in slot found within eight days'
];

describe('which language', () => {
	it.each([
		['id', 'en-US,en;q=0.9', 'id'],
		[undefined, 'id-ID,id;q=0.9,en-US;q=0.8', 'id'],
		[undefined, 'in', 'id'],
		[undefined, 'de-DE,de;q=0.9,id;q=0.5,en;q=0.7', 'en'],
		[undefined, 'fr', 'en'],
		[undefined, 'id;q=0', 'en'],
		[undefined, null, 'en'],
		['klingon', 'id', 'id']
	])('cookie %s and browser %s give %s', (cookie, accept, expected) => {
		expect(chooseLocale(cookie, accept)).toBe(expected);
	});

	it('keeps requests in different languages apart', async () => {
		const later = () => new Promise((resolve) => setTimeout(resolve, 5));
		const greet = (locale: 'en' | 'id') =>
			inLocale(locale, async () => {
				await later();
				return `${t.common.cancel} / ${say.missing.memory}`;
			});
		expect(await Promise.all([greet('en'), greet('id'), greet('en')])).toEqual([
			'Cancel / Memory not found.',
			'Batal / Ingatan tidak ditemukan.',
			'Cancel / Memory not found.'
		]);
	});

	it('speaks English where there is no request', () => {
		expect(t.common.cancel).toBe('Cancel');
	});
});
