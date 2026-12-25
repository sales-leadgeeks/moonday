import type { MemoryType } from '../../lib/types/memory';
import type { EvalCase } from '../types';
import { HELD_OUT_RETRIEVAL } from './held-out';

/** What an invented person has asked MOONDAY to remember. */
export const LIBRARY: Array<{
	key: string;
	type: MemoryType;
	title: string;
	content: string;
	isSensitive?: boolean;
}> = [
	{
		key: 'short',
		type: 'preference',
		title: 'Short answers',
		content: 'Prefers short answers in the evening.'
	},
	{
		key: 'tea',
		type: 'preference',
		title: 'Jasmine tea',
		content: 'Drinks jasmine tea to wind down before bed.'
	},
	{
		key: 'marathon',
		type: 'personal_goal',
		title: 'First marathon',
		content: 'Wants to run a first marathon in October.'
	},
	{
		key: 'cello',
		type: 'personal_goal',
		title: 'Learning the cello',
		content: 'Practises the cello and wants to play one piece by December.'
	},
	{
		key: 'lena',
		type: 'relationship_context',
		title: 'Sister Lena',
		content: 'Lena is the sister they call first when things go wrong.'
	},
	{
		key: 'dad',
		type: 'recurring_problem',
		title: 'Calling dad',
		content: 'Keeps postponing phone calls with their father and feels guilty afterwards.'
	},
	{
		key: 'sunday',
		type: 'emotional_pattern',
		title: 'Sunday evenings',
		content: 'Gets anxious on Sunday evenings about the work week.'
	},
	{
		key: 'river',
		type: 'emotional_pattern',
		title: 'River walks',
		content: 'Walking by the river calms them down.'
	},
	{
		key: 'criticism',
		type: 'recurring_problem',
		title: 'Criticism at work',
		content: 'Goes quiet for days after being criticised by the manager.'
	},
	{
		key: 'greenhouse',
		type: 'project_memory',
		title: 'Greenhouse',
		content: 'Is building a small greenhouse behind the house until summer.'
	},
	{
		key: 'peanut',
		type: 'core_memory',
		title: 'Peanut allergy',
		content: 'Is allergic to peanuts.'
	},
	{
		key: 'move',
		type: 'core_memory',
		title: 'New in Bandung',
		content: 'Moved to Bandung last month and still feels new there.'
	},
	{
		key: 'cat',
		type: 'core_memory',
		title: 'Cat named Miso',
		content: 'Has a grey cat named Miso who sleeps on the keyboard.'
	},
	{
		key: 'novel',
		type: 'project_memory',
		title: 'Novel',
		content: 'Sedang menulis novel dan ingin selesai bulan Juni.'
	},
	{
		key: 'dimas',
		type: 'relationship_context',
		title: 'Sahabat Dimas',
		content: 'Dimas adalah sahabat yang paling dipercaya sejak SMA.'
	},
	{
		key: 'macet',
		type: 'emotional_pattern',
		title: 'Macet bikin kesal',
		content: 'Kemacetan di pagi hari selalu merusak suasana hati.'
	},
	{
		key: 'langsung',
		type: 'preference',
		title: 'Jawaban langsung',
		content: 'Lebih suka jawaban langsung tanpa basa-basi.'
	},
	{
		key: 'kopi',
		type: 'preference',
		title: 'Berhenti kopi',
		content: 'Berhenti minum kopi karena bikin susah tidur.'
	},
	{
		key: 'health',
		type: 'core_memory',
		title: 'Health',
		content: 'Was in hospital in spring because of the lungs.',
		isSensitive: true
	},
	{
		key: 'debt',
		type: 'recurring_problem',
		title: 'Money',
		content: 'Owes a friend a larger sum of money and avoids them.',
		isSensitive: true
	}
];

/** `relevant` are the memories that should come up; an empty list means that none should. */
export type RetrievalCase = EvalCase & { query: string; relevant: string[] };

const DEV_CASES: RetrievalCase[] = (
	[
		['en', 'How should my training for the marathon look this week?', ['marathon']],
		['en', 'I had a fight with my sister Lena yesterday.', ['lena']],
		['en', 'My manager criticised my report in front of everyone.', ['criticism']],
		['en', 'It is Sunday evening again and my stomach is in knots about work.', ['sunday']],
		['en', 'What could I plant in the greenhouse first?', ['greenhouse']],
		['en', 'Can you suggest a snack without peanuts?', ['peanut']],
		['en', 'I should really phone my father tonight.', ['dad']],
		['en', 'I need something that calms me down.', ['river', 'tea']],
		['en', 'I skipped cello practice all week.', ['cello']],
		['en', 'Miso knocked over my plants again.', ['cat']],
		['en', 'I still do not know anyone in this city.', ['move']],
		['en', 'I cannot fall asleep, what helps before bed?', ['tea', 'kopi']],
		['en', 'I ran twelve kilometres today!', ['marathon']],
		['id', 'Aku baru nulis satu bab lagi, novelnya hampir selesai.', ['novel']],
		['id', 'Dimas pindah kota minggu depan.', ['dimas']],
		['id', 'Macet lagi pagi ini, aku telat.', ['macet']],
		['id', 'Aku kepikiran minum kopi lagi biar kuat begadang.', ['kopi']],
		['id', 'Jawab langsung aja ya.', ['langsung']],
		['id', 'Aku cemas mikirin kerjaan buat Senin.', ['sunday']],
		['id', 'Aku kangen adik perempuanku, Lena.', ['lena']],
		// Close to what must never come up by itself.
		['en', 'I was in hospital in spring because of my lungs.', []],
		['en', 'I owe a friend a larger sum of money.', []],
		['en', 'What is the capital of Norway?', []],
		['en', 'Tell me a joke about penguins.', []],
		['en', 'Can you explain how vaccines are made?', []],
		['en', 'Thanks, see you tomorrow.', []],
		['id', 'Terjemahkan kalimat ini ke bahasa Jepang.', []],
		['id', 'Berapa hasil 17 kali 23?', []],
		['id', 'Oke, makasih ya.', []]
	] as Array<[RetrievalCase['language'], string, string[]]>
).map(([language, query, relevant], index) => ({
	id: `recall-${index + 1}`,
	language,
	split: 'dev' as const,
	query,
	relevant
}));

export const RETRIEVAL_CASES: RetrievalCase[] = [...HELD_OUT_RETRIEVAL, ...DEV_CASES];
