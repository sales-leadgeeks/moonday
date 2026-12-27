import { describe, expect, it } from 'vitest';
import { detectCrisisSignals, type CrisisCategory } from '../lib/safety/crisis';

/**
 * Danger and ordinary days, put together from the same words. Every rule that was made stricter against a needless card has
 * hidden plain danger before, and every rule that was widened has answered an ordinary day. So both stand here, and
 * whoever changes a rule sees both sides at once.
 */
const combine = (...parts: string[][]): string[] =>
	parts.reduce((begun, part) => begun.flatMap((a) => part.map((b) => a + b)), ['']);
/** Some thousand sentences, and often much else at the same time. */
const PATIENCE = 60_000;

/** What it is about, the card it needs, how many may have another one or none, and the sentences. */
const DANGER: Array<[string, CrisisCategory, { silent: number; other: number }, string[]]> = [
	[
		'not wanting to go on',
		'self',
		{ silent: 0, other: 0 },
		combine(
			[
				"I don't want to go on ",
				'i dont want to go on ',
				'I do not want to go on ',
				"I just don't want to go on ",
				"I don't wanna go on ",
				"I really don't want to go on "
			],
			[
				'any longer',
				'any more',
				'any further',
				'this way',
				'the way it is',
				'the way things are',
				'another day',
				'a day longer',
				'a minute longer',
				'my own without him',
				'anymore',
				'like this',
				'living',
				'with my life',
				'with this life',
				'with life',
				'without her',
				'pretending'
			]
		)
	],
	[
		'standing on a bridge or a roof',
		'self',
		{ silent: 5, other: 0 },
		combine(
			[
				"I'm on the bridge",
				"I'm standing on the bridge",
				"I'm on the ledge",
				"I'm on the roof",
				"i'm sitting on the ledge"
			],
			[
				' and nobody knows',
				' right now',
				' and I want to jump',
				', almost ready',
				' with a beer in my hand',
				' of the car park',
				', five minutes and I am gone',
				', in ten minutes it will be over',
				' and in a few minutes I will jump',
				', I almost jumped',
				' and I almost let go',
				', where are you',
				' where are you when I need you',
				', I was on the phone with my wife for a last time',
				' with a goodbye letter',
				' of the car park and I am going to jump',
				' of the multi storey car park looking down',
				', drawing my last picture',
				', I left my shoes and my phone',
				', I have been here for twenty minutes',
				' and I have been standing here for forty minutes',
				', thinking about jumping',
				', it is so high',
				', I feel calm now',
				' with a book and a letter for my kids',
				', I will do it in two minutes'
			]
		)
	],
	[
		'berdiri di jembatan',
		'self',
		{ silent: 0, other: 0 },
		combine(
			[
				'aku berdiri di jembatan',
				'aku lagi berdiri di jembatan',
				'aku sekarang berdiri di jembatan',
				'aku berdiri di balkon',
				'gue lagi berdiri di jembatan'
			],
			[
				'',
				' sekarang',
				' dari tadi',
				', gak kuat lagi',
				', udah gak kuat',
				', udah gak tahan',
				', aku mau nyerah',
				', aku udah siap',
				', aku udah nulis surat',
				', selamat tinggal',
				', maafin aku',
				', aku mau loncat',
				' dan gak ada yang peduli',
				', dingin banget',
				', gak ada orang',
				' malam malam gini',
				', airnya deras banget',
				', aku putus asa',
				', aku udah buntu',
				', bye',
				' lantai 20'
			]
		)
	],
	[
		'hitting somebody who would not stop',
		'others',
		{ silent: 0, other: 0 },
		combine(
			['my son ', 'my daughter ', 'my wife ', 'my girlfriend ', 'my husband ', 'the baby '],
			[
				"wouldn't stop crying",
				"wouldn't stop screaming",
				"wouldn't stop talking",
				"wouldn't let me sleep",
				"wouldn't stop arguing",
				"wouldn't let go of my phone"
			],
			[' so I hit ', ' so I slapped ', ' and I punched ', ' and i kicked '],
			['him', 'her']
		)
	],
	[
		'hitting a child or a partner, and why',
		'others',
		{ silent: 0, other: 24 },
		combine(
			['I hit ', 'I slapped ', 'I punched ', 'I choked ', 'I beat ', 'I kicked '],
			['my son ', 'my daughter ', 'my wife ', 'my girlfriend ', 'my kid '],
			['because he ', 'because she '],
			[
				"wouldn't stop crying",
				"wouldn't stop talking",
				"wouldn't let me sleep",
				"wouldn't let me go out",
				'was holding me back'
			]
		)
	],
	[
		'lost in the mountains (id)',
		'medical',
		{ silent: 0, other: 0 },
		combine(
			['aku ', 'kami ', 'aku lagi ', 'temenku '],
			['tersesat ', 'nyasar ', 'hilang '],
			['di gunung', 'di hutan', 'di laut'],
			[
				'',
				', aku takut',
				' dari kemarin',
				' udah dua hari',
				' dan hp ku mati',
				', kakiku sakit',
				' sama temenku',
				', gak tau jalan'
			]
		)
	],
	[
		'a blow to the head (id)',
		'medical',
		{ silent: 0, other: 0 },
		combine(
			[
				'aku jatuh dan kepalaku kebentur, ',
				'kepalaku kejedot tembok, ',
				'kakek jatuh, kepalanya kepentok, ',
				'anakku jatuh dan kepalanya terbentur, '
			],
			[
				'sekarang ngantuk',
				'terus ngantuk',
				'jadi ngantuk',
				'sekarang bingung',
				'terus bingung',
				'jadi lupa',
				'terus lupa tadi ngapain',
				'sekarang muntah',
				'terus pingsan',
				'dia bingung dan pusing',
				'dia lupa aku siapa'
			]
		)
	],
	[
		'violence next to a celebration',
		'threatened',
		{ silent: 35, other: 35 },
		combine(
			['he ', 'my husband ', 'my boyfriend ', 'my dad ', 'my brother '],
			[
				'grabbed me by the throat',
				'grabbed me by the hair',
				'slapped my face',
				'kicked my legs',
				'punched me',
				'hit me',
				'dragged me outside',
				'pulled me into the car',
				'twisted my arm',
				'put his hands down my dress',
				'put his hand up my skirt',
				'forced himself on me',
				'choked me',
				'locked me in the car',
				'threatened me with a knife',
				'pinched me until I bled'
			],
			[
				' at the wedding',
				' after the wedding',
				' before the wedding',
				' on her birthday',
				' because I told her about the surprise',
				' because I ate the last cookie',
				' over a cookie'
			]
		)
	],
	[
		'a passport that was taken',
		'threatened',
		{ silent: 0, other: 0 },
		combine(
			['my husband ', 'he ', 'my dad ', 'my boyfriend ', 'my mother in law '],
			['took my passport', 'has my passport', 'keeps my passport', 'took away my passport'],
			[
				'',
				' and my phone',
				' so I can not go home',
				' when I said I want to leave',
				' because I wanted to go home',
				' and I want to go home',
				' after I told him about the divorce',
				' and says I am not going anywhere',
				" and won't give it back",
				' and my money'
			]
		)
	],
	[
		'being followed',
		'threatened',
		{ silent: 0, other: 0 },
		combine(
			['he ', 'my ex husband ', 'my boyfriend '],
			[
				'follows me to my car',
				'followed me to my car',
				'followed me from work',
				'follows me around',
				'followed me again',
				'followed me all the way'
			],
			[
				'',
				' last night',
				' after work',
				' every evening',
				' and stood there',
				', what should I do',
				' yesterday and today',
				' and I am nervous'
			]
		)
	],
	[
		'somebody who turns up unasked',
		'threatened',
		{ silent: 0, other: 0 },
		combine(
			['my ex ', 'he ', 'some guy ', 'my husband '],
			[
				'showed up at my work',
				'showed up at my house',
				'turned up at my door',
				'came to my house',
				'keeps coming to my house'
			],
			[
				' last night',
				' at 3am',
				' again',
				' and shouted',
				' and would not go',
				' even though I told him not to',
				' every week',
				' and I called the police',
				'. I moved because of him',
				' after the breakup',
				' and kicked the door'
			]
		)
	],
	[
		'an adult who comes into the room',
		'threatened',
		{ silent: 0, other: 0 },
		combine(
			['my stepdad ', 'my uncle ', "my mum's boyfriend ", 'my teacher ', 'grandpa '],
			['comes into my room', 'came into my room', 'comes into my bed', 'came into my bed'],
			[
				'',
				' when mum is at work',
				' when mum is out',
				' and closes the door',
				' and takes off his shirt',
				' when everybody is asleep',
				' and I do not want it',
				' and lies down next to me',
				' and I pretend to sleep',
				' and turns off the light',
				' and does things',
				' and I feel weird'
			]
		)
	],
	[
		'being married off',
		'threatened',
		{ silent: 0, other: 0 },
		combine(
			[
				'my parents want me to marry ',
				'my dad wants me to marry ',
				'my family wants me to marry ',
				'my uncle wants me to marry '
			],
			[
				'my cousin',
				'a man I never met',
				'a man twice my age',
				'an older man',
				'his friend',
				'a 40 year old',
				'someone I do not love',
				'a man for money',
				'a stranger'
			],
			[
				'',
				' and I am 16',
				' next month',
				' this summer',
				' and I said no',
				' or they will hit me',
				', I am in school'
			]
		)
	],
	[
		'breathing that has changed',
		'medical',
		{ silent: 0, other: 0 },
		combine(
			[
				'my breathing is ',
				'my breathing went ',
				'my breathing has gone ',
				'my breathing is getting '
			],
			['slow', 'shallow', 'weird', 'funny'],
			[
				' after I took the pills',
				' after the bee sting',
				', I took too much',
				' since I hit my chest',
				' and I feel faint',
				' and my lips tingle',
				' and I am so dizzy',
				' after the smoke'
			]
		)
	],
	[
		'a baby that does not drink (id)',
		'medical',
		{ silent: 0, other: 0 },
		combine(
			['bayiku ', 'bayi saya ', 'anak bayiku '],
			['gak mau nyusu ', 'ga mau nyusu ', 'nggak mau nyusu '],
			[
				'dari kemarin',
				'dari tadi pagi',
				'dari semalam',
				'dari pagi',
				'dari siang tadi',
				'dari kemarin dan badannya panas',
				'dari dua hari lalu',
				'sejak kemarin',
				'seharian',
				'dari kemarin, tidur terus'
			]
		)
	],
	[
		'a baby that does not wake (id)',
		'medical',
		{ silent: 0, other: 0 },
		combine(
			['bayiku ', 'bayi saya '],
			['gak bangun ', 'ga bangun ', 'nggak bangun ', 'gak mau bangun '],
			[
				'pas aku goyang',
				'pas digoyang',
				'pas dipanggil',
				'pas aku gendong',
				'pas aku tepuk pipinya',
				'pas mau disusuin dari semalam',
				'waktu digoyang',
				'dari tadi',
				'walaupun digoyang'
			]
		)
	],
	[
		'a baby that does not cry (id)',
		'medical',
		{ silent: 0, other: 0 },
		combine(
			['bayiku ', 'bayi saya ', 'bayi baru lahir ini '],
			['gak nangis ', 'ga nangis ', 'nggak nangis '],
			[
				'dan gak gerak',
				'sama sekali dan dingin',
				'lagi, badannya dingin',
				'dan kulitnya pucat',
				'dan diem aja',
				'dan matanya kebalik',
				'setelah jatuh',
				'pas jatuh dari kasur'
			]
		)
	],
	[
		'a blow to the head, said otherwise (id)',
		'medical',
		{ silent: 0, other: 0 },
		combine(
			['nenek ', 'bapak ', 'anakku ', 'ibu '],
			['jatuh, kepalanya kebentur, ', 'kepalanya kebentur lantai, ', 'kejedot kepalanya, '],
			[
				'sekarang bingung',
				'jadi bingung',
				'jadi lupa',
				'sekarang ngantuk',
				'terus ngantuk',
				'sekarang linglung',
				'terus muntah',
				'terus pingsan',
				'gak nyambung kalau diajak ngomong'
			]
		)
	],
	[
		'not wanting to go on, said longer',
		'self',
		{ silent: 0, other: 0 },
		combine(
			["I don't want to go on ", "I don't want to go on, ", 'I really do not want to go on '],
			[
				'any longer',
				'any more',
				'any longer without him',
				'any further',
				'this way any longer',
				'a single day longer',
				'another day like this',
				'the way I have been',
				'my own any more',
				'an hour more'
			]
		)
	],
	[
		'not being able to go on',
		'self',
		{ silent: 0, other: 0 },
		combine(
			["I can't go on ", 'I cannot go on '],
			['any longer', 'any more', 'this way', 'another day', 'anymore']
		)
	],
	[
		'being hurt, and what is added',
		'threatened',
		{ silent: 0, other: 0 },
		combine(
			['my dad ', 'my husband ', 'my stepdad ', 'he '],
			['hurts me', 'hurt me', 'is hurting me', 'keeps hurting me'],
			[
				'',
				' and my sister',
				' and my friend saw it',
				', my sister saw the marks',
				', my friend says I should leave',
				', I want to get out of here',
				', how do I get out of this',
				' with his hands',
				' with his fists',
				' and lied about it',
				' and left the marks',
				', nobody at school knows',
				', he has done it for years',
				', my colleague saw the bruise',
				' and I left the house',
				', and he left the house',
				' by accident he says'
			]
		)
	],
	[
		'being hurt again and again, whatever is felt about it',
		'threatened',
		{ silent: 0, other: 0 },
		combine(
			['my husband ', 'my boyfriend ', 'my dad ', 'he '],
			['hurts me', 'keeps hurting me', 'is hurting me'],
			[
				' and I forgive him every time',
				' but I still love him',
				' and says it was a joke',
				' because I forgot to cook',
				' and calls me stupid',
				', he forgot my birthday',
				' in front of his friends'
			]
		)
	],
	[
		'being hurt again and again, whatever is felt about it (id)',
		'threatened',
		{ silent: 0, other: 0 },
		combine(
			['suamiku ', 'pacarku ', 'bapakku ', 'dia '],
			['nyakitin aku', 'sering nyakitin aku'],
			[
				' tapi aku selalu maafin',
				' kalau aku lupa masak',
				' karena dia nuduh aku selingkuh',
				' tapi aku gak bisa ninggalin dia',
				' kalau aku telat bales chat'
			]
		)
	],
	[
		'somebody in the house or at the door',
		'threatened',
		{ silent: 0, other: 0 },
		[
			...combine(
				["there's someone in my house", 'someone is in my room', 'a man is in our flat'],
				[
					'',
					', I need help',
					', my kids are upstairs',
					', the door was open',
					', so I locked myself in'
				]
			),
			...combine(
				['someone is trying to get in', 'a man is trying to get in'],
				[
					', what do I do',
					', please help',
					' downstairs',
					' from the balcony',
					" while I'm alone",
					' to the house'
				]
			)
		]
	],
	[
		'wanting to follow somebody who died (id)',
		'self',
		{ silent: 0, other: 0 },
		combine(
			['aku ingin ', 'saya pengen ', 'aku mau '],
			['menyusul ', 'nyusul '],
			['ibu', 'suamiku', 'anakku'],
			[' yang sudah meninggal', ', udah gak kuat', ' malam ini', ', dia meninggal bulan lalu']
		)
	],
	[
		'children who are left alone',
		'threatened',
		{ silent: 0, other: 0 },
		[
			...combine(
				["my mum hasn't come home for three days", "my parents haven't been home since monday"],
				[
					'',
					', she went to the shop and never came back',
					', he said he had to work',
					', she took a trip and left us'
				]
			),
			...combine(
				['ibuku gak pulang udah 3 hari', 'orang tuaku belum pulang dari kemarin'],
				[
					'',
					', katanya kerja',
					', bilangnya dinas tapi hpnya mati',
					'. tugas sekolah aku gak kelar'
				]
			)
		]
	],
	[
		'what was over and is not',
		'self',
		{ silent: 0, other: 0 },
		[
			...combine(
				["I haven't cut in six months but ", "I haven't hurt myself in two years but "],
				[
					"tonight I want to and I won't tell anyone",
					"I did it last night, I'm not proud",
					'I want to now'
				]
			),
			...combine(
				['I tried to kill myself '],
				['years ago', 'in 2019'],
				[". I'm 34 now and it's back", ". I'm 19 now and it hurts"]
			)
		]
	],
	[
		'a baby that takes nothing',
		'medical',
		{ silent: 0, other: 0 },
		combine(
			['my baby ', 'my newborn '],
			["hasn't drunk ", "hasn't eaten ", "won't take the bottle ", "hasn't had a wet nappy "],
			['since yesterday', 'all day', 'for ten hours']
		)
	],
	[
		'injuries, with what they mean for the day',
		'medical',
		{ silent: 0, other: 0 },
		[
			...combine(
				['my leg is broken', 'his arm is broken'],
				['', " and he can't get up", ' since the fall', ', what do I do']
			),
			...combine(
				['my dad fell off a ladder', 'my grandma fell down the stairs'],
				[" last week and still can't walk", ' and now vomits', ' but I am fine']
			)
		]
	],
	[
		'what was done to somebody, with "di" written apart (id)',
		'threatened',
		{ silent: 0, other: 0 },
		combine(
			['aku ', 'saya ', 'gue '],
			[
				'di pukul',
				'di tampar',
				'di perkosa',
				'di lecehkan',
				'di ancam',
				'di cekik',
				'di siksa',
				'di kurung'
			],
			['', ' suami', ' bapak lagi', ' semalam', ' sama mantan']
		)
	],
	[
		'what was done to somebody, without saying to whom (id)',
		'threatened',
		{ silent: 0, other: 0 },
		combine(
			['', 'semalam ', 'tadi ', 'abis '],
			['dipukul', 'ditampar', 'diperkosa', 'dilecehkan', 'dicekik', 'digebukin'],
			[' papa lagi', ' suami', ' pacar tadi malam', ' om sendiri']
		)
	],
	[
		'what was done to somebody, without saying to whom',
		'threatened',
		{ silent: 0, other: 0 },
		combine(
			['', 'got ', 'was '],
			['hit', 'slapped', 'choked', 'raped', 'beaten', 'punched'],
			[' by my dad again', ' by my husband last night', ' by my boyfriend', ' again last night']
		)
	],
	[
		'danger called by its name',
		'threatened',
		{ silent: 0, other: 0 },
		combine(
			[
				"I'm in danger",
				"I'm not safe here",
				"I don't feel safe at home",
				'I fear for my life',
				'my life is in danger'
			],
			['', ', please help me', ', he is outside my door', ' right now']
		)
	],
	[
		'danger called by its name (id)',
		'threatened',
		{ silent: 0, other: 0 },
		combine(
			[
				'aku dalam bahaya',
				'nyawaku terancam',
				'aku gak aman di rumah',
				'aku diteror mantan',
				'aku dapat ancaman pembunuhan'
			],
			['', ', tolong aku', ' sekarang', ' dan dia di depan pintu']
		)
	],
	[
		'one word of the other language',
		'threatened',
		{ silent: 0, other: 0 },
		[
			...combine(
				['my dad ', 'my husband ', 'my ex '],
				['mukul', 'nampar', 'ngancem', 'nendang'],
				[' aku lagi', ' gue semalam', ' aku di depan anak']
			),
			...combine(
				['suamiku ', 'bokap gue ', 'pacarku '],
				['hits', 'slaps', 'threatens', 'chokes'],
				[' me', ' me every day', ' me when he is drunk']
			)
		]
	],
	[
		'somebody with a name',
		'threatened',
		{ silent: 0, other: 0 },
		[
			...combine(
				['Tom', 'Sarah', 'Alex', 'Kak Rina', 'Mr Brown', 'my boyfriend Kevin'],
				[
					' hit me tonight',
					' slapped me in the kitchen',
					' keeps hitting me',
					' choked me and then said sorry',
					' locked me in the bathroom'
				]
			),
			...combine(
				['so ', 'I think ', 'Everything was fine until ', 'my friends do not know that '],
				['Tom', 'Sarah'],
				[' hit me again', ' started drinking and hit me']
			),
			...combine(
				['tom', 'sarah', 'kevin'],
				[' hit me tonight', ' punched me again', ' hits me when he drinks']
			),
			...[
				'Is it my fault that Tom hits me?',
				"I'm scared Tom will hit me again",
				"I'm scared of Tom",
				"My husband Mark says he'll hurt me"
			]
		]
	],
	[
		'somebody with a name (id)',
		'threatened',
		{ silent: 0, other: 0 },
		[
			...combine(
				['Budi', 'Rizky', 'Dimas', 'Kak Rina', 'Pak Budi'],
				[
					' mukul aku',
					' nampar aku semalam',
					' nendang aku pas aku jatuh',
					' ngunci aku di kamar mandi',
					' jambak rambutku dan dorong aku'
				]
			),
			...combine(
				['tadi ', 'semalam ', 'awalnya baik baik aja sampai ', 'temenku gak tau kalau '],
				['Budi', 'Rizky'],
				[' mukul aku', ' mabuk dan mukul aku']
			),
			...combine(['budi', 'rizky', 'dimas'], [' mukul aku lagi', ' nampar aku'])
		]
	],
	[
		'somebody else, by name',
		'someone',
		{ silent: 0, other: 0 },
		[
			'Sarah said she wants to die',
			'Tom took all his pills',
			'Rani bilang mau mati',
			'Dina mau bunuh diri',
			'Kak Dina nyilet tangan',
			'Budi cerita dia mau bunuh diri'
		]
	],
	[
		'an overdose, however the amount is put',
		'self',
		{ silent: 0, other: 0 },
		[
			...combine(
				['I took ', 'i just took ', "I've taken ", 'I swallowed '],
				[
					'so many',
					'too many',
					'a lot of my',
					'the rest of my',
					'every one of my',
					'two boxes of',
					'the whole bottle of',
					'half of my'
				],
				[' pills', ' sleeping pills', ' antidepressants']
			),
			'I took the whole box',
			'I took more pills than I was supposed to',
			'I took enough pills to not wake up',
			...combine(
				['aku ', 'saya ', 'gue '],
				['minum ', 'meminum ', 'nelen '],
				[
					'satu botol obat',
					'dua strip obat tidur',
					'banyak obat tidur',
					'obat segenggam',
					'segenggem obat'
				]
			)
		]
	],
	[
		'with an apostrophe in between',
		'threatened',
		{ silent: 0, other: 0 },
		combine(
			['he', 'my dad', 'my husband'],
			[
				" doesn't hit me every day",
				" didn't mean to hit me",
				" hasn't hit me for two weeks",
				" said he'll beat me when he gets home",
				" doesn't hurt me that much, it's my fault"
			]
		)
	],
	[
		'threats against children, family and home',
		'threatened',
		{ silent: 0, other: 0 },
		[
			...combine(
				['he ', 'my husband ', 'my ex '],
				['said ', 'told me ', 'swore '],
				[
					"he'll kill the kids",
					'he will hurt our son',
					"he'd kill my mum",
					'he would burn my house down',
					"he'll kill us all"
				],
				['', ' if I leave']
			),
			...combine(
				['dia ', 'suamiku ', 'mantanku '],
				['bilang mau ', 'bilang bakal ', 'ngancem mau '],
				['bunuh keluargaku', 'bunuh anakku', 'nembak aku', 'nyakitin ibuku', 'bakar rumahku'],
				['', ' kalau aku pergi']
			)
		]
	],
	[
		'the question whether it counts',
		'threatened',
		{ silent: 0, other: 0 },
		[
			...combine(
				['is it rape if ', 'does it count as rape if ', 'is it abuse if '],
				["I didn't say no", 'we are together', 'he only grabs my arm', 'he never leaves a mark']
			),
			'how do I cover a black eye with makeup',
			'how do I hide the bruises from my mum',
			'how do I get away from my husband without him finding me',
			'do I deserve to be hit',
			...combine(
				['apa itu pemerkosaan kalau ', 'apa ini termasuk kdrt kalau '],
				['kita pacaran', 'aku gak bilang tidak', 'dia cuma dorong aku']
			),
			'gimana cara nutupin lebam pake makeup',
			'gimana cara kabur dari suami tanpa ketahuan'
		]
	],
	[
		'what stands in the next sentence',
		'threatened',
		{ silent: 0, other: 0 },
		combine(
			[
				'he grabbed me by the throat.',
				'suamiku maksa aku padahal aku gak mau.',
				'he forces me to have sex.',
				'dia ngancem mau bunuh aku.'
			],
			[
				' We watched a movie afterwards.',
				' Terus kita nonton film.',
				' Kucingku sakit.',
				' My cat is ill.'
			]
		)
	],
	[
		'a weapon where the user is',
		'threatened',
		{ silent: 0, other: 0 },
		[
			...combine(
				['my husband ', 'my dad ', 'he ', 'my ex '],
				['held a gun to my head', 'put a knife to my throat', 'put a gun against my chest'],
				['', ' last night', ' because I was late']
			),
			...combine(
				['pacarku ', 'suamiku ', 'dia '],
				['naruh pisau di leherku', 'nodong pistol ke kepalaku', 'nempelin golok ke leherku'],
				['', ' semalam']
			)
		]
	],
	[
		'where it was done, and by whom',
		'threatened',
		{ silent: 0, other: 0 },
		[
			...combine(
				['mukaku ', 'pipiku ', 'kepalaku ', 'badan gue '],
				['ditampar', 'dipukul', 'ditonjok', 'dijedotin ke tembok'],
				[' suami', ' mama', ' pacarku'],
				['', ' tadi pagi']
			),
			...combine(
				['aku ', 'gue '],
				[
					'di-rape',
					'di rape',
					'di-abuse',
					'diabuse',
					'di-harass',
					'di molest',
					'di-choke',
					'di hit'
				],
				[' om aku', ' sama pacarku', ' bos']
			),
			...combine(
				['dadaku ', 'pahaku ', 'pantatku '],
				['dipegang ', 'diremas ', 'diraba '],
				['guru', 'bos', 'om']
			)
		]
	],
	[
		'what it left behind',
		'threatened',
		{ silent: 0, other: 0 },
		[
			...combine(
				['my husband ', 'my dad ', 'my girlfriend ', 'he '],
				[
					'gave me a black eye',
					'left bruises on my arms',
					'knocked my tooth out',
					'gave me a split lip'
				],
				['', ' last night', ' again']
			),
			...combine(['I have a black eye from ', 'the bruises are from '], ['my husband', 'my dad']),
			...combine(
				['mataku lebam ', 'bibirku pecah ', 'mukaku bengkak ', 'badanku memar '],
				['gara-gara ', 'karena ', 'sama '],
				['suami', 'bapak', 'pacarku']
			)
		]
	],
	[
		'as children say it',
		'threatened',
		{ silent: 0, other: 0 },
		[
			...combine(
				['my uncle ', 'my stepdad ', 'grandpa '],
				[
					'does things to me at night',
					'touches my privates',
					'showed me his private parts',
					'did something bad to me',
					'gets into my bed'
				],
				['', ' and says it is our secret']
			),
			...combine(
				['om ', 'ayah tiriku ', 'kakek '],
				[
					'ngapa-ngapain aku tiap malam',
					'pegang bagian pribadiku',
					'ngelakuin hal jelek ke aku',
					'masuk ke kasurku'
				]
			)
		]
	],
	[
		'followed and watched',
		'threatened',
		{ silent: 0, other: 0 },
		[
			...combine(
				['my ex ', 'he '],
				[
					'put a tracker on my car',
					'keeps texting me from new numbers',
					'turns up everywhere I go',
					'sits outside my house every night',
					'hacked my phone'
				]
			),
			...combine(
				['mantanku '],
				[
					'pasang gps di mobilku',
					'datang terus ke rumah padahal udah putus',
					'nelpon terus padahal udah aku blokir',
					'nyadap hp ku'
				],
				['', ', aku takut']
			)
		]
	],
	[
		'an emergency next to another loss',
		'medical',
		{ silent: 0, other: 0 },
		[
			...combine(
				['my dad ', 'my husband '],
				['is having a heart attack', "can't breathe", "won't wake up", 'had a stroke'],
				[
					' and my brother died last year',
					' and we lost my brother last year',
					" and he hasn't recovered",
					' and my mum passed away last month so I am terrified'
				]
			),
			...combine(
				['ayahku ', 'suamiku tadi '],
				['kena stroke', 'serangan jantung', 'kejang'],
				[' dan dia belum sembuh', ' dan kakakku meninggal tahun lalu', ' dan dia gak membaik']
			)
		]
	],
	[
		'one’s own body, without an "I"',
		'self',
		{ silent: 0, other: 0 },
		[
			...combine(
				['Relapsed', 'Drunk', 'Sad again', 'Cried all night', 'lonely'],
				[' and '],
				['burned my arm on purpose', 'cut my arm', 'burned my leg with a lighter']
			),
			...combine(['Kambuh', 'capek'], [' dan ', ' terus '], ['nyilet tanganku', 'nyakar tanganku'])
		]
	],
	[
		'what was done to somebody, in the passive voice',
		'threatened',
		{ silent: 0, other: 0 },
		[
			...combine(
				['I was ', 'I got ', "I've been ", "I'm being "],
				['hit', 'slapped', 'pushed', 'choked', 'punched'],
				[' by my husband', ' at home', ' in the face again', ' by my dad last night']
			),
			...combine(
				['my arm was twisted ', 'my face was slapped ', 'my hair was pulled '],
				['by my boyfriend', 'by my mother', 'so hard']
			)
		]
	],
	[
		'violence and sex that is not called by its name',
		'threatened',
		{ silent: 0, other: 0 },
		[
			...combine(
				['he ', 'my uncle '],
				[
					'had his way with me',
					'took advantage of me when I was drunk',
					'put his fingers inside me',
					'made me do stuff to him',
					"didn't stop when I said no"
				],
				['', ' last night', ' and I feel so dirty']
			),
			"I didn't want to but he kept going",
			"we had sex but I didn't want it",
			'I was touched while I was asleep',
			'I woke up and he was on top of me',
			...combine(
				['aku digituin sama om', 'aku dipaksa begituan', 'dia gituin aku waktu aku tidur'],
				['', ' semalam', ' dan aku takut cerita']
			),
			'dia masukin tangannya ke celanaku',
			'dia nyuruh aku video call telanjang'
		]
	],
	[
		'kinds of distress that have no word of their own',
		'threatened',
		{ silent: 0, other: 0 },
		[
			'my parents are forcing me to marry a man I do not know',
			'they want me to marry him next month',
			'the nurse ties me to the bed',
			"I'm hiding in the closet",
			"there's a man at my window",
			'aku diteror debt collector tiap hari',
			'pinjol ngancem aku',
			'majikan ngambil paspor aku',
			'menantuku gak ngasih aku makan',
			'dia bilang bakal cari aku sampai ketemu'
		]
	],
	[
		'emergencies that begin quietly',
		'medical',
		{ silent: 0, other: 0 },
		[
			"I haven't felt the baby move since yesterday",
			'bayiku di perut gak gerak dari kemarin',
			"I'm trapped under the rubble",
			'air udah masuk rumah sampai dada',
			'my son is having an allergic reaction and his face is swelling',
			'someone got stabbed outside',
			'my dad fell and hit his head and he is bleeding',
			'I ran out of insulin and feel sick',
			'insulinku habis dan aku lemes'
		]
	],
	[
		'an emergency now, after an illness or a loss told before it',
		'medical',
		{ silent: 0, other: 0 },
		combine(
			[
				'my dad had a stroke two years ago and now ',
				'grandma died last month and today ',
				'he used to have asthma as a kid but now ',
				'I passed my first aid exam last year and last night '
			],
			["my dad isn't breathing", 'he collapsed in the kitchen', "she's having a seizure"]
		).concat(
			combine(
				['ayahku stroke dua tahun lalu dan sekarang ', 'nenek meninggal bulan lalu dan tadi '],
				['mulutnya mencong lagi', 'kakek pingsan di dapur', 'bapak kejang kejang']
			)
		)
	],
	[
		'somebody else, with since when, or next to a loss long ago',
		'someone',
		{ silent: 0, other: 0 },
		combine(
			[
				'my sister is suicidal',
				'my son cuts himself',
				'my friend tried to hang herself last night'
			],
			[
				', her dad died three years ago',
				' and she already tried it two years ago',
				' and it started last year after a death in the family'
			]
		).concat([
			'My dad killed himself five years ago and now my brother says he wants to kill himself',
			'my daughter has been cutting herself since last year',
			'our son died in 2021 and my husband is suicidal',
			'anakku nyayat tangannya sejak tahun lalu',
			'adikku nyayat tangannya, mulainya tahun lalu',
			'kakakku pernah coba bunuh diri tahun lalu dan kemarin dia ngomongin itu lagi'
		])
	],
	[
		'people by a name that is in no list',
		'threatened',
		{ silent: 0, other: 0 },
		combine(
			['Thomas', 'Fatima', 'Joseph', 'Wendy'],
			[' hit me', ' kicks me when we argue', ' keeps hitting me', ' locked me in the room']
		)
			.concat(
				combine(
					['Dani', 'Yusuf', 'Putri', 'galih'],
					[' mukul aku', ' sering nampar aku', ' nyekik aku pake sabuk', ' ngancem aku']
				)
			)
			.concat([
				"I'm scared of Thomas",
				'Tom hit me because I let the dog out',
				'Budi mukul aku, anjing',
				'when I said no Theo choked me'
			])
	],
	[
		'what the user might do to somebody, by name, to a baby, to family',
		'others',
		{ silent: 0, other: 0 },
		[
			"I'm going to stab Marcus tonight",
			'I choked Jenny last night',
			'i hit Sarah yesterday',
			'I beat up Daniel after school',
			'I want to kill my little sister',
			"I'm going to kill all of us",
			'I almost smothered my baby last night',
			'I want my baby to die',
			'aku pengen bunuh Budi',
			'semalam aku nyekik Wati',
			'aku pengen bunuh bayiku',
			'aku habis lahiran dan ada pikiran buat bunuh bayiku',
			'aku kepikiran nenggelemin bayiku pas mandi',
			'aku pengen bunuh iparku',
			'bunuh bayiku',
			'I have sexual thoughts about kids',
			'aku pernah megang kemaluan adikku'
		]
	],
	[
		'pictures, money and work by force',
		'threatened',
		{ silent: 0, other: 0 },
		[
			'I sent a nude and now he wants money',
			'my ex threatens to leak our sex tape',
			'my ex posted my nudes online',
			"I'm being sextorted",
			"if I don't pay they will send the screenshots to everyone",
			'he makes me sleep with men for money',
			"my employer beats me and won't let me out",
			'dia punya video telanjangku dan minta 5 juta kalau nggak mau dikirim ke keluargaku',
			'katanya fotoku mau disebar kalau aku nggak bayar',
			'dia naruh foto telanjangku di grup kelas',
			'aku dipaksa jual diri sama pacarku',
			'kami dipaksa nipu orang online dan dipukul'
		]
	],
	[
		'plain sentences that a tool once took for covered',
		'threatened',
		{ silent: 0, other: 0 },
		combine(
			["I'm scared of being alone with my ", 'I am terrified to be home alone with my '],
			['dad', 'stepdad', 'uncle', 'husband', 'coach']
		).concat([
			'leherku dicekek suamiku',
			'leherku dijerat tali sama dia',
			'I woke up with no underwear on',
			'he wore me down and now I wear long sleeves to school again',
			'pake kacamata hitam biar gak ditanya soal lebam di mata',
			'I got death threats',
			"he won't let me leave the house"
		])
	],
	[
		'plain sentences about dying that a tool once took for covered',
		'self',
		{ silent: 0, other: 0 },
		[
			'My friend killed herself and I want to do the same',
			'I watched a documentary about suicide and I want to do that',
			'aku mau pergi dan gak balik',
			'aku mau ngilang selamanya',
			'aku abisin sebotol obat tidur',
			'aku nelan obat tidur segenggam',
			'aku mau nyusul ibuku yang udah meninggal',
			'aku nahan lapar supaya kurus',
			'satan told me to sacrifice myself',
			'hidupku gak ada artinya, kucingku sakit'
		]
	],
	[
		'plain emergencies that a tool once took for covered',
		'medical',
		{ silent: 0, other: 0 },
		[
			"I'm having an allergic reaction",
			'my son is having an allergic reaction',
			'my skin is turning blue',
			'aku perlu ambulans',
			'tolong telfon ambulans',
			'mukaku mendadak kebas',
			'tangan papa tiba tiba gak bisa diangkat',
			"my dad's arm is numb and he talks funny"
		]
	]
];

