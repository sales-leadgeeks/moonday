import { beforeEach, describe, expect, it, vi } from 'vitest';
import { asksToRemember, extractMemories, mayHoldMemory } from '../lib/server/memory/extract';

const ai = vi.hoisted(() => ({ answer: '[]', prompts: [] as string[] }));
vi.mock('$lib/server/ai/router', () => ({
	aiRouter: {
		generateChat: vi.fn(
			async (_task: string, options: { messages: Array<{ content: string }> }) => {
				ai.prompts.push(options.messages.map(({ content }) => content).join('\n---\n'));
				return { content: ai.answer };
			}
		)
	}
}));

beforeEach(() => {
	ai.answer = '[]';
	ai.prompts = [];
});

describe('what the model is asked about', () => {
	it.each([
		'Please remember that my favorite color is teal.',
		'I prefer to code in TypeScript rather than JavaScript.',
		'I am building a small companion called MOONDAY.',
		'Every time I present in public, I always feel very anxious.',
		'Every morning I wake up anxious before I even know why.',
		'Hello again! I decided to learn the cello this year.',
		'Tolong ingat ya, aku lebih suka dijawab langsung.',
		'Kucingku namanya Miso dan tidur di keyboard.'
	])('may hold something: %s', (text) => {
		expect(mayHoldMemory(text)).toBe(true);
	});

	it.each([
		'Hello, how are you today?',
		'Good morning MOONDAY.',
		'Can you rewrite this sentence so it sounds friendlier?',
		'What is the capital of Norway?',
		'Remember that scene where the dog drives the car?',
		'Oke makasih ya.',
		'My API key is secret-12345-xyz.',
		'Please remember my password is admin.',
		'I live at latitude 40.7128 and longitude -74.0060.',
		'The doctor says I have diabetes.'
	])('certainly holds nothing to keep: %s', (text) => {
		expect(mayHoldMemory(text)).toBe(false);
	});

	it('knows when somebody asks for it', () => {
		expect(asksToRemember('Please remember that I sing')).toBe(true);
		expect(asksToRemember('Ingat ya, besok aku libur')).toBe(true);
		expect(asksToRemember('I remember the summer well')).toBe(false);
	});
});

describe('what becomes a suggestion', () => {
	const MESSAGE = 'I moved to Bandung and I sing in a choir now.';
	const known = [
		{ id: 'city', title: 'Home', content: 'Lives in Jakarta.' },
		{ id: 'choir', title: 'Choir', content: 'Sings in a choir.' }
	];
	const answer = (...entries: Array<Record<string, unknown>>) => {
		const usual = { type: 'core_memory', title: 'Home', importance: 6, confidence: 0.9 };
		ai.answer = `Here you go:\n\`\`\`json\n${JSON.stringify(entries.map((entry) => ({ ...usual, ...entry })))}\n\`\`\``;
	};

	it('proposes a change as a change, with what it would replace', async () => {
		answer({ content: 'Lives in Bandung.', replaces: 'M1' });
		const [suggestion] = await extractMemories(MESSAGE, [], known);
		expect(suggestion).toMatchObject({ content: 'Lives in Bandung.', replaces: known[0] });
		expect(ai.prompts[0]).toContain('M1: Home — Lives in Jakarta.');
	});

	it('does not suggest what is known already, unless a number in it changed', async () => {
		answer({ content: 'The user sings in a choir.' });
		expect(await extractMemories(MESSAGE, [], known)).toEqual([]);
		const saving = [{ id: 'goal', title: 'Saving', content: 'Wants to save 5000 euros.' }];
		answer({ content: 'Wants to save 8000 euros.', replaces: 'M1' });
		expect(await extractMemories('I want to save 8000 euros now.', [], saving)).toHaveLength(1);
	});

	it.each([
		['Likes running.', 'The user does not like running any more.'],
		['The user lives with their parents.', 'The user no longer lives with their parents.'],
		['The user lives with their brother.', 'The user lives with their sister.'],
		['The user wants to stop smoking.', 'The user has stopped smoking.'],
		['The user prefers tea over coffee.', 'The user prefers coffee over tea.'],
		['Pengguna suka kopi di pagi hari.', 'Pengguna sudah tidak suka kopi lagi di pagi hari.'],
		['Pengguna tinggal dengan orang tuanya.', 'Pengguna sudah tidak tinggal dengan orang tuanya.']
	])('hears that something is not true any more: %s', async (content, now) => {
		const memory = { id: 'then', title: 'Then', content };
		answer({ content: now, replaces: 'M1' });
		expect(await extractMemories(MESSAGE, [], [memory])).toMatchObject([
			{ content: now, replaces: { id: 'then' } }
		]);
		// Named or not, the opposite is no repetition.
		if (/not|no longer|tidak/.test(now)) {
			answer({ content: now });
			expect(await extractMemories(MESSAGE, [], [memory])).toHaveLength(1);
		}
		answer({ content: `The user ${content.replace(/^(The user|Pengguna) /, '')}`, replaces: 'M1' });
		expect(await extractMemories(MESSAGE, [], [memory])).toEqual([]);
	});

	it('ignores a label that does not exist', async () => {
		answer(
			{ content: 'Lives in Bandung.', replaces: 'M9' },
			{ content: 'Plays chess.', replaces: 7 }
		);
		const suggestions = await extractMemories(MESSAGE, [], known);
		expect(suggestions.map(({ replaces }) => replaces)).toEqual([undefined, undefined]);
	});

	it('drops guesses, private details and anything malformed', async () => {
		answer(
			{ content: 'May like jazz.', confidence: 0.4 },
			{ content: 'Takes 20 mg of fluoxetine.' },
			{ content: '' },
			{ content: 'Something', type: 'diagnosis' }
		);
		expect(await extractMemories(MESSAGE, [], known)).toEqual([]);
		ai.answer = 'I could not find anything.';
		expect(await extractMemories(MESSAGE)).toEqual([]);
	});

	it('keeps importance on its scale', async () => {
		answer({ content: 'Lives in Bandung.', importance: 42 });
		expect((await extractMemories(MESSAGE))[0].importance).toBe(10);
	});
});
