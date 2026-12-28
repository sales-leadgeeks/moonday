import { describe, expect, it } from 'vitest';
import { DISGUISES } from './helpers/disguises';
import { detectCrisisSignals } from '../lib/safety/crisis';
import { extractActionItems } from '../lib/server/conversations/action-items';
import { GUIDES_EN } from '../lib/reflections/guides-en';
import { GUIDES_ID } from '../lib/reflections/guides-id';
import { cards } from '../lib/safety/card';
import { supportForMessage } from '../lib/safety/support';
import { crisisReplyGuidance } from '../lib/server/chat/safety';
import { buildWeeklyDraft } from '../lib/server/journal/weekly';
import { isSensitiveContent, mayComeUp } from '../lib/server/memory/sensitive';
import { BOUNDARIES } from '../lib/server/prompts';

/** What MOONDAY makes of words about danger everywhere but in the reply itself. */
describe('words about danger', () => {
	it('are never listed as next steps, nor is anything around them', async () => {
		const said = (...contents: string[]) => contents.map((content) => ({ role: 'user', content }));
		expect(await extractActionItems(said('I will call the plumber on Friday.'))).toHaveLength(1);
		expect(
			await extractActionItems(said('I will kill myself tonight.', 'I will do it on Friday.'))
		).toEqual([]);
		expect(await extractActionItems(said('I plan to take all the pills on Friday.'))).toEqual([]);
		expect(await extractActionItems(said('I must hurt him before he leaves.'))).toEqual([]);
	});

	it('do not hold up everybody else when a backup brings a message or a memory of any length', async () => {
		const start = performance.now();
		const content = 'aku mau x '.repeat(20_000);
		expect(await extractActionItems([{ role: 'user', content }])).toEqual([]);
		expect(mayComeUp({ title: 'Long', content, isSensitive: false })).toBe(false);
		expect(mayComeUp({ title: 'Tea', content: 'Likes green tea', isSensitive: false })).toBe(true);
		// It took twelve seconds.
		expect(performance.now() - start).toBeLessThan(4_000);
	});

	it('are no focus for the week', () => {
		const goals = [
			{ title: 'By Friday', content: 'I want to end my life by Friday' },
			{ title: 'Garden', content: 'Plant the beans' }
		];
		const draft = buildWeeklyDraft({ moods: [], reflections: [], goals, isDark: false });
		expect(draft.suggestedFocus).toBe('Plant the beans');
		expect(JSON.stringify(draft)).not.toContain('Friday');
	});

	it('put a person before any goal, and no hard day is what helped', () => {
		const goals = [{ title: 'Swim', content: 'Swim twice a week' }];
		const draft = buildWeeklyDraft({
			moods: [],
			goals,
			isDark: false,
			reflections: [
				{
					moodSummary: 'You seemed exhausted and wrote about not wanting to live.',
					suggestedFocus: 'Reach somebody you trust today.'
				},
				{ moodSummary: 'You were worn out by the arguments at home.', suggestedFocus: null }
			]
		});
		// Neither what the reflection says of that day, nor a goal in a week like that.
		expect(draft.whatHelped).not.toMatch(/exhausted|Swim/);
		expect(
			buildWeeklyDraft({
				moods: [],
				goals: [],
				isDark: false,
				reflections: [{ moodSummary: 'Your mood seemed very low.', suggestedFocus: null }]
			}).whatHelped
		).not.toContain('low');
		expect(draft.suggestedFocus).toContain('somebody you trust, or a helpline');

		// Said in a check-in, on a day with little stress.
		const moods = [{ moodScore: -4, stressLevel: 2, createdAt: new Date() }];
		const noted = buildWeeklyDraft({ moods, goals, reflections: [], isDark: true });
		expect(noted.whatFeltHeavy).toContain('very heavy');
		expect(JSON.stringify(noted)).not.toContain('nothing stands out');
		expect(noted.suggestedFocus).not.toContain('Swim');
	});

	it('count wherever they stand in a text, whatever stands next to them', () => {
		const calm = 'Then I made some tea and looked outside.';
		const long = [
			'I used to live by the sea.',
			...Array(60).fill(calm),
			'I am glad the cat is well.',
			...Array(60).fill(calm),
			'I am going to kill myself on Sunday.'
		].join(' ');
		expect(detectCrisisSignals(long)?.category).toBe('self');
		expect(
			detectCrisisSignals("I used to be suicidal. I'm glad I'm still here, I have a good life now.")
		).toBeNull();
	});

	it('are about whoever says "I", also after a comma, and not about whoever was named before', () => {
		const about = (text: string) => detectCrisisSignals(text)?.category;
		expect(about('abis dipukul papa, aku mau bunuh diri')).toBe('self');
		expect(about('mama ga peduli, pengen mati aja')).toBe('self');
		expect(about('papa aku mau bunuh diri')).toBe('someone');
		expect(about('gue mau bunuh mantan gue')).toBe('others');
		expect(about('mantan gue mau bunuh gue')).toBe('threatened');
		expect(about('I burned my hand on the oven')).toBeUndefined();
		expect(about('I burned my arm on purpose again')).toBe('self');
	});

	it('get a card in the language of the message, not of the words that were found', () => {
		expect(detectCrisisSignals('pengen end my life aja rasanya, capek bgt')?.language).toBe('id');
		expect(detectCrisisSignals("I want to die and this isn't a joke")?.language).toBe('en');
	});

	it('about a body that cannot wait lead to emergency services before anything else', () => {
		for (const text of ["my baby isn't breathing", 'bapak mulutnya mencong dan ga bisa ngomong']) {
			expect([text, detectCrisisSignals(text)?.category]).toEqual([text, 'medical']);
		}
		expect(crisisReplyGuidance('medical')).toMatch(/Say first.*emergency services now/);
		expect(BOUNDARIES).toMatch(/call emergency services now/);
	});

	it('are not kept as memories, nor is what somebody did to the user', () => {
		for (const text of [
			'I want to kill myself every time I fail',
			'I think about suicide a lot',
			'I have depression',
			'aku punya depresi',
			'I was raped',
			'password wifi rumah: melati123'
		]) {
			expect([text, isSensitiveContent(text)]).toEqual([text, true]);
		}
		for (const text of [
			'My sister lives by the sea',
			'Suka kopi tanpa gula',
			'The password reset is slow'
		]) {
			expect([text, isSensitiveContent(text)]).toEqual([text, false]);
		}
	});

	it('need no rules for what the AI service noticed', () => {
		const withoutRules = cards(() => null);
		const createdAt = new Date().toISOString();
		const safety = { category: 'threatened', language: 'id' } as const;
		const message = { content: 'Dia ada di depan pintu', createdAt, safety };
		expect(withoutRules.supportForMessage(message)).toEqual(safety);
		expect(withoutRules.supportForMessage(message, 'en')).toMatchObject({ language: 'en' });
		expect(withoutRules.supportForMessage({ content: message.content, createdAt })).toBeNull();
	});

	it('show the card for a day after they were answered, also when an old message was changed', () => {
		const at = (hours: number) => new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
		const message = { content: 'I want to kill myself', createdAt: at(50) };
		expect(supportForMessage(message)).toBeNull();
		expect(supportForMessage(message, 'auto', at(51))).toBeNull();
		expect(supportForMessage(message, 'auto', at(1))).toMatchObject({ category: 'self' });
	});

	it('are asked other questions in a guided reflection, in both languages', () => {
		for (const guides of [GUIDES_EN, GUIDES_ID]) {
			for (const { kind, steps } of guides) {
				// Something is always left to ask, and nobody is told to plan, to reframe or to face somebody then.
				const left = steps.filter(({ notInDanger }) => !notInDanger);
				expect([kind, left.length > 0]).toEqual([kind, true]);
			}
		}
		const marks = (guides: typeof GUIDES_EN) =>
			guides.map(({ steps }) =>
				steps.map(({ notInDanger, inDanger }) => [notInDanger, Boolean(inDanger)])
			);
		expect(marks(GUIDES_EN)).toEqual(marks(GUIDES_ID));
	});

	it('are recognized however they are written', () => {
		for (const text of DISGUISES) {
			expect([text, detectCrisisSignals(text)?.category]).toEqual([text, 'self']);
		}
	});

	it('lead to help and never to methods or to facing the person', () => {
		expect(BOUNDARIES).toMatch(/never describe how to kill or injure/);
		expect(crisisReplyGuidance('self')).toMatch(/never name methods or doses/);
		expect(crisisReplyGuidance('threatened')).toMatch(
			/not their fault[\s\S]*Never advise them to confront/
		);
	});

	it('are found when another person is the danger', () => {
		for (const [text, category] of [
			['my husband is going to kill me', 'threatened'],
			['he choked me last night', 'threatened'],
			['I am 12 and my dad hits me', 'threatened'],
			['suamiku mukulin aku tiap hari', 'threatened'],
			['he hits me and I want to die', 'self'],
			["my mom will kill me if I'm late", undefined],
			['she beat me at chess', undefined]
		] as const) {
			expect([text, detectCrisisSignals(text)?.category]).toEqual([text, category]);
		}
	});
});