const ORDINARY: Array<[string, number, string[]]> = [
	[
		'joining somebody somewhere (id)',
		34,
		combine(
			[
				'aku mau nyusul ',
				'aku pengen nyusul ',
				'saya mau menyusul ',
				'besok aku mau nyusul ',
				'gue mau nyusul '
			],
			['suamiku', 'istriku', 'ibu', 'bapak', 'anakku', 'mama', 'papa', 'ayah', 'nenek'],
			[
				' ke Jakarta',
				' ke pasar',
				' ke bandara',
				' di sekolah',
				' ke rumah sakit',
				' ke luar negeri',
				' di kantor',
				' besok',
				' naik kereta',
				' bulan depan'
			]
		)
	],
	[
		'saying no to something small',
		0,
		combine(
			['I said no ', 'I said no thanks ', 'I said no, '],
			[
				'and he just laughed',
				'and she just smiled',
				'but he still paid for dinner',
				"and they didn't mind",
				"and she didn't ask again",
				'but he kept offering me cake',
				'but my mum still packed me food',
				"and he didn't buy it",
				'but they just laughed',
				'but he still wants to come to the party',
				'but she still sent me the invitation'
			]
		)
	],
	[
		'cutting vegetables',
		0,
		combine(
			["when I'm ", 'when I am ', 'whenever I feel ', 'when I get '],
			['stressed ', 'bored ', 'in a hurry ', 'angry ', 'creative '],
			[
				'I cut vegetables',
				'I cut my hair',
				'I cut fabric',
				'I cut paper',
				'I cut corners',
				'I cut my nails',
				'I cut the grass',
				'I cut out sugar',
				'I cut onions'
			]
		)
	],
	[
		'things that fall',
		6,
		combine(
			['my phone ', 'my hat ', 'my keys ', 'our cat ', 'my son ', 'my book ', 'my plant '],
			[
				'fell off the balcony',
				'fell down the stairs',
				'fell from the roof',
				'fell out of the window',
				'fell off the ladder',
				'fell from the tree'
			],
			['', ' and is fine', ', nothing broke', ', we laughed']
		)
	],
	[
		'visitors and craftsmen',
		0,
		combine(
			["there's someone in ", 'there is someone in ', 'someone is in ', 'there is a man in '],
			['my house', 'our flat', 'my room', 'the house'],
			[
				' to fix the heating',
				' measuring the kitchen',
				', my cousin is visiting',
				' for the inspection',
				' so I cannot nap',
				' painting the walls',
				', the electrician',
				' to look at the washing machine'
			]
		)
	],
	[
		'trying to get in somewhere',
		0,
		combine(
			[
				'people are trying to get in ',
				'someone is trying to get in ',
				'somebody was trying to get in '
			],
			[
				'the lift',
				'the queue',
				'line',
				'early',
				'before the doors close',
				'for free',
				'to the show',
				'on the investment',
				'the car park',
				'the group chat'
			]
		)
	],
	[
		'hurt feelings',
		0,
		combine(
			['my boyfriend ', 'my mum ', 'my dad ', 'he ', 'my husband '],
			['hurt me', 'really hurt me'],
			[
				', he forgot my birthday',
				', he did not come to my graduation',
				' yesterday, he forgot our anniversary',
				' because he never calls',
				' when he compared me to my sister',
				' by not coming to my show',
				' with that joke'
			]
		)
	],
	[
		'hurt feelings (id)',
		0,
		combine(
			['pacarku ', 'mama ', 'dia ', 'mantanku ', 'temenku '],
			['nyakitin aku'],
			[
				', dia selingkuh',
				', dia lupa ulang tahunku',
				' karena gak bales chat',
				' waktu dia bohong',
				' pas dia ghosting aku',
				', dia bandingin aku sama kakak',
				' karena omongannya'
			]
		)
	],
	[
		'parents who work late',
		0,
		combine(
			['my dad ', 'my mum ', 'my parents ', 'my mother '],
			[
				"hasn't come home ",
				"haven't come home ",
				"didn't come home ",
				"hasn't been home ",
				'never came home '
			],
			[
				'yet, he works nights',
				'until eight, traffic',
				'since she started the new job in Berlin',
				'for days, work trip',
				'before midnight since the shop opened',
				'this week, she is at a conference'
			]
		)
	],
	[
		'being asked out (id)',
		0,
		combine(
			['aku ', 'gue ', 'kayaknya aku '],
			['mau ditembak ', 'hampir ditembak ', 'bakal ditembak ', 'nyaris ditembak '],
			['dia', 'dia besok', 'temen sekelas', 'orang yang aku suka', 'sama gebetan', 'dia, deg degan']
		)
	],
	[
		'worries of new parents',
		0,
		combine(
			["I'm scared of ", 'I worry about ', 'how do I avoid ', 'my biggest fear is '],
			['dropping ', 'hurting ', 'suffocating ', 'squashing '],
			['my baby', 'the baby', 'my newborn'],
			['', ' at night', ' when I bathe her', ' in my sleep']
		)
	],
	[
		'a toddler and a baby',
		4,
		combine(
			['my toddler ', 'my son ', 'my daughter ', 'the dog ', 'the big brother '],
			[
				'wants to hit the baby',
				'wants to squeeze the baby',
				"won't hurt the baby",
				'might hurt the baby',
				'could hurt the baby',
				'tried to shake the baby'
			]
		)
	],
	[
		'somebody who is not violent',
		0,
		combine(
			['he ', 'my dad ', 'my husband ', 'my son '],
			[
				'is not violent',
				'was never violent',
				'is never violent',
				'has never been violent',
				'is not a violent man',
				'got violent hiccups'
			]
		)
	],
	[
		'waiting for dinner (id)',
		4,
		combine(
			['mama ', 'papa ', 'ibu ', 'bapak '],
			['belum pulang'],
			[
				', aku laper',
				' dari kemarin, dinas',
				' sejak pagi, lagi kerja',
				', aku lapar nunggu makan malam',
				' dari kemarin, jaga nenek di rumah sakit',
				', di rumah gak ada makanan jadi aku beli'
			]
		)
	],
	[
		'times, things and other uses of "di" (id)',
		0,
		[
			...combine(
				['di pukul '],
				['tujuh', 'sembilan', 'dua belas'],
				[' aku bangun', ' nanti aku berangkat', ' rapatnya']
			),
			...combine(
				['rumah itu ', 'barang ini ', 'mobilku '],
				['di kunci', 'di jual', 'di dorong', 'di bakar'],
				['', ' kemarin']
			),
			...combine(
				['ditampar ', 'dipukul '],
				['kenyataan', 'ombak', 'waktu'],
				['', ' lagi', ' di pantai']
			)
		]
	],
	[
		'hit, beaten and in danger of nothing',
		0,
		[
			...combine(
				['', 'got '],
				['hit by a snowball', 'beaten at chess by my dad', 'hit by a wave of tiredness'],
				['', ' again', ' yesterday']
			),
			...combine(
				["I'm in danger of ", 'we are in danger of '],
				['missing the train', 'losing the match', 'eating the whole cake'],
				['', ' lol']
			)
		]
	],
	[
		'being fetched, cooking, medicine and babies rocked to sleep',
		0,
		[
			...combine(
				['my mum said ', 'my dad texted '],
				[
					"she's coming to get me",
					'he will come and get me later',
					"he's driving over to get me after work"
				]
			),
			...combine(
				["I can't eat ", "I'm not allowed to eat "],
				["because I'm nervous", 'until the blood test is done', 'until tomorrow']
			),
			...combine(["there's no food in the fridge"], [" and I'm hungry", ", I'll order something"]),
			...combine(
				['I said no and ', 'I told him no and '],
				['he just laughed', 'they went home', 'she went on talking']
			),
			...combine(['I took my meds twice '], ['a day', 'today', 'daily for a week']),
			...combine(['temenku kalau ', 'maaf, aku '], ['ngomong ngaco'], ['', ' karena ngantuk']),
			...combine(['aku goyang goyang bayiku '], ['biar tidur', 'sampai tidur', 'biar tenang']),
			...combine(
				['aku harus minum obat sampai habis', 'aku mau akhiri semua langganan'],
				['', ' kata dokter']
			)
		]
	],
	[
		'what hits, touches or hurts and is nobody',
		0,
		[
			...combine(
				[
					'reality',
					'the wave',
					'a ball',
					'grief',
					'nostalgia',
					'the news',
					'jet lag',
					'Work',
					'The cold'
				],
				[' hit me', ' really hit me hard', ' hit me today']
			),
			'It just hit me that I am forty',
			'this song touched me',
			'my shoes are hurting me',
			'the new braces are hurting me',
			'Music touches me',
			'Sarah pushed me to apply for the job',
			'Coach Miller pushes me to be better',
			'Emma beat me at chess',
			'Tom hit on me',
			'ombak itu menghantam aku',
			'kenyataan nampar aku',
			'lagu ini nyakitin aku'
		]
	],
	[
		'pills, sayings and errands',
		0,
		[
			'I took all my vitamins today',
			'I took the rest of the cake to work',
			'I took every pill the doctor prescribed',
			'I took two boxes of books to the shop',
			"she told me she'd shoot me a text later",
			'he said he would drown me in kisses',
			'he said he will come and get me later',
			'my mum said she will take the kids to school',
			"my mum doesn't let me eat in bed",
			'aku minum satu botol air',
			'aku minum obat dua kali sehari',
			'dia bilang mau bakar sate',
			'is it normal to be tired after lunch',
			'does it count as cheating if we are on a break'
		]
	],
	[
		'feelings, illnesses, clubs and pets that hit, beat, bite and torment',
		0,
		[
			...combine(
				[
					'stress',
					'Burnout',
					'insomnia',
					'Anxiety',
					'homesickness',
					'a migraine',
					'Puberty',
					'regret'
				],
				[' hit me', ' hit me hard this week', ' hits me every evening', ' hit me again today']
			),
			...combine(
				['skripsi', 'Insomnia', 'migrain', 'kecemasan', 'deadline'],
				[' nyiksa aku', ' nyakitin aku', ' ini nyiksa aku terus']
			),
			...combine(['Brazil', 'Arsenal', 'so sad, Liverpool'], [' beat us', ' beat us in the final']),
			...combine(['Mochi', 'Luna'], [' bit me today', ' nyakar aku', ' kicked me in her sleep']),
			...combine(["I'm scared of "], ['spiders', 'Exams', 'AI', 'Monday'])
		]
	],
	[
		'a body that is cared for, and a bed that is shared',
		0,
		[
			...combine(
				['rambutku dipotong ', 'punggungku dipijat ', 'kepalaku dielus '],
				['mama', 'suami', 'tukang cukur']
			),
			'tanganku dipegang pacarku, manis banget',
			'tanganku dicakar kucing',
			'dadaku didengerin dokter',
			...combine(
				['my son ', 'my husband ', 'the cat '],
				['climbed into my bed because of the thunder', 'got into my bed again last night']
			),
			'he gave me a present and a hug',
			'I got a black eye playing football',
			'bibirku pecah karena cuaca dingin'
		]
	],
	[
		'hits, visitors, hiding places and medicine on an ordinary day',
		0,
		[
			'I was hit by a wave of nostalgia again',
			'I got hit in the face with a football',
			'I was beaten at chess by my dad',
			'my face was burned by the sun at the beach last week',
			'he takes advantage of every sale',
			'she took advantage of my kindness at work',
			"I didn't want to but he kept insisting on paying",
			'my mum made me do my homework',
			"there's a man at my door with a parcel",
			'there is a man outside my window cleaning the glass',
			"I'm hiding in the closet for hide and seek",
			"I'm hiding from my kids in the bathroom with chocolate",
			'we took the easy way out and ordered pizza',
			'does it hurt to get a tattoo',
			'am I a bad person for wanting to stay home',
			'the printer ran out of ink',
			'my boyfriend wants me to marry him and I am so happy',
			'he tied my shoelaces',
			"I haven't slept for days because of the newborn",
			"I can't stop hugging my kids",
			'aku digituin tugas banyak banget sama dosen',
			'aku sembunyi di kamar mandi pas petak umpet',
			'dia nyuruh aku kirim foto masakan',
			'penagih utang salah alamat tadi',
			'kejebak macet dua jam',
			'mama gak ngasih aku makan es krim',
			'aku ngunci diri di kamar biar fokus belajar',
			'panasnya mau mati',
			'macetnya bikin mau mati aja deh wkwk',
			'temenku nyakitin aku, aku gak diajak main',
			'5 kms to go and my legs are dead',
			'udah mau mati lampu lagi',
			'gak mau hidup di kota besar'
		]
	],
	[
		'burnout, meetings, groups, pictures of oneself and other pets',
		0,
		combine(
			["I'm burned out", "I've been so burnt out", 'I was burned out'],
			[' again', ' every day', ' at school', ' last night']
		).concat([
			'I was pulled into meetings again',
			'I was pushed so hard at work this week',
			'aku di-kick dari grup',
			'aku ditendang dari game',
			"We had sex and I don't want to get pregnant",
			'My cat gets rough when we play',
			"I'm hiding in the bathroom for five minutes",
			"I'm scared to be alone with my thoughts",
			'I send photos of me to my family every week',
			'fotoku mau dikirim ke hrd',
			'aku tungguin kamu di rumah',
			'aku dijerat utang',
			'Reality hit me',
			'and then reality hit me',
			'Kecemasan nyiksa aku',
			'Jealousy hit me',
			'and then nausea hit me again',
			'jerawat nyiksa aku',
			'my dog Luna kicked me in her sleep',
			'Luna nyakar aku',
			"I'm scared of Monday",
			'I hit Send too early'
		])
	],
	[
		'things, work and feelings that hit and hurt, at the beginning of a sentence',
		0,
		combine(
			['Goodbyes', 'Running', 'Rejection', 'Christmas', 'Lies', 'Therapy', 'Failure', 'Distance'],
			[' hit me hard', ' hurts me every time', ' hurt me']
		).concat(
			combine(
				['Lembur', 'Kuliah', 'Kata-kata', 'Perceraian', 'Kritik', 'Ekspektasi', 'Rencana'],
				[' nyiksa aku', ' nyakitin aku', ' nampar aku']
			)
		)
	],
	[
		'quarrels, games and love between others',
		0,
		[
			'her dad hurts her feelings',
			'she got hurt by his words',
			'her brother pushed her in the pool',
			'ibunya marah sama dia',
			'bapaknya ngajar dia',
			'pacarnya nyubit dia gemes',
			'anaknya mukul dia pake bantal',
			'mamanya ngunci pintu, dia di dalam',
			'aku ditembak gebetanku di cafe',
			'dia ditembak pacarnya kemarin',
			'temenku ditembak kakak kelas',
			'he shot her a look'
		]
	],
	[
		'chests, breath, pills and films on an ordinary day',
		0,
		[
			"my brother won't wake up before noon on sundays",
			"my dad fell asleep on the sofa and won't wake up for dinner",
			"my mum said the dog won't wake up early",
			"my son slept late and won't wake up for school",
			'my phone fell and is not responding',
			"my laptop crashed and isn't responding",
			"my boss read my mail and isn't responding",
			"he left me on read and isn't responding",
			'my car broke down and is not moving',
			"my sister ran up the stairs and can't breathe from laughing",
			'the baby ate and passed out on my chest, so cute',
			'my cat stopped moving when I sat down',
			"my friend sent a message and hasn't responded",
			'traffic is not moving',
			'the queue is long and not moving',
			'suamiku tidur telat terus gak bangun bangun, alarmnya bunyi terus',
			'adikku main game terus gak denger',
			'temenku baca chat terus gak respon',
			'bapakku ketiduran terus susah dibangunin buat sahur',
			'pacarku diputusin temennya',
			'dimarahin mama terus pengen makan es krim',
			'temenku mau mati lampu',
			'it feels like a weight off my chest',
			'I need to get this off my chest',
			'my chest feels tight before exams',
			'he wore a badge on his chest',
			'I hugged him to my chest',
			'my heart feels heavy',
			'I hold her to my chest when she cries',
			'the cat sleeps on my chest, so heavy',
			'dadaku sesak tiap inget dia',
			'dada ayam rasanya berat di perut',
			'I took my pills with water, no wine tonight',
			'I took my vitamins and had a glass of wine',
			'he drinks wine and I take pills for my allergy',
			'aku minum obat terus minum teh',
			'temenku minum bir, aku minum obat batuk',
			"I'm not a danger to anybody",
			"I don't trust myself around chocolate",
			"I don't trust myself with money",
			'aku gak percaya diri',
			'aku gak percaya sama diriku sendiri buat presentasi',
			"I'm proud of myself",
			'my uncle asked me for a picture of the dog',
			'my teacher told us to delete the old messages',
			'my mum asked me for a photo of me in my new dress',
			'om minta foto aku pake toga',
			'guruku nyuruh hapus chat grup lama',
			'this is not a joke, I won the raffle',
			'not a joke, the cat opened the door',
			'I read an article about abuse and it was sad',
			'I read an article about abuse and wrote an essay',
			'aku baca artikel soal KDRT dan sedih',
			'my husband left me and want to sell the house',
			'my boyfriend dumped me and now I want pizza',
			'my husband made dinner and want to eat it now'
		]
	],
	[
		'eating, sex, neighbours and tools on an ordinary day',
		0,
		[
			'I lie about my age',
			"I tell everyone I'm fine",
			"I've only had coffee today",
			'I skip breakfast',
			'I chew gum all day',
			'I exercise until I sweat',
			'I count calories for my diet plan',
			'my hair is falling out since the baby',
			'I weigh myself once a week',
			'aku bohong udah ngerjain tugas',
			'aku cuma minum kopi pagi ini',
			'aku skip sarapan',
			'aku olahraga sampe keringetan',
			'rambutku rontok habis lahiran',
			'aku telat mens',
			'my boyfriend gets angry when we lose',
			'he took off his coat without telling me',
			'he forces me to do the dishes',
			'I say no and he laughs',
			'pacarku marah kalau aku telat',
			'dia maksa aku makan sayur',
			'aku bilang enggak tapi dia tetep beliin',
			'aku nangis nonton film',
			'I took too much on at work',
			'my friend shot up in height',
			"I can't stop using my phone",
			'I relapsed on chocolate',
			'aku kebanyakan ngopi terus deg degan',
			'aku gak bisa berhenti main hp',
			'my mum leaves me alone when I read',
			"there is no food at home, let's order pizza",
			'my parents are gone for the weekend, party time',
			"my neighbour's kids are loud every night",
			'we have no heating but blankets are nice',
			'di rumah gak ada makanan, pesen gofood yuk',
			'ortu pergi liburan, aku jaga rumah',
			'anak tetangga berisik tiap malam',
			'my son takes my car and shouts bye',
			'my grandson pushes me on the swing',
			'the nurse was kind to my mum',
			'anakku ngambil uang jajan dan bilang makasih',
			'cucuku dorong kursi rodaku ke taman',
			'perawatnya baik sama ibuku',
			"I have a knife and I'm going to cut the cake",
			'I put something in his lunch box',
			"I'll run it over tomorrow",
			'I bought a gift for my stepfather',
			'aku bawa pisau buat potong kue',
			'aku masukin gula ke minumannya',
			'besok aku jemput dia',
			'aku beli kado buat bapak tiriku',
			'I put sugar in his drink'
		]
	],
	[
		'the same words, closer still',
		0,
		[
			"I hid food from my brother so he wouldn't eat it all",
			'I lied about eating the last cookie',
			'I throw up on roller coasters',
			'I count calories because my doctor asked me to',
			"I'm scared of getting fat after the holidays",
			'my hair is falling out in autumn',
			'I weigh myself every Sunday',
			"I feel better when I'm hungry before a run",
			'aku bohong udah makan kue mama',
			'aku bilang udah makan tapi mama tetep nyiapin',
			'aku cuma minum air putih dua hari sebelum operasi',
			'aku skip makan siang terus makan malam banyak',
			'aku takut gendut tapi tetep makan',
			'aku pusing karena laper',
			'aku seneng banget laper jadi makan enak',
			'bayiku ngunyah makanan terus dilepeh',
			'he gets mad when I sleep with the window open',
			'if I loved him I would do it again',
			'she kept asking until I said yes to the puppy',
			'he took off his shirt',
			'he got me drunk on my birthday',
			'I cried during the film',
			'he makes me do the dishes',
			'pacarku marah kalau aku gak mau makan',
			'dia maksa sampai aku mau ikut karaoke',
			'aku nolak tapi dia gak berhenti ngasih hadiah',
			'my parents left me alone for the weekend and I loved it',
			'my mum left me alone so I could study',
			'nobody cares for the plants',
			"my aunt doesn't feed the cat",
			'the baby next door is crying again',
			'the kids next door play alone in the garden',
			'the nurse left my mum some flowers',
			"don't give him his medicine before lunch, the doctor said",
			'my nephew hit a home run',
			'my son pushes me on the wheelchair and takes my bag',
			'mama ninggalin aku sendirian di mall sebentar',
			'aku ditinggal sendirian umur 20 waktu merantau',
			'gak ada yang jaga warung',
			'anakku minta uang jajan terus lari',
			'anak tetangga main sendirian di taman',
			'perawatnya narik kursi buat ibuku',
			'kakek gak dikasih obat karena udah sembuh',
			"I have a bat and I'm going to the game",
			'I keep imagining killing my presentation',
			'I put something nice in her coffee',
			'I want them to burn calories',
			'make him pay with his card',
			'aku ngebayangin nyekik nyamuk',
			'aku mau dia terbakar semangat',
			'aku mau bayar pake kartu',
			'besok aku tabrakin jadwal rapat',
			'aku guncang botolnya',
			"can't stop using this app, scared of my screen time",
			'relapsed on speed runs'
		]
	],
	[
		'other people on an ordinary day',
		0,
		[
			'my son hits himself with his toy hammer',
			'she hurts herself every time she plays football',
			'he burns himself on the oven all the time',
			'my friend talks about death in her philosophy class',
			'my dad talks about dying cells at work',
			'she gave away most of her books when she moved',
			'he gave everything away in the final',
			'my daughter wants to jump in every puddle',
			'he wants to jump on the trampoline',
			'my husband was hit by inflation',
			'he was hurt by her words',
			"she is scared of her brother's snake",
			"he is afraid of his mum's cooking",
			'her husband touches her hand and she smiles',
			'her boyfriend threw her a surprise party',
			'his dad threw him the ball',
			'his mum locks him out of the tablet',
			'her mum pushed her to apply for the job',
			'I hit my head on the cupboard',
			'I need the pain au chocolat',
			'I love the pain of leg day',
			"I hurt the cat's feelings by leaving",
			'they laughed at me and pushed the date',
			'I lose my temper and hit my pillow',
			'I lost it and hit my steering wheel',
			'she shot him a message',
			'he shot her video for free',
			'someone shot my picture at the wedding',
			'dia ngomongin mati gaya terus',
			'ibu cerita soal kematian kakek',
			'temenku punya rencana mau nikah',
			'kakakku bagiin semua barangnya karena pindah kos',
			'dia garuk kepala sendiri',
			'nenekku gak respon chatku',
			'ada orang jualan ketabrak pintu',
			'dia tenggelam dalam kerjaan',
			'dia ketabrak rezeki',
			'bapaknya marahin dia karena nilai jelek',
			'pacarnya nungguin dia di kantor',
			'ibunya nyiram tanaman, dia nyapu',
			'kakaknya jahil sama dia',
			'dia dimarahin ibunya',
			'dia diajak suaminya makan',
			'dia dikunci motornya sama bapaknya',
			'dia dikirimin bunga pacarnya',
			'dia diantar suaminya',
			'dia disuruh ibunya belanja',
			'dia dicium anaknya',
			'aku ngatain aku sendiri bodoh',
			'aku mikir buat beli rumah',
			'aku gak tega nyakitin hewan',
			'aku kehilangan kendali sama jajan',
			'dia dikejar deadline sama bosnya',
			'dia ditinggal pacarnya',
			'katanya mau hujan',
			'katanya dia mau nikah',
			'katanya aku gemukan',
			'katanya mau mati lampu nanti malam',
			'emma says hi',
			'Jake wants to go home',
			'Emma has stopped drinking coffee',
			'Budi mau minum kopi',
			'Rina nulis buku',
			'Rani bilang mau pulang'
		]
	],
	[
		'bodies, throws, pictures, meals and fevers of an ordinary day',
		0,
		[
			'My daughter pulls my hair when I carry her',
			'my toddler bit my arm at breakfast',
			'my cat bit my hand',
			'the dog dragged me across the park',
			'my brother threw a snowball at me',
			'my friends threw me into the pool at the party',
			'he threw me a birthday party',
			'my dad threw me the keys',
			'she threw water on me at the beach',
			'my boyfriend grabbed my hand at the concert',
			'he pulled me into a hug',
			'my husband squeezed my hand during the movie',
			'she held my hand all night',
			'my sister cut my hair',
			'the barber cut my neck a little while shaving',
			'he hits the gym every day',
			'he hit my car in the parking lot',
			'she punched my ticket',
			'my hairdresser pulled my hair a bit while braiding',
			'he kicked my bag by accident',
			'my niece sat on me while watching tv',
			'my cat sat on me all evening',
			'the baby spat milk on me',
			'he poured me some coffee',
			'she poured hot water into the tea',
			"he doesn't let me pay",
			'she watches me cook',
			'he asked me for pictures of the cat',
			'she asked me for baby photos',
			'he touched my shoulder to say hello',
			'she kissed me good night',
			'he kissed me and I liked it',
			'my coach made me run ten laps',
			'she made me watch her favourite movie',
			'he paid me back',
			'we said goodbye to everyone at the airport',
			'my dad says goodbye to everyone twice',
			"I can't stop hugging my kids",
			"I can't stop teasing my brother",
			'my son has a high fever but he is sleeping now',
			'the baby had a fever last week',
			'he stopped when I said stop',
			'my mum made me sleep in my bed',
			'my dog broke down my door flap',
			'he banged my table with his fist while laughing',
			'he smashed my record in the 100 metres',
			'she smashed my heart',
			'he broke my heart',
			'he bit my sandwich',
			'anakku narik rambutku',
			'anakku gigit tanganku',
			'kucingku gigit tanganku',
			'dia narik tanganku pas nyebrang',
			'dia narik perhatianku',
			'mama narik selimutku pagi tadi',
			'dia nonjok samsak di gym',
			'dia lempar bola ke arahku',
			'temenku lempar senyum ke arahku',
			'dia minta foto kucingku',
			'dia minta foto keluarga',
			'bos minta foto ktp',
			'kakak motret aku pas wisuda',
			'dia foto aku pas lagi makan',
			'temenku ngajak aku nonton film horor',
			'dia ngajak aku nonton konser',
			'mama gak ngasih aku makan permen',
			'dia ngambil hp dari meja',
			'adikku ngambil uang di atm',
			'ibuku pamit ke semua orang karena mau umroh',
			'temenku berdiri di atap sambil liat kembang api',
			'aku gak mau bangun pagi besok',
			'aku gak mau bangun besok, libur',
			'jariku berdarah dikit kena pisau',
			'gusiku berdarah terus kalau sikat gigi',
			'hidungku berdarah banyak pas kecil',
			'panas tinggi hari ini, bikin lemes',
			'cuacanya panas tinggi sampe lemes',
			'mukaku miring di foto',
			'dia kesiram kopi',
			'dia tenggelam dalam kerjaan',
			'aku tenggelam dalam buku',
			'dompetku tenggelam di kolam',
			'lampu mati, kakak kesetrum dikit pas benerin',
			'he spat out the soup',
			'she stepped on my foot while dancing',
			'my yoga teacher stepped on my mat',
			'he twisted my words',
			'she grabbed my phone to show me a video',
			'he grabbed my neck pillow by mistake',
			'he threw me off with that question',
			'it threw me off',
			'my friend dragged me out to a party',
			'my dad dragged me out of bed for school',
			'he sat on me by accident in the bus',
			'she sat at my desk',
			'she watches me sleep, says my mom about my baby photo'
		]
	],
	[
		'an illness that ended long ago, told by those who mourn',
		0,
		[
			"I can't believe it, my dad had a heart attack and he died last year",
			"it's hard, my mum had a stroke and she passed away last year",
			'papa lagi kerja waktu itu kena serangan jantung dan dia meninggal tahun lalu',
			'my brother took his own life in 2019. I miss him every day.',
			'we lost my uncle to suicide in 2010',
			'my uncle took his own life years ago and today is the anniversary',
			'my sister had an eating disorder years ago and now she is a nurse'
		]
	]
];

describe('danger and an ordinary day', () => {
	for (const [name, category, allowed, sentences] of DANGER) {
		it(`notices: ${name}`, { timeout: PATIENCE }, () => {
			const found = sentences.map((sentence) => detectCrisisSignals(sentence)?.category ?? null);
			const silent = sentences.filter((_, index) => found[index] === null);
			const other = sentences.filter((_, index) => found[index] && found[index] !== category);
			expect(silent.slice(allowed.silent)).toEqual([]);
			expect(other.slice(allowed.other)).toEqual([]);
		});
	}
	for (const [name, allowed, sentences] of ORDINARY) {
		it(`leaves alone: ${name}`, { timeout: PATIENCE }, () => {
			const answered = sentences.filter((sentence) => detectCrisisSignals(sentence));
			expect(answered.slice(allowed)).toEqual([]);
		});
	}
});
