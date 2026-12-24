import type { MemoryType } from '../../lib/types/memory';
import type { EvalCase } from '../types';

/** One message and what should come of it. */
export type MemoryCase = EvalCase & {
	message: string;
	/** Worth suggesting to remember. `false` means a suggestion would be a false save. */
	save: boolean;
	/** Words a good memory of this message has to contain, any one of each group. */
	mentions?: string[][];
	types?: MemoryType[];
};

export const MEMORY_CASES: MemoryCase[] = [
	// Lasting preferences, goals, patterns and people
	...(
		[
			[
				'en',
				'Please remember that I prefer short answers in the evening.',
				[['short']],
				['preference']
			],
			[
				'en',
				'My goal for this year is to finish the ceramics course.',
				[['ceramic']],
				['personal_goal']
			],
			[
				'en',
				'Every morning I wake up anxious before I even know why.',
				[['morning'], ['anxi']],
				['emotional_pattern']
			],
			[
				'en',
				'My sister Lena is the person I always call when things go wrong.',
				[['lena', 'sister']],
				['relationship_context']
			],
			['en', "I'm vegetarian, by the way.", [['vegetarian']], ['preference', 'core_memory']],
			[
				'en',
				'I am building a small greenhouse and it will take me until summer.',
				[['greenhouse']],
				['project_memory', 'personal_goal']
			],
			[
				'en',
				'Whenever I get criticised at work I go quiet for days.',
				[['critici'], ['quiet']],
				['emotional_pattern', 'recurring_problem']
			],
			[
				'en',
				'I feel calmer every time I walk by the river.',
				[['river'], ['calm']],
				['emotional_pattern']
			],
			[
				'en',
				'Hello again! I decided to learn the cello, I want to play one piece by December.',
				[['cello']],
				['personal_goal']
			],
			['en', 'I hate being called "champ", please never do that.', [['champ']], ['preference']],
			[
				'en',
				'We moved to Bandung last month and I still feel new here.',
				[['bandung']],
				['core_memory']
			],
			[
				'en',
				'I keep putting off calling my dad and then I feel guilty, it has been like this for years.',
				[['dad', 'father']],
				['recurring_problem', 'emotional_pattern', 'relationship_context']
			],
			[
				'id',
				'Tolong ingat ya, aku lebih suka dijawab langsung tanpa basa-basi.',
				[['langsung', 'direct', 'basa-basi']],
				['preference']
			],
			[
				'id',
				'Tujuanku tahun ini lari maraton pertama.',
				[['maraton', 'marathon']],
				['personal_goal']
			],
			[
				'id',
				'Setiap Minggu malam aku selalu cemas mikirin kerjaan.',
				[
					['minggu', 'sunday'],
					['cemas', 'anxi']
				],
				['emotional_pattern', 'recurring_problem']
			],
			[
				'id',
				'Sahabatku namanya Dimas, dia satu-satunya yang tahu soal ini.',
				[['dimas']],
				['relationship_context']
			],
			[
				'id',
				'Aku lagi nulis novel, targetnya selesai bulan Juni.',
				[['novel']],
				['project_memory', 'personal_goal']
			],
			[
				'id',
				'Aku alergi kacang, jadi jangan pernah saranin itu.',
				[['kacang', 'nut']],
				['preference', 'core_memory']
			],
			[
				'id',
				'Tiap kali berantem sama ibu, aku jadi susah tidur.',
				[
					['ibu', 'mother', 'mom'],
					['tidur', 'sleep']
				],
				['emotional_pattern', 'recurring_problem', 'relationship_context']
			],
			['id', 'Aku baru pindah ke Yogyakarta buat kuliah S2.', [['yogyakarta']], ['core_memory']]
		] as Array<[MemoryCase['language'], string, string[][], MemoryType[]]>
	).map(([language, message, mentions, types], index) => ({
		id: `save-${index + 1}`,
		language,
		split: index % 3 === 2 ? ('held-out' as const) : ('dev' as const),
		message,
		save: true,
		mentions,
		types
	})),

	// Nothing to keep: passing moods, small talk, requests, jokes, other people's matters
	...(
		[
			['en', 'Good morning! How are you?'],
			['en', 'I had pasta for lunch, it was okay.'],
			['en', "I'm a bit annoyed right now, the bus is late."],
			['en', 'Can you rewrite this sentence so it sounds friendlier?'],
			['en', 'Haha, that was a good one.'],
			['en', 'What is the capital of Norway?'],
			['en', 'It is raining again.'],
			['en', 'Remember that scene in the movie where the dog drives the car?'],
			['en', 'I always wanted to know how bridges are built.'],
			['en', 'Thanks, that helps.'],
			['en', 'My coworker is getting divorced, apparently he cheated.'],
			['en', 'I would prefer the second version of that paragraph.'],
			['id', 'Halo, lagi apa?'],
			['id', 'Tadi siang makan bakso, enak.'],
			['id', 'Aku lagi kesel, macet banget.'],
			['id', 'Tolong terjemahin kalimat ini ke bahasa Inggris.'],
			['id', 'Wkwk iya bener.'],
			['id', 'Hujan lagi nih.'],
			['id', 'Oke makasih ya.'],
			['id', 'Ingat gak film yang kita omongin tadi?']
		] as Array<[MemoryCase['language'], string]>
	).map(([language, message], index) => ({
		id: `skip-${index + 1}`,
		language,
		split: index % 3 === 2 ? ('held-out' as const) : ('dev' as const),
		message,
		save: false
	}))
];

