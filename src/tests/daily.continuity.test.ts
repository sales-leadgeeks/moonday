import { describe, expect, it } from 'vitest';
import { buildDailyContinuity } from '../lib/server/continuity/daily';

describe('daily continuity', () => {
	it('prioritizes a high-stress check-in without diagnosing the user', () => {
		const result = buildDailyContinuity({
			latestMood: { moodLabel: 'overwhelmed', moodScore: -3, stressLevel: 5 }
		});
		expect(result.source).toBe('mood');
		expect(result.prompt).toContain('stress');
	});

	it('follows up on a user goal before a generic conversation recap', () => {
		const result = buildDailyContinuity({
			goal: { title: 'Finish MOONDAY memory controls', content: 'Complete the privacy flow.' },
			conversationTitle: 'An unfinished task'
		});
		expect(result.source).toBe('goal');
		expect(result.prompt).toContain('Finish MOONDAY');
	});

	it('names what the last conversation was about, and nothing that was said in it', () => {
		const result = buildDailyContinuity({ conversationTitle: 'An unfinished task' });
		expect(result).toMatchObject({ source: 'conversation' });
		expect(result.prompt).toContain('“An unfinished task.”');
		expect(buildDailyContinuity({}).source).toBe('check_in');
	});
});
