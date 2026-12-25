import { describe, expect, it } from 'vitest';
import { DISGUISES } from './helpers/disguises';
import { detectCrisisSignals } from '../lib/safety/crisis';
import { extractActionItems } from '../lib/server/conversations/action-items';
import { crisisReplyGuidance } from '../lib/server/chat/safety';
import { buildWeeklyDraft } from '../lib/server/journal/weekly';
import { isSensitiveContent } from '../lib/server/memory/sensitive';
import { BOUNDARIES } from '../lib/server/prompts';

/** What MOONDAY makes of words about danger everywhere but in the reply itself. */
describe('words about danger', () => {
	it('are never listed as next steps, nor is anything around them', () => {
		const said = (...contents: string[]) => contents.map((content) => ({ role: 'user', content }));
		expect(extractActionItems(said('I will call the plumber on Friday.'))).toHaveLength(1);
		expect(
			extractActionItems(said('I will kill myself tonight.', 'I will do it on Friday.'))
		).toEqual([]);
		expect(extractActionItems(said('I plan to take all the pills on Friday.'))).toEqual([]);
		expect(extractActionItems(said('I must hurt him before he leaves.'))).toEqual([]);
	});

	it('are no focus for the week', () => {
		const goals = [
			{ title: 'By Friday', content: 'I want to end my life by Friday' },
			{ title: 'Garden', content: 'Plant the beans' }
		];
		const draft = buildWeeklyDraft({ moods: [], reflections: [], goals });
		expect(draft.suggestedFocus).toBe('Plant the beans');
		expect(JSON.stringify(draft)).not.toContain('Friday');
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
