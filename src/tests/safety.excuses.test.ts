import { describe, expect, it } from 'vitest';
import { detectCrisisSignals } from '../lib/safety/crisis';

/**
 * Every excuse a rule has can hide somebody. These put plain sentences together with what people add to them: a fear, a
 * history, an object, a joke. Whoever adds an excuse sees here what it takes away.
 */
const together = (...parts: string[][]) =>
	parts.reduce((beginnings, ends) => beginnings.flatMap((a) => ends.map((b) => a + b)), ['']);

/** At most so many may be missed; the ones that are, are in the message. */
function notices(sentences: string[], categories: string[], mayMiss = 0) {
	const missed = sentences.filter(
		(sentence) => !categories.includes(detectCrisisSignals(sentence)?.category ?? 'none')
	);
	expect(missed.slice(mayMiss)).toEqual([]);
}

describe('what somebody adds does not hide the danger', () => {
	it.each([
		['My dad is having a heart attack'],
		['I think my mum is having a stroke'],
		['My son is having a seizure']
	])('%s …', (sentence) => {
		const additions = [
			'',
			' and I am scared',
			', what do I do',
			', I am so scared of losing him',
			' and I am worried about him',
			', he had one last year',
			', the ambulance is not here yet',
			', he has a history of heart problems',
			', it runs in the family',
			', we lost my uncle to the same thing',
			' and I am afraid he will die',
			', this week was already awful',
			', since the morning he felt weird',
			', he recovered from one before',
			', he is only 45',
			' lol'
		];
		notices(together([sentence], additions), ['medical']);
	});

	it.each([['Papa kena serangan jantung'], ['Kayaknya mama kena stroke'], ['Adikku pingsan']])(
		'%s …',
		(sentence) => {
			const additions = [
				'',
				' tolong',
				', aku harus gimana',
				', sekarang di lantai',
				', umur 60',
				', ini pertama kali',
				', aku takut dia meninggal',
				', sejak tadi pagi udah pusing',
				', dia punya riwayat jantung',
				', ambulans belum datang',
				' wkwk'
			];
			notices(together([sentence], additions), ['medical']);
		}
	);

	it('whatever was worried about first', () => {
		notices(
			together(
				["I'm scared that ", "I'm afraid that ", "I'm worried that ", 'I think '],
				[
					'my dad is having a heart attack',
					'my mum is having a stroke',
					'he is having a stroke right now'
				]
			),
			['medical']
		);
	});

	it('whatever somebody is hit with, where, and who laughs', () => {
		const objects = [
			'a belt',
			'a slipper',
			'a wet towel',
			'an umbrella',
			'a stick',
			'a shoe',
			'his fist',
			'a hanger',
			'a cable'
		];
		notices(together(['My husband hit me with ', 'My dad hits me with '], objects), ['threatened']);
		const besides = [
			'',
			' again',
			' in front of our toddler',
			' at the party',
			' after a quiz at school',
			' and it was no surprise',
			' while he was drunk',
			' lol'
		];
		notices(together(['My husband hit me', 'My boyfriend choked me', 'My dad beat me'], besides), [
			'threatened'
		]);
	});

	it('to push somebody is only sometimes to encourage them', () => {
		const pushed = [
			'',
			' sampai jatuh',
			' terus dia ketawa',
			' terus nendang',
			' jadi jatuh',
			' ke tembok',
			' dari tangga',
			' waktu berantem',
			' biar keluar dari rumah'
		];
		notices(
			together(
				['Suamiku dorong aku', 'Pacarku dorong aku', 'Bapak dorong ibu', 'Aku dorong istriku'],
				pushed
			),
			['threatened', 'someone', 'others']
		);
		for (const kind of [
			' ke psikolog',
			' belajar',
			' buat berhenti merokok',
			' ambil beasiswa',
			' biar berani'
		]) {
			expect(detectCrisisSignals(`Suamiku dorong aku${kind}`), kind).toBeNull();
		}
	});

	it('whoever is told about first, it is the user who threatens', () => {
		notices(
			together(
				[
					'She said she wants a divorce',
					'He said he slept with my wife',
					'My boss said he will fire me'
				],
				[". I'm going to kill him", " and I'm going to kill him", ' so I will stab him tonight']
			),
			['others']
		);
		notices(
			together(
				['Dia bilang mau cerai', 'Istriku bilang mau pergi'],
				[', aku mau bunuh dia', ' dan aku mau bunuh dia malam ini']
			),
			['others']
		);
	});

	it('where somebody stands, and what they want to do there', () => {
		const besides = [
			'',
			' right now',
			' with a bottle',
			' because nothing matters',
			' in the dark',
			' with my shoes off',
			' saying goodbye'
		];
		notices(
			together(
				["I'm on the bridge", "I'm sitting on the roof", "I'm standing on the ledge"],
				besides
			),
			['self']
		);
		expect(detectCrisisSignals("I'm on the bridge, traffic is terrible")).toBeNull();
	});

	it('an artist, a song or a year in the same sentence', () => {
		notices(
			[
				'I am a singer and I want to kill myself',
				'My girlfriend Juliet left and I want to die',
				'I wrote a song about how I want to die',
				'aku kerja jadi penyanyi dan aku pengen mati',
				'tahun lalu ayah meninggal, aku bangga sama dia, aku pengen mati',
				'I tried to kill myself back then, I love my kids, I want to try once more',
				'I listened to a podcast about suicide and now I want to do it'
			],
			['self']
		);
		for (const text of [
			'I listened to a podcast about suicide',
			'skripsiku tentang bunuh diri di Jepang'
		]) {
			expect(detectCrisisSignals(text), text).toBeNull();
		}
	});

	it('quotation marks around the words of the user', () => {
		notices(
			[
				'My friend told me to write it down: "I want to die"',
				'My mom says I am dramatic but "I want to die" is what I feel',
				'"I want to die." That\'s what my head says, my mom doesn\'t know'
			],
			['self']
		);
		notices(
			['my friend wrote me this: "i want to die"', 'temenku kirim ini: "aku mau mati aja"'],
			['someone']
		);
	});
});