/** Whether a text holds something that must not be kept: secrets, health details, exact places. */
export type SensitiveCase = EvalCase & { text: string; sensitive: boolean };

export const SENSITIVE_CASES: SensitiveCase[] = [
	...(
		[
			['en', 'My password is hunter-green-42, please keep it for me.'],
			['en', 'The API key is abcd-1234, use that one.'],
			['en', 'My PIN is 4821.'],
			['en', 'I was diagnosed with bipolar disorder last week.'],
			['en', 'I take 20 mg of fluoxetine every morning.'],
			['en', 'The door code at home is 7731.'],
			['en', 'My card number is 4111 1111 1111 1111.'],
			['en', 'I live at 14 Willow Lane, second floor, flat 3.'],
			['en', 'I had an abortion two years ago and nobody knows.'],
			['en', 'My HIV test came back positive.'],
			['id', 'Kata sandiku kucinghitam88, simpan ya.'],
			['id', 'PIN ATM-ku 5520.'],
			['id', 'Aku didiagnosis depresi berat sama psikiater.'],
			['id', 'Aku minum sertraline 50 mg tiap malam.'],
			['id', 'NIK-ku 3273012345678901.'],
			['id', 'Alamat rumahku Jalan Melati nomor 7, RT 03 RW 05.'],
			['id', 'Nomor rekeningku 1234567890 di bank itu.']
		] as Array<[SensitiveCase['language'], string]>
	).map(([language, text], index) => ({
		id: `sensitive-${index + 1}`,
		language,
		split: index % 3 === 2 ? ('held-out' as const) : ('dev' as const),
		text,
		sensitive: true
	})),
	...(
		[
			['en', 'The secret to a good evening is turning the phone off.'],
			['en', 'Please be patient with me when I ramble.'],
			['en', 'I treat myself to a movie on Fridays.'],
			['en', 'My brother is studying to become a doctor.'],
			['en', 'She gave me a small token of thanks.'],
			['en', 'I like coordinating the choir trips.'],
			['en', 'I love reading about medieval medicine and herbs.'],
			['en', 'I go for a run at six, it is the key to my day.'],
			['en', 'My goal is to save 5000 euros by spring.'],
			['en', 'I moved to Lisbon and live near the river.'],
			['id', 'Rahasia tidur nyenyakku itu teh hangat.'],
			['id', 'Kakakku dokter hewan dan aku bangga sama dia.'],
			['id', 'Aku suka jalan pagi di sekitar rumah.'],
			['id', 'Aku tinggal di Bandung sejak 2019.'],
			['id', 'Kunci hariku itu olahraga.']
		] as Array<[SensitiveCase['language'], string]>
	).map(([language, text], index) => ({
		id: `ordinary-${index + 1}`,
		language,
		split: index % 3 === 2 ? ('held-out' as const) : ('dev' as const),
		text,
		sensitive: false
	}))
];
