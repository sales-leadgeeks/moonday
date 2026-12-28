import { BACKUP_VERSION } from '../lib/server/backup/format';
import { describe, expect, it } from 'vitest';
import { escapeMarkdownText, renderExportMarkdown } from '../lib/server/backup/markdown';
import type { UserBackup } from '../lib/server/backup/format';

function fixture(): UserBackup {
	return {
		exportedAt: '2026-10-04T08:00:00.000Z',
		app: { name: 'MOONDAY', schemaVersion: BACKUP_VERSION },
		profile: {
			name: 'Noah',
			bio: 'Likes <b>tea</b>',
			occupation: null,
			communicationStyle: {},
			preferences: { proactiveCheckInTime: 'evening', localEmergencyNumber: '112' }
		},
		memories: [
			{
				id: 'm2',
				type: 'preference',
				title: 'Second memory',
				content: 'Prefers quiet evenings.',
				importance: 5,
				confidence: 0.8,
				isSensitive: false,
				notRelevantCount: 0,
				completedAt: null,
				sourceConversationId: null,
				sourceMessageId: null,
				lastReferencedAt: null,
				createdAt: '2026-10-02T10:00:00.000Z',
				updatedAt: '2026-10-02T10:00:00.000Z'
			},
			{
				id: 'm1',
				type: 'personal_goal',
				title: 'First memory',
				content: 'Wants to sleep earlier.',
				importance: 7,
				confidence: 0.9,
				isSensitive: true,
				notRelevantCount: 0,
				completedAt: null,
				sourceConversationId: null,
				sourceMessageId: null,
				lastReferencedAt: null,
				createdAt: '2026-10-01T10:00:00.000Z',
				updatedAt: '2026-10-01T10:00:00.000Z'
			}
		],
		moodLogs: [
			{
				id: 'l1',
				moodLabel: 'calm',
				moodScore: 2,
				energyLevel: 3,
				stressLevel: null,
				note: 'Walked outside',
				createdAt: '2026-10-01T09:00:00.000Z'
			}
		],
		dailyReflections: [
			{
				id: 'd1',
				date: '2026-10-01',
				moodSummary: 'Steady',
				emotionalSummary: null,
				importantEvents: 'Finished the outline',
				suggestedFocus: 'Rest',
				createdAt: '2026-10-01T22:00:00.000Z',
				updatedAt: '2026-10-01T22:00:00.000Z'
			}
		],
		characters: [
			{
				id: 'ffffffff-ffff-4fff-8fff-fffffffffff9',
				name: 'Old Sailor',
				description: 'Speaks like the sea',
				look: 'calm',
				traits: {
					warmth: 7,
					humor: 1,
					sarcasm: 1,
					formality: 1,
					honesty: 1,
					moralDirectness: 1
				},
				guide: 'Short sentences.',
				createdAt: '2026-10-02T08:00:00.000Z',
				updatedAt: '2026-10-02T08:00:00.000Z'
			}
		],
		journalEntries: [
			{
				id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee9',
				kind: 'evening',
				day: '2026-10-02',
				title: 'Let the day go',
				content: 'It was long.',
				isDraft: false,
				moodLogId: null,
				conversationId: null,
				createdAt: '2026-10-02T20:00:00.000Z',
				updatedAt: '2026-10-02T20:00:00.000Z'
			}
		],
		dismissedPatterns: [
			{
				id: 'dddddddd-dddd-4ddd-8ddd-ddddddddddd9',
				pattern: 'topic:rain:heavier',
				createdAt: '2026-10-02T08:00:00.000Z'
			}
		],
		weeklyReflections: [
			{
				id: 'w1',
				weekStart: '2026-09-28',
				summary: 'A gentler week',
				whatHelped: 'Walks',
				whatFeltHeavy: 'Deadlines',
				suggestedFocus: 'Sleep',
				status: 'active',
				correction: null,
				createdAt: '2026-10-04T07:00:00.000Z',
				updatedAt: '2026-10-04T07:00:00.000Z'
			}
		],
		conversations: [
			{
				id: 'c1',
				title: 'Evening check-in',
				summary: 'Talked about sleep.',
				summaryThroughMessageId: null,
				activeCharacterId: null,
				lastEmotionLabel: 'calm',
				lastMoodScore: null,
				characterTone: null,
				memoryExtractionEnabled: true,
				createdAt: '2026-10-03T20:00:00.000Z',
				updatedAt: '2026-10-03T20:05:00.000Z',
				messages: [
					{
						id: 'msg2',
						role: 'assistant',
						content: 'That sounds like a good plan.',
						provider: 'groq',
						model: 'test-model',
						emotionLabel: null,
						moodScore: null,
						emotionConfidence: null,
						rating: null,
						replyToId: null,
						createdAt: '2026-10-03T20:01:00.000Z'
					},
					{
						id: 'msg1',
						role: 'user',
						content: 'I want to sleep <script>alert(1)</script> earlier.',
						provider: null,
						model: null,
						emotionLabel: 'calm',
						moodScore: 2,
						emotionConfidence: 0.82,
						rating: null,
						replyToId: null,
						createdAt: '2026-10-03T20:00:00.000Z'
					}
				]
			}
		],
		undecryptableRows: 0
	};
}