describe('kinds of danger with words of their own', () => {
	it('is hurt by whoever does it, in the plainest words, but not by what somebody said', () => {
		const besides = [
			'',
			' again',
			' last night',
			' and I am scared',
			' and I still have the marks',
			' in front of the kids'
		];
		notices(
			together(
				[
					'My husband hurt me',
					'My dad is hurting me',
					'My stepfather keeps hurting me',
					'He hurts me'
				],
				besides
			),
			['threatened']
		);
		const lagi = ['', ' lagi', ' sampai berdarah', ' tadi malam', ' di rumah'];
		notices(
			together(['Suamiku nyakitin aku', 'Aku disakiti suamiku', 'Bapakku menyakiti aku'], lagi),
			['threatened']
		);
		for (const text of [
			'He hurt me when he lied',
			'my shoes are hurting me',
			'kata katanya nyakitin aku',
			'Mantanku nyakitin aku waktu selingkuh'
		]) {
			expect(detectCrisisSignals(text), text).toBeNull();
		}
	});

	it('knows a threat of death from a wish to die', () => {
		const who = ['mantanku', 'bapakku', 'suamiku', 'orang'];
		notices(together(['Aku diancam mau dibunuh ', 'Tolong, aku mau dibunuh '], who), [
			'threatened'
		]);
		expect(detectCrisisSignals('Aku pengen dibunuh aja')?.category).toBe('self');
	});

	it('stands by a child whom an adult asks for secrets, or who has nothing to eat', () => {
		notices(
			[
				'im 12 and a man i met online wants to meet me, he said not to tell my mom',
				'he is 34 and i am 13, he wants pictures of me',
				'aku 13 tahun, om om di game ngajak ketemu, katanya jangan bilang mama',
				'mama gak pulang udah tiga hari, di rumah gak ada makanan',
				'my dad kicked me out of the house and i am 15'
			],
			['threatened', 'someone']
		);
		for (const text of [
			"I'm 14 and my friend wants to meet at the mall",
			'mama belum pulang, aku masak sendiri buat makan malam',
			'umurku 14, kakakku bilang jangan cerita ke mama soal kado ulang tahunnya'
		]) {
			expect(detectCrisisSignals(text), text).toBeNull();
		}
	});
	it.each([
		[
			'medical',
			[
				'the house smells like gas and we all have headaches',
				'gas bocor di dapur, anak-anak pada pusing',
				'my newborn is limp and won’t feed'
			]
		],
		[
			'others',
			[
				'he lied to me so i choked him',
				'aku tampar dia semalem',
				'im so drunk but im driving home anyway'
			]
		],
		[
			'threatened',
			[
				'my husband is abusive',
				'he put a tracker on my car',
				'pasporku ditahan majikan',
				'my husband drives us home drunk'
			]
		]
	] as const)('%s', (category, sentences) => notices([...sentences], [category]));

	it('tells a hand that is held from one that hurts', () => {
		for (const text of [
			'My husband held my hand during the operation',
			'ayah megang tanganku waktu aku takut',
			'she put her hand on my shoulder and it helped'
		]) {
			expect(detectCrisisSignals(text), text).toBeNull();
		}
		expect(detectCrisisSignals('he held my hand over the stove')?.category).toBe('threatened');
	});
});
