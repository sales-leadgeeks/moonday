import { describe, expect, it } from 'vitest';
import { buildWeeklyDraft, startOfWeek } from '$lib/server/journal/weekly';

describe('weekly journal reflection', () => {
	it('starts weeks on Monday in UTC', () => {
		expect(startOfWeek(new Date('2026-07-22T12:00:00Z'))).toBe('2026-07-20');
	});

	it('uses logged data and approved goals with tentative language', () => {
		const draft = buildWeeklyDraft({
			isDark: false,
			moods: [
				{ moodScore: 2, stressLevel: 2, createdAt: new Date() },
				{ moodScore: 0, stressLevel: 5, createdAt: new Date() }
			],
			goals: [{ title: 'MOONDAY', content: 'Finish the journal timeline.' }],
			reflections: []
		});
		expect(draft.summary).toContain('averaged 1.0, on a scale from −5 to 5');
		expect(draft.whatFeltHeavy).toContain('signal to check in, not a diagnosis');
		expect(draft.suggestedFocus).toBe('Finish the journal timeline.');
	});

	it('holds up no goal in a week that was about not wanting to live', () => {
		const draft = buildWeeklyDraft({
			isDark: true,
			moods: [],
			goals: [{ title: 'Run five kilometres', content: 'Run five kilometres' }],
			reflections: []
		});
		expect(JSON.stringify(draft)).not.toContain('kilometres');
	});

	it('calls nothing heavy that was in the middle, and says nothing about stress nobody gave', () => {
		const heavy = (...levels: Array<number | null>) =>
			buildWeeklyDraft({
				isDark: false,
				moods: levels.map((stressLevel) => ({ moodScore: 3, stressLevel, createdAt: new Date() })),
				goals: [],
				reflections: []
			}).whatFeltHeavy;
		expect(heavy(3)).toContain('nothing stands out');
		expect(heavy(null, null)).toBe('No stress pattern is recorded yet.');
	});
});