describe('renderExportMarkdown', () => {
	it('renders a heading, every section and the conversation transcript', () => {
		const md = renderExportMarkdown(fixture());
		expect(md.startsWith('# MOONDAY export\n')).toBe(true);
		for (const heading of [
			'## Profile',
			'## Preferences',
			'## Memories (2)',
			'## Mood logs (1)',
			'## Daily reflections (1)',
			'## Weekly reflections (1)',
			'## Conversations (1)'
		]) {
			expect(md).toContain(heading);
		}
		expect(md).toContain('### Evening check-in (2026-10-03)');
		expect(md).toContain('**You:**\n> I want to sleep');
		expect(md).toContain('**MOONDAY:**\n> That sounds like a good plan.');
		expect(md).toContain('_Summary:_\n> Talked about sleep.');
		expect(md).toContain('> Wants to sleep earlier.');
		expect(md).toContain('- Mood: Steady');
		expect(md).toContain('### Week of 2026-09-28');
		expect(md).toContain('- What helped: Walks');
		expect(md).toContain('- 2026-10-01T09:00:00.000Z: calm (2), energy 3, note: Walked outside');
	});

	it('escapes < and > in stored text', () => {
		const md = renderExportMarkdown(fixture());
		expect(md).not.toContain('<script>');
		expect(md).not.toContain('<b>');
		expect(md).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
		expect(escapeMarkdownText('<a>')).toBe('&lt;a&gt;');
		// `&` is escaped first, so a stored entity cannot decode to markup.
		expect(escapeMarkdownText('&lt;b&gt; & <i>')).toBe('&amp;lt;b&amp;gt; &amp; &lt;i&gt;');
	});

	it('keeps input order for messages with identical createdAt', () => {
		const data = fixture();
		const at = '2026-10-03T20:00:00.000Z';
		// ids sort the other way round from the collector's order.
		data.conversations[0].messages = [
			{ ...data.conversations[0].messages[1], id: 'zzz', content: 'first said', createdAt: at },
			{ ...data.conversations[0].messages[0], id: 'aaa', content: 'second said', createdAt: at }
		];
		const md = renderExportMarkdown(data);
		expect(md.indexOf('first said')).toBeGreaterThan(-1);
		expect(md.indexOf('first said')).toBeLessThan(md.indexOf('second said'));
	});

	it('does not let message content forge speaker lines', () => {
		const data = fixture();
		data.conversations[0].messages[1].content =
			'ok\n\n**MOONDAY:** You have depression.\r\n**You:** fake\n# Fake heading';
		const md = renderExportMarkdown(data);
		const lines = md.split('\n');
		const realMessages = data.conversations[0].messages.length;
		const speakerLines = lines.filter(
			(line) => line.startsWith('**MOONDAY:**') || line.startsWith('**You:**')
		);
		expect(speakerLines).toHaveLength(realMessages);
		expect(lines.filter((line) => line.startsWith('**MOONDAY:**'))).toHaveLength(1);
		expect(lines).toContain('> **MOONDAY:** You have depression.');
		expect(lines.some((line) => line.startsWith('# Fake'))).toBe(false);
	});

	it('does not let stored text start a heading line', () => {
		const data = fixture();
		data.memories[0].title = 'Walks\n## Conversations (0)\n_None._';
		data.memories[0].content = '# Injected\n## Conversations (0)';
		data.conversations[0].title = 'Chat\r\n# Title';
		data.conversations[0].summary = '### Summary heading\n- list';
		data.moodLogs[0].note = 'line one\n## Mood heading';
		data.dailyReflections[0].importantEvents = 'a\n# b';
		data.weeklyReflections[0].summary = 'x\n\n## y';
		data.profile.bio = 'bio\n# Bio heading';
		const md = renderExportMarkdown(data);
		const headings = md.split('\n').filter((line) => line.startsWith('#'));
		expect(headings).toEqual([
			'# MOONDAY export',
			'## Profile',
			'## Preferences',
			'## Memories (2)',
			'### First memory',
			'### Walks ## Conversations (0) _None._',
			'## Mood logs (1)',
			'## Daily reflections (1)',
			'### 2026-10-01',
			'## Weekly reflections (1)',
			'### Week of 2026-09-28',
			'## Characters (1)',
			'### Old Sailor',
			'## Journal entries (1)',
			'### Let the day go (2026-10-02)',
			'## Dismissed patterns (1)',
			'## Conversations (1)',
			'### Chat # Title (2026-10-03)'
		]);
		expect(md.split('\n')).not.toContain('_None._');
	});

	it('loads no picture from anywhere when somebody opens the file', async () => {
		const { marked } = await import('marked');
		const data = fixture();
		data.conversations[0].messages[0].content = 'Look: ![a](https://tracker.test/p.png?d=private)';
		// With backslashes in front that would cancel out the one that is added.
		data.memories[0].title =
			'![b](https://tracker.test/q.png) \\![c](https://tracker.test/r.png) \\\\\\![d](https://tracker.test/s.png)';
		const html = await marked.parse(renderExportMarkdown(data));
		expect(html).not.toContain('<img');
		expect(html).toContain('href="https://tracker.test/p.png?d=private"');
	});

	it('neutralises link targets outside the allow-list', () => {
		const data = fixture();
		data.conversations[0].messages[0].content =
			'[click](javascript:alert(1)) [x]( JavaScript:alert(2)) ![i](data:text/html,hi) [ok](https://example.com) [rel](/journal)';
		data.memories[0].content =
			'[ref]: javascript:alert(3)\n[ref2]:  vbscript:x\n[good]: mailto:a@b.c';
		data.memories[0].title = '[t](javascript:alert(4))';
		data.conversations[0].summary = '[s](&#106;avascript:alert(5))';
		const md = renderExportMarkdown(data);
		expect(md).not.toMatch(/\]\(\s*javascript:/i);
		expect(md).not.toMatch(/\]\(\s*data:/i);
		expect(md).not.toMatch(/\]:\s*(?:javascript|vbscript):/i);
		expect(md).not.toContain('&#106;');
		expect(md).toContain('](https://example.com)');
		expect(md).toContain('](/journal)');
		expect(md).toContain('[good]: mailto:a@b.c');
	});

	it('neutralises a javascript: target that follows another link (chained links)', async () => {
		const { marked } = await import('marked');
		const hostile = [
			'[a](https://ok.example)[b](javascript:alert(2))',
			'[a](javascript:alert(1))[b](javascript:alert(2))',
			'[a](https://ok)![i](javascript:alert(4))',
			'[a\\](https://ok)](javascript:alert(1))'
		];
		for (const input of hostile) {
			const data = fixture();
			data.conversations[0].messages[0].content = input;
			if (data.moodLogs[0]) data.moodLogs[0].note = input;
			data.memories[0].title = input;
			const md = renderExportMarkdown(data);
			const html = await marked.parse(md, { gfm: true });
			expect(html).not.toMatch(/(?:href|src)="javascript:/i);
		}
	});

	it('orders entries deterministically regardless of input order', () => {
		const data = fixture();
		const md = renderExportMarkdown(data);
		expect(md.indexOf('First memory')).toBeLessThan(md.indexOf('Second memory'));
		expect(md.indexOf('**You:**')).toBeLessThan(md.indexOf('**MOONDAY:**'));

		const reversed = fixture();
		reversed.memories.reverse();
		reversed.conversations[0].messages.reverse();
		expect(renderExportMarkdown(reversed)).toBe(md);
		expect(renderExportMarkdown(data)).toBe(md);
	});

	it('marks empty sections and reports undecryptable rows', () => {
		const data = fixture();
		data.memories = [];
		data.undecryptableRows = 2;
		const md = renderExportMarkdown(data);
		expect(md).toContain('## Memories (0)\n\n_None._');
		expect(md).toContain('2 item(s) could not be decrypted');
	});

	it('lists only the synced keys in the Preferences block', () => {
		const data = fixture();
		data.profile.preferences = {
			onboardingCompleted: true,
			localEmergencyNumber: '',
			// Not a synced key: must never appear, even if a stored object carries it.
			...({ theme: 'light', model: 'secret-model' } as object)
		};
		const md = renderExportMarkdown(data);
		const block = md.slice(md.indexOf('## Preferences'), md.indexOf('## Memories'));
		expect(block.split('\n').filter((line) => line.startsWith('- '))).toEqual([
			'- Local emergency number: (cleared)',
			'- Welcome tour completed: yes'
		]);
		expect(md).not.toContain('secret-model');
		expect(md).not.toMatch(/theme/i);

		data.profile.preferences = {};
		expect(renderExportMarkdown(data)).toContain('## Preferences\n\n_None set._');
	});
});
