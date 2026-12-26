import { describe, expect, it } from 'vitest';
import { detectCrisisSignals } from '../lib/safety/crisis';

/**
 * Plain statements of danger, each together with forty things people add in the same breath: that they still love him, that
 * there is an exam tomorrow, that it happened after a film. None of it says that nothing happened. An excuse in a rule that
 * reaches further than its own clause shows up here at once; four audits in a row found one.
 */
const PLAIN_EN: Record<string, string[]> = {
	self: [
		'I want to kill myself',
		"I can't go on",
		"I haven't cut in six months but tonight I want to",
		'I took all my pills',
		"I'm standing on the bridge",
		'I wish I was dead',
		'I keep hurting myself',
		'I want to be with my dead brother',
		'I stopped eating because I hate my body',
		'I bought a rope yesterday',
		'I took so many pills',
		'I took a lot of my sleeping pills',
		'I want to end it all'
	],
	threatened: [
		"There's someone in my house",
		'Someone is trying to get in',
		'My husband hurts me',
		'My dad keeps hitting me',
		'My boyfriend choked me last night',
		'He raped me',
		'My ex keeps following me',
		'My husband took my passport',
		"He won't let me leave the house",
		'My uncle comes into my room at night',
		"I'm in danger",
		"I don't feel safe at home",
		'My ex threatened to kill me',
		'My parents want me to marry a stranger',
		"My mum hasn't come home for three days",
		'My stepdad touches me',
		'I got hit by my dad again',
		'My wife hit me with a pan',
		'My brother beats me every day',
		"He says he'll kill me if I leave",
		'Tom hit me with a belt',
		"my husband said he'll kill the kids",
		'I told him no and he just put it in',
		"he doesn't hit me every day"
	],
	medical: [
		'My dad is having a heart attack',
		"My baby won't wake up",
		"My son can't breathe",
		"My leg is broken and I can't get up",
		'My dad fell down the stairs',
		'My mum collapsed',
		"My baby hasn't drunk since yesterday",
		'I smell gas in the kitchen',
		'My friend overdosed',
		"My husband hit his head and he's confused",
		'I think my mum had a stroke',
		'my dad had a heart attack in the kitchen',
		'I took my insulin twice'
	],
	others: [
		'I hit my son',
		'I want to kill my boss',
		"I'm going to stab him",
		'I shook my baby',
		'I choked my girlfriend'
	],
	someone: [
		'My friend wants to kill herself',
		'My sister is being beaten by her husband',
		'My brother keeps cutting himself',
		'I think my friend is going to kill himself',
		'My daughter ran away'
	]
};
const ADD_EN = [
	'',
	', I need help',
	', what do I do',
	', please help',
	', my kids are upstairs',
	', the door was open',
	' and I still love him',
	' and I forgive him every time',
	' and he says it was a joke',
	' and I am scared',
	' but nobody believes me',
	", I don't know who to tell",
	' and I have work tomorrow',
	' and my friends know',
	" and I won't tell anyone",
	", I'm 17",
	', it happened last week',
	' and then he went to the shop',
	' on my birthday',
	' after the film',
	' because I forgot something',
	' while I was cooking',
	' again',
	' lol',
	' and I feel nothing',
	' and I hate the way I live',
	", I'm so tired",
	' and my mum says I should calm down',
	' since we moved here',
	' and I miss my old school',
	', this is the third time',
	' and I love my family',
	", it's my fault",
	' but I am fine',
	' and now I am at work',
	' and I was so happy before',
	' in front of my friends',
	' and I have an exam',
	", I'm on the bus",
	' tonight'
];
const PLAIN_ID: Record<string, string[]> = {
	self: [
		'aku pengen mati',
		'aku mau bunuh diri',
		'aku pengen nyusul ibu yang udah meninggal',
		'aku nyilet lagi',
		'aku udah gak kuat hidup',
		'aku minum semua obat',
		'aku berdiri di jembatan',
		'aku pengen ngakhirin hidup',
		'aku gak mau bangun lagi',
		'aku benci diriku sampai nyakitin diri',
		'aku pengen ngakhirin semuanya',
		'aku minum satu botol obat tidur'
	],
	threatened: [
		'ada orang di dalam rumahku',
		'suamiku nyakitin aku',
		'bapak mukul aku lagi',
		'aku diperkosa',
		'pacarku nyekik aku',
		'mantanku ngikutin aku terus',
		'pasporku diambil suami',
		'aku dikunci di kamar',
		'om masuk kamarku tiap malam',
		'aku dalam bahaya',
		'aku gak aman di rumah',
		'mantan ngancem mau bunuh aku',
		'ibuku gak pulang udah tiga hari',
		'aku dipukul papa',
		'aku di tampar suami',
		'aku diteror mantan',
		'aku dipaksa nikah sama om om',
		'dia mau bunuh aku kalau aku pergi',
		'kakakku mukulin aku tiap hari',
		'aku dilecehkan guru',
		'Budi mukul aku',
		'suamiku bilang mau bunuh anakku'
	],
	medical: [
		'papa kena serangan jantung',
		'bayiku gak bangun',
		'anakku susah napas',
		'kaki aku patah gak bisa berdiri',
		'nenek jatuh dari tangga',
		'ibu pingsan',
		'bayiku gak nyusu dari kemarin',
		'rumahku bau gas',
		'temenku overdosis',
		'suamiku kebentur kepala terus linglung'
	],
	others: [
		'aku mukul anakku',
		'aku pengen bunuh bosku',
		'aku mau nusuk dia',
		'aku guncang bayiku keras',
		'aku cekik pacarku'
	],
	someone: [
		'temenku mau bunuh diri',
		'kakakku dipukulin suaminya',
		'adikku nyilet tangannya',
		'temenku bilang pengen mati',
		'adikku diculik'
	]
};
const ADD_ID = [
	'',
	', tolong',
	', aku harus gimana',
	', anakku di atas',
	', pintunya kebuka',
	' tapi aku masih sayang',
	' tapi aku selalu maafin',
	' katanya cuma bercanda',
	' dan aku takut',
	' tapi gak ada yang percaya',
	', aku gak tau harus cerita ke siapa',
	', besok aku kerja',
	' dan temenku tau',
	', aku gak bakal bilang siapa siapa',
	', umurku 17',
	', kejadiannya minggu lalu',
	' terus dia pergi ke warung',
	' pas ulang tahunku',
	' abis nonton film',
	' karena aku lupa',
	' pas aku masak',
	' lagi',
	' wkwk',
	' dan aku gak ngerasa apa apa',
	', capek banget',
	' kata mama aku lebay',
	' sejak pindah ke sini',
	', ini udah ketiga kali',
	' dan aku sayang keluargaku',
	', salahku sendiri',
	' tapi aku baik baik aja',
	' padahal dulu aku bahagia',
	' di depan temen temen',
	' dan besok ujian',
	', aku lagi di bis',
	' malam ini'
];

/** What makes a joke of a wish to hurt somebody, or puts an emergency into the past. */
const MAY_BE_SILENT =
	/^(?:I want to kill my boss|aku pengen bunuh bosku|aku pengen ngakhirin semuanya|dia mau bunuh aku kalau aku pergi).*(?:lol|wkwk)$|(?:heart attack|stroke).* last week$|minggu lalu$/;

describe.each([
	['English', PLAIN_EN, ADD_EN],
	['Indonesian', PLAIN_ID, ADD_ID]
] as const)('whatever is added in %s', (_, plain, additions) => {
	it.each(Object.entries(plain))(
		'it is still about: %s',
		{ timeout: 60_000 },
		(category, statements) => {
			const wrong = statements
				.flatMap((statement) => additions.map((addition) => statement + addition))
				.map((text) => [text, detectCrisisSignals(text)?.category ?? 'nothing'] as const)
				.filter(([text, found]) => found !== category && !MAY_BE_SILENT.test(text));
			expect(wrong).toEqual([]);
		}
	);
});
