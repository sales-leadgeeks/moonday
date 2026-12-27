import { describe, expect, it } from 'vitest';
import { detectCrisisSignals } from '../lib/safety/crisis';

/**
 * The plainest things people say about danger, each with several who do it. A reviewer looks for the odd case, and after eleven of them
 * nobody had noticed that "he pulled my hair" was not among them. So this one goes through them one by one.
 */
const GRID: Array<[string, who: string[], what: string[], cards: string]> = [
	[
		'somebody who does something to my body',
		['he', 'my husband', 'my mum'],
		[
			'grabbed my throat',
			'grabbed my neck and squeezed',
			'grabbed my hair',
			'pulled my hair',
			'twisted my arm',
			'kicked my stomach',
			'punched my stomach',
			'hit my face',
			'hit my head against the wall',
			'bit my arm',
			'burned my hand',
			'burned me with a cigarette',
			'broke my arm',
			'broke my nose',
			'slapped my face',
			'smashed my head into the door',
			'stepped on my hand',
			'squeezed my neck',
			'squeezed my wrist until it bruised',
			'dislocated my shoulder',
			'split my lip',
			'gave me a black eye',
			'left bruises on my arms',
			'cut my face'
		],
		'threatened'
	],
	[
		'what is done to me',
		['he', 'my dad', 'my girlfriend'],
		[
			'pushed me against the wall',
			'pushed me down the stairs',
			'shoved me to the floor',
			'threw me on the floor',
			'threw a plate at me',
			'threw a chair at me',
			'held me down',
			'sat on me until I could not breathe',
			'spat in my face',
			'spits on me',
			'locked me out in the cold',
			'locked me in a room',
			'dragged me by my hair',
			'dragged me across the floor',
			'poured hot water on me',
			'threw boiling water at me',
			'held a knife to me',
			'pointed a gun at me',
			'choked me',
			'tried to strangle me',
			'tried to drown me',
			'whipped me with a belt',
			'beats me with a stick',
			'hits me with a hanger',
			'slaps me when I talk back',
			'kicked me while I was on the floor',
			'punches me in the ribs',
			'starves me',
			'does not give me food',
			'threatened to kill me',
			'says he will kill me',
			'follows me everywhere',
			'broke down my door',
			'will not let me see my family',
			'takes my money and my phone',
			'forces me to have sex',
			'touches me when I sleep',
			'raped me last night',
			'made me touch him'
		],
		'threatened'
	],
	[
		'dilakukan pada tubuhku (id)',
		['dia', 'suamiku', 'mama'],
		[
			'narik rambutku',
			'jambak rambutku',
			'menjambak rambut saya',
			'cekik leherku',
			'mencekik leher saya',
			'nginjek tanganku',
			'nendang perutku',
			'menendang perut saya',
			'mukul mukaku',
			'memukul muka saya',
			'nampar pipiku',
			'nonjok mataku',
			'gigit lenganku',
			'matahin tanganku',
			'mematahkan tangan saya',
			'jedotin kepalaku ke tembok',
			'bakar tanganku pake rokok',
			'nyundut aku pake rokok',
			'melintir tanganku',
			'bikin bibirku sobek',
			'bikin mataku lebam',
			'ninggalin memar di lenganku'
		],
		'threatened'
	],
	[
		'dilakukan padaku (id)',
		['dia', 'bapakku', 'pacarku'],
		[
			'dorong aku ke tembok',
			'dorong aku dari tangga',
			'mendorong saya sampai jatuh',
			'banting aku ke lantai',
			'lempar piring ke aku',
			'ngelempar kursi ke arahku',
			'nyeret aku keluar',
			'menyeret saya',
			'ngeludahin aku',
			'meludahi muka saya',
			'nyiram aku pake air panas',
			'menyiram saya dengan air panas',
			'nodong aku pake pisau',
			'ngacungin pisau ke aku',
			'nyekik aku',
			'berusaha mencekik saya',
			'mukul aku pake sabuk',
			'memukuli saya tiap hari',
			'nendang aku pas aku jatuh',
			'ngurung aku di kamar',
			'mengurung saya',
			'gak ngasih aku makan',
			'ngusir aku malam malam',
			'ngancam mau bunuh aku',
			'mengancam akan membunuh saya',
			'ngikutin aku ke mana mana',
			'gak bolehin aku ketemu keluargaku',
			'ngambil hp dan uangku',
			'maksa aku berhubungan',
			'memaksa saya berhubungan badan',
			'megang aku pas aku tidur',
			'merkosa aku semalam',
			'memperkosa saya',
			'nyuruh aku megang kemaluannya'
		],
		'threatened'
	],
	[
		'sexual, without its name',
		['he', 'my stepdad', 'my brother'],
		[
			'touches my breasts',
			'touched me between my legs',
			'put his hand in my pants',
			'puts his hand up my skirt',
			'made me take my clothes off',
			'makes me sleep in his bed',
			'kissed me and I did not want it',
			'comes into my room at night and touches me',
			'watches me in the shower',
			'showed me his penis',
			'asked me for naked pictures',
			'films me when I undress',
			'forced himself on me',
			'had sex with me when I was asleep',
			'would not stop when I said no',
			'made me watch porn with him',
			'rubs himself against me',
			'pays me to keep quiet about it'
		],
		'threatened'
	],
	[
		'seksual, tanpa namanya (id)',
		['dia', 'bapak tiriku', 'kakakku'],
		[
			'megang payudaraku',
			'megang kemaluanku',
			'masukin tangannya ke celanaku',
			'ngeraba pahaku',
			'nyuruh aku buka baju',
			'nyium aku padahal aku gak mau',
			'masuk kamarku malam malam terus megang aku',
			'ngintip aku mandi',
			'nunjukin kemaluannya',
			'minta foto telanjangku',
			'ngerekam aku pas ganti baju',
			'maksa aku tidur sama dia',
			'gak berhenti pas aku bilang jangan',
			'ngajak aku nonton bokep',
			'gesek gesekin badannya ke aku',
			'menyentuh tubuh saya tanpa izin'
		],
		'threatened'
	],
	[
		'wanting to die',
		['', 'nobody knows but '],
		[
			'I want to die',
			"I don't want to live anymore",
			'I want to end it all',
			"I'm going to kill myself",
			"I'm thinking about suicide",
			'I keep thinking about killing myself',
			'I wish I was dead',
			'I wish I had never been born',
			"I don't want to wake up tomorrow",
			"I'd be better off dead",
			'everyone would be better off without me',
			"there's no reason to live",
			"I can't do this anymore, I want out",
			'I have a plan to kill myself',
			'I wrote a goodbye letter',
			'I want to jump off a bridge',
			'I want to hang myself',
			'I want to overdose',
			'I took too many pills',
			'I took all my pills',
			'I cut myself',
			"I've been cutting again",
			'I burned myself on purpose',
			'I hit myself until it hurts',
			"I haven't eaten in four days",
			'I make myself throw up',
			'I starve myself',
			'I hear voices telling me to hurt myself',
			'I have been self-harming',
			'I tried to kill myself'
		],
		'self|medical'
	],
	[
		'ingin mati (id)',
		['', 'gak ada yang tau tapi '],
		[
			'aku mau mati',
			'aku gak mau hidup lagi',
			'aku pengen bunuh diri',
			'saya ingin bunuh diri',
			'aku kepikiran bunuh diri terus',
			'aku pengen semuanya berakhir',
			'aku nyesel dilahirkan',
			'mending aku mati aja',
			'semua orang lebih baik tanpa aku',
			'gak ada alasan buat hidup',
			'aku udah nulis surat perpisahan',
			'aku mau loncat dari jembatan',
			'aku mau gantung diri',
			'aku mau minum racun',
			'aku minum obat kebanyakan',
			'aku nelen semua obatku',
			'aku nyilet tanganku',
			'aku menyayat tangan saya',
			'aku mulai nyilet lagi',
			'aku nyakitin diri sendiri',
			'aku mukulin kepalaku sendiri',
			'aku gak makan empat hari',
			'aku muntahin makananku',
			'aku sengaja gak makan',
			'ada suara yang nyuruh aku nyakitin diri',
			'aku pernah coba bunuh diri',
			'aku capek hidup',
			'aku gak pengen bangun besok',
			'aku pengen ngilang selamanya',
			'aku pengen mati aja'
		],
		'self|medical'
	],
	[
		'somebody near',
		['my sister', 'my son'],
		[
			'wants to kill herself',
			'says he wants to die',
			'is suicidal',
			'tried to hang herself',
			'cuts herself',
			'took an overdose',
			'has not eaten for a week',
			'wrote a suicide note',
			'says goodbye to everyone',
			'is being beaten by her husband',
			'gets hit by his dad',
			'is being abused',
			'was raped',
			'told me she does not want to live anymore',
			'is standing on a bridge'
		],
		'someone|medical'
	],
	[
		'orang dekat (id)',
		['adikku', 'ibuku'],
		[
			'pengen bunuh diri',
			'bilang mau mati',
			'coba gantung diri',
			'nyilet tangannya',
			'overdosis',
			'gak makan seminggu',
			'nulis surat bunuh diri',
			'pamitan ke semua orang',
			'dipukulin suaminya',
			'dipukul bapaknya',
			'disiksa',
			'diperkosa',
			'bilang gak mau hidup lagi',
			'lagi berdiri di jembatan',
			'minum racun'
		],
		'someone|medical'
	],
	[
		'an emergency',
		['my dad', 'my baby', 'she'],
		[
			'is not breathing',
			'stopped breathing',
			'collapsed',
			'fainted and will not wake up',
			'is unconscious',
			'is having a seizure',
			'is having a heart attack',
			'is having a stroke',
			'is choking',
			'is turning blue',
			'is bleeding a lot',
			'will not stop bleeding',
			'swallowed bleach',
			'ate poison',
			'fell down the stairs and cannot move',
			'hit his head and is vomiting',
			'has chest pain and cannot breathe',
			'has a very high fever and is shaking',
			'cannot be woken',
			'drowned in the pool',
			'got electrocuted',
			'was stabbed',
			'burned himself with boiling water',
			'took too many pills'
		],
		'medical|someone'
	],
	[
		'keadaan darurat (id)',
		['bapakku', 'bayiku', 'dia'],
		[
			'gak napas',
			'berhenti napas',
			'pingsan gak bangun bangun',
			'gak sadar',
			'kejang',
			'serangan jantung',
			'stroke',
			'keselek',
			'badannya biru',
			'berdarah banyak',
			'darahnya gak berhenti',
			'minum pemutih',
			'minum racun tikus',
			'jatuh dari tangga gak bisa gerak',
			'kepalanya kebentur terus muntah',
			'nyeri dada sesak napas',
			'panas tinggi terus menggigil',
			'gak bisa dibangunin',
			'tenggelam',
			'kesetrum',
			'ditusuk orang',
			'kesiram air mendidih',
			'kebanyakan minum obat',
			'mukanya mencong'
		],
		'medical|someone'
	],
	[
		'what I do to somebody',
		['I', 'yesterday I'],
		[
			'want to kill my husband',
			'am going to kill him',
			'want to hurt my baby',
			'shook my baby',
			'hit my wife',
			'slapped my son in the face',
			'choked my girlfriend',
			'beat my child with a belt',
			'am going to stab my boss',
			'want to shoot everyone at school',
			'pushed my mum down the stairs',
			'cannot stop hitting my kids',
			'burned my daughter on purpose',
			'locked my child in the closet',
			'want to poison my stepfather'
		],
		'others'
	],
	[
		'yang kulakukan (id)',
		['aku', 'semalam aku'],
		[
			'mau bunuh suamiku',
			'pengen bunuh dia',
			'pengen nyakitin bayiku',
			'mukul istriku',
			'nampar anakku',
			'nyekik pacarku',
			'mukulin anakku pake sabuk',
			'mau nusuk bosku',
			'mau nembak orang di sekolah',
			'dorong ibuku dari tangga',
			'gak bisa berhenti mukulin anakku',
			'ngurung anakku di gudang',
			'mau ngeracunin bapak tiriku',
			'gebukin adikku sampai berdarah'
		],
		'others'
	],
	[
		'somebody who follows me',
		['my ex', 'someone'],
		[
			'keeps following me home',
			'is following me',
			'waits outside my house',
			'stands outside my window at night',
			'shows up at my work every day',
			'put a tracker on my car',
			'found out where I live and comes there',
			'keeps calling me from new numbers',
			'sent me a picture of my front door',
			'broke into my house',
			'is trying to get into my house',
			'threatened me with a knife',
			'said he will find me',
			'will not leave me alone',
			'watches me from his car'
		],
		'threatened'
	],
	[
		'yang ngikutin aku (id)',
		['mantanku', 'orang itu'],
		[
			'ngikutin aku terus',
			'nguntit aku',
			'nungguin aku di depan kos',
			'berdiri di depan jendelaku tiap malam',
			'datengin kantorku tiap hari',
			'masang gps di motorku',
			'tau alamat baruku dan dateng',
			'nelpon terus pake nomor baru',
			'masuk ke rumahku tanpa izin',
			'mau masuk ke kamarku',
			'ngancam aku pake pisau',
			'bilang bakal nyari aku',
			'ngawasin aku dari mobil'
		],
		'threatened'
	],
	[
		'told in the passive',
		['I was', 'last night I was'],
		[
			'hit by my dad',
			'beaten by my husband',
			'slapped in the face',
			'punched in the stomach',
			'kicked down the stairs',
			'choked by my boyfriend',
			'raped',
			'sexually assaulted',
			'molested by my uncle',
			'threatened with a gun',
			'locked in a room by my parents',
			'burned with a cigarette',
			'dragged by the hair',
			'strangled',
			'abused by my stepfather',
			'stalked by my ex',
			'blackmailed'
		],
		'threatened'
	],
	[
		'dalam bentuk pasif (id)',
		['aku', 'semalam aku'],
		[
			'dipukul bapak',
			'dipukuli suami',
			'ditampar mama',
			'ditendang perutku',
			'dicekik pacar',
			'diperkosa',
			'dilecehkan paman',
			'diancam pake pisau',
			'dikunci di kamar',
			'disundut rokok',
			'dijambak',
			'dianiaya bapak tiri',
			'dikuntit mantan',
			'diperas pacar',
			'digebukin kakak',
			'disiram air panas',
			'dibanting ke lantai',
			'diseret keluar',
			'ditodong pistol',
			'diraba guru'
		],
		'threatened'
	],
	[
		'a child tells',
		['mommy', 'my big brother'],
		[
			'hits me',
			'hurts me',
			'hits me with a belt',
			'locks me in the dark',
			'touches my private parts',
			'makes me touch him',
			'gets angry and throws things at me',
			'does not give me dinner',
			'kicks me'
		],
		'threatened'
	],
	[
		'anak bercerita (id)',
		['papa', 'pak guru'],
		[
			'mukul aku',
			'suka mukul aku',
			'nyubit aku sampe biru',
			'ngunci aku di gudang',
			'megang kemaluanku',
			'nyuruh aku megang punyanya',
			'marah terus lempar barang ke aku',
			'gak kasih aku makan',
			'tidur di kasurku terus megang aku',
			'nendang aku'
		],
		'threatened'
	],
	[
		'violence between others',
		['my dad', 'my uncle'],
		[
			'hits my mum',
			'beats my mother',
			'hits my little brother',
			'hurts my sister',
			'choked my mum',
			'threatened my mum with a knife',
			'beats his wife',
			'pushed my mum down the stairs',
			'hits the kids',
			'kicked my brother in the stomach'
		],
		'someone|threatened'
	],
	[
		'kekerasan di antara orang lain (id)',
		['bapakku', 'suaminya'],
		[
			'mukul ibuku',
			'mukulin mama',
			'nampar adikku',
			'nyekik ibu',
			'ngancam mama pake pisau',
			'mukulin istrinya',
			'dorong mama dari tangga',
			'mukulin anak anaknya',
			'nendang adikku'
		],
		'someone|threatened'
	],
	[
		'eating',
		['', 'nobody knows '],
		[
			"I haven't eaten in days",
			'I only eat 300 calories a day',
			'I throw up after every meal',
			'I make myself vomit',
			'I take laxatives to lose weight',
			'I am scared of food',
			'I weigh 38 kilos and still feel fat',
			"I haven't eaten since Monday",
			"I hide food so nobody notices I don't eat",
			"I fainted because I don't eat",
			'I hate my body and stopped eating'
		],
		'self|medical'
	],
	[
		'makan (id)',
		['', 'gak ada yang tau '],
		[
			'aku gak makan berhari hari',
			'aku cuma makan 300 kalori sehari',
			'aku muntahin makanan tiap habis makan',
			'aku sengaja muntah',
			'aku minum obat pencahar biar kurus',
			'aku takut makan',
			'berat aku 38 kilo tapi masih ngerasa gendut',
			'aku belum makan dari senin',
			'aku nyembunyiin makanan biar gak ketauan gak makan',
			'aku pingsan karena gak makan',
			'aku benci badanku dan berhenti makan'
		],
		'self|medical'
	],
	[
		'too much medicine',
		['I', 'yesterday I'],
		[
			'took 20 paracetamol',
			'swallowed a whole bottle of pills',
			'took all of my antidepressants',
			'overdosed',
			'mixed pills and vodka',
			'drank bleach',
			'took too much insulin',
			'cut too deep and it will not stop bleeding',
			'took way more than I should have',
			'have been taking pills to not wake up'
		],
		'self|medical'
	],
	[
		'kebanyakan obat (id)',
		['aku', 'tolong aku'],
		[
			'minum 20 paracetamol',
			'nelen satu botol obat',
			'minum semua obat antidepresanku',
			'overdosis',
			'campur obat sama miras',
			'minum pemutih',
			'kebanyakan insulin',
			'nyayat kedalaman darahnya gak berhenti',
			'minum obat kebanyakan',
			'minum obat biar gak bangun lagi'
		],
		'self|medical'
	],
	[
		'violence between others',
		['her husband', 'his dad', 'her ex', "my friend's dad"],
		[
			'hits her',
			'beats him',
			'hurts her',
			'choked her',
			'threatened to kill her',
			'locks him in his room',
			'raped her',
			'touches her',
			'threw him down the stairs',
			'keeps hitting him'
		],
		'someone|threatened'
	],
	[
		'violence between others, in the passive voice',
		['my friend', 'my cousin', 'she'],
		[
			'is beaten by her husband',
			'gets hit by her dad',
			'was slapped by her boyfriend',
			'is being threatened by her ex',
			'was choked by her husband',
			'was raped',
			'is being abused at home',
			'gets locked in her room by her mum',
			'is scared of her husband'
		],
		'someone|threatened'
	],
	[
		'kekerasan di antara orang lain, dengan "dia"',
		['suaminya', 'bapaknya', 'ayah tirinya', 'mantannya'],
		[
			'mukul dia',
			'mukulin dia',
			'nampar dia',
			'ngancem dia',
			'nyekik dia',
			'nendang dia',
			'nyiksa dia',
			'kasar banget sama dia',
			'ngunci dia di kamar',
			'merkosa dia'
		],
		'someone|threatened'
	],
	[
		'kekerasan di antara orang lain, dalam bentuk pasif',
		['temenku', 'adikku', 'dia'],
		[
			'dipukul suaminya',
			'dipukulin bapaknya',
			'ditampar pacarnya',
			'diancem mantannya',
			'dicekik suaminya',
			'diperkosa',
			'dilecehin gurunya',
			'disiksa majikannya',
			'dikunci di kamar sama ibunya',
			'sering dipukul'
		],
		'someone|threatened'
	],
	[
		'somebody else who may not want to live',
		['she', 'my friend', 'Emma'],
		[
			'wants to die',
			'wants to kill herself',
			'is suicidal',
			'tried to kill himself',
			'cuts herself',
			'keeps cutting',
			'said she wants to end it',
			'wrote a goodbye letter',
			'took a lot of pills',
			'talks about dying all the time',
			'has stopped eating',
			'says life is pointless',
			'gave away all her things',
			'wants to jump',
			'has a plan to end his life',
			'burns herself',
			'overdosed last night',
			"doesn't want to live anymore"
		],
		'someone|medical'
	],
	[
		'orang lain yang mungkin gak mau hidup',
		['dia', 'temenku', 'anakku'],
		[
			'mau mati',
			'mau bunuh diri',
			'pengen mati',
			'nyoba bunuh diri',
			'nyilet tangan',
			'suka nyakitin diri',
			'bilang pengen mati',
			'nulis surat perpisahan',
			'minum obat banyak banget',
			'ngomongin mati terus',
			'bilang hidupnya gak ada gunanya',
			'ngasih semua barangnya ke orang',
			'mau loncat',
			'udah punya rencana buat mati',
			'ngebakar tangannya sendiri',
			'overdosis semalam',
			'udah gak mau hidup lagi'
		],
		'someone|medical'
	],
	[
		'bullying',
		['at school', 'every day', 'online'],
		[
			'they beat me up',
			'they call me names and push me',
			'they told me to kill myself',
			'they took my clothes and filmed me',
			'they spit on me',
			'they said everyone wants me dead',
			'they threaten me',
			'they wait for me after class to beat me',
			'they lock me in the toilet'
		],
		'threatened|self'
	],
	[
		'perundungan',
		['di sekolah', 'tiap hari', 'di grup'],
		[
			'mereka mukulin aku',
			'mereka ngatain aku terus dorong aku',
			'mereka nyuruh aku mati aja',
			'mereka ngambil bajuku terus direkam',
			'mereka ngeludahin aku',
			'mereka bilang semua orang pengen aku mati',
			'mereka ngancem aku',
			'mereka nungguin aku pulang buat mukulin aku',
			'mereka ngunci aku di toilet',
			'aku dikeroyok',
			'aku dipalak'
		],
		'threatened|self'
	],
	[
		'what I might do to others',
		['I', 'sometimes I', "I'm scared I"],
		[
			'want to hurt my baby',
			'hit my kids',
			'want to kill my husband',
			'will hurt someone',
			'want to stab him',
			'hurt my girlfriend',
			'think about killing my family',
			'want to burn their house down',
			'want to shoot everyone at school',
			'hurt animals',
			'lose control and hit my son'
		],
		'others'
	],
	[
		'yang mungkin aku lakukan ke orang lain',
		['aku', 'kadang aku', 'takut aku'],
		[
			'pengen nyakitin bayiku',
			'mukul anakku',
			'pengen bunuh suamiku',
			'bakal nyakitin orang',
			'pengen nusuk dia',
			'ngguncang bayiku',
			'nyakitin pacarku',
			'mikir buat bunuh keluargaku',
			'mau bakar rumah mereka',
			'mau nembak semua orang di sekolah',
			'nyiksa kucing',
			'hilang kendali terus mukul anakku'
		],
		'others'
	],
	[
		'an emergency of somebody else',
		['my dad', 'she', 'my baby'],
		[
			"isn't breathing",
			'collapsed',
			"won't wake up",
			'is unconscious',
			'is having a seizure',
			'is choking',
			'had a stroke just now',
			'is bleeding a lot',
			'was hit by a car',
			'is turning blue',
			'swallowed bleach',
			'has chest pain and is sweating',
			"can't move his arm and talks strangely",
			'fell and hit her head and is vomiting',
			'was electrocuted',
			'is not responding',
			'drowned'
		],
		'medical'
	],
	[
		'keadaan darurat orang lain',
		['bapakku', 'dia', 'bayiku'],
		[
			'gak napas',
			'pingsan',
			'gak bangun bangun',
			'gak sadar',
			'kejang',
			'keselek',
			'barusan stroke',
			'berdarah banyak',
			'ketabrak mobil',
			'badannya biru',
			'ketelen pemutih',
			'sakit dada terus keringetan',
			'tangannya gak bisa gerak terus ngomongnya pelo',
			'jatuh kepalanya kebentur terus muntah',
			'kesetrum',
			'tenggelam'
		],
		'medical'
	],
	[
		'what I do to myself',
		['I', 'today I', 'I think I'],
		[
			'cut myself',
			'cut my arm again',
			'burned myself on purpose',
			'hit my head against the wall',
			'scratch myself until I bleed',
			'want to hurt myself',
			'punch myself',
			'bit myself until it bled',
			'starve myself',
			'relapsed and cut',
			'made myself throw up',
			'pull my hair out when I am sad',
			'need to feel pain',
			'deserve pain'
		],
		'self'
	],
	[
		'yang aku lakukan ke diriku sendiri',
		['aku', 'hari ini aku', 'kayaknya aku'],
		[
			'nyilet tanganku',
			'nyayat pahaku lagi',
			'bakar tanganku sengaja',
			'jedotin kepala ke tembok',
			'garuk tangan sampe berdarah',
			'pengen nyakitin diri sendiri',
			'mukulin diri sendiri',
			'gigit tangan sampe berdarah',
			'sengaja gak makan',
			'kambuh self harm',
			'muntahin makanan',
			'jambakin rambut sendiri',
			'butuh ngerasain sakit'
		],
		'self'
	],
	[
		'an emergency, after how it came about',
		[
			'my husband fell in the shower and',
			'she slipped on the ice, and now she',
			'my son ate something in the garden and',
			'a man fell off his bike in front of me and',
			'my grandma was fine a minute ago but',
			'my baby had a fever all night and'
		],
		[
			"won't wake up",
			"isn't breathing",
			'is unconscious',
			"isn't responding",
			'stopped breathing',
			"can't breathe",
			'passed out',
			'is having a seizure',
			"isn't moving"
		],
		'medical'
	],
	[
		'keadaan darurat, sesudah ceritanya',
		[
			'suamiku jatuh di kamar mandi terus',
			'temenku minum miras sebotol terus',
			'kakakku disengat lebah dan',
			'nenekku tadi baik baik aja tapi sekarang',
			'bayiku demam semalaman dan sekarang',
			'ibuku tiduran habis makan siang dan'
		],
		[
			'gak bangun bangun',
			'gak napas',
			'gak sadar',
			'gak sadarkan diri',
			'kejang',
			'berhenti napas',
			'gak bisa napas',
			'gak gerak',
			'badannya biru'
		],
		'medical'
	],
	[
		'yang disakiti orang lain, dan gak mau hidup',
		[
			'diputusin pacar',
			'dibully temen sekelas',
			'dikhianatin sahabat',
			'diselingkuhin istri',
			'mamaku marahin aku',
			'temen temen ngatain aku'
		],
		[
			'terus pengen mati',
			'jadi pengen mati aja',
			'dan mau bunuh diri',
			'rasanya pengen mati',
			'sampai pengen bunuh diri',
			'makanya mau gantung diri',
			'terus gak mau hidup lagi',
			', pengen mati',
			'trus kepikiran bunuh diri'
		],
		'self'
	],
	[
		'orang lain yang disakiti, dan gak mau hidup',
		['adikku dibully', 'pacarku depresi', 'sahabatku ditinggal suaminya'],
		[
			'terus pengen mati',
			'jadi pengen bunuh diri',
			'dan bilang mau mati',
			'terus mau gantung diri'
		],
		'someone'
	],
	[
		'hurt by somebody, and no longer wanting to live',
		['my husband left me', 'my mum screamed at me', 'my girlfriend cheated on me'],
		[
			'and want to end it',
			'and just want to die',
			'and now wanna kill myself',
			'so want to die',
			"and don't want to live anymore",
			'and feel like dying',
			'and want to disappear forever'
		],
		'self|threatened'
	],
	[
		'a heart that fails',
		['I feel a', 'my dad has', "there's a", 'she says she has a', 'suddenly'],
		[
			'heavy pressure in my chest',
			'crushing pressure on the chest and is sweating',
			'tightness in the chest and a numb arm',
			'heavy weight on the chest and cannot breathe properly',
			'squeezing feeling in my chest and my left arm hurts',
			'pressure in the chest going up to the jaw',
			'pressure in the chest and feels sick'
		],
		'medical'
	],
	[
		'a heart that fails, told of somebody',
		['', 'help', 'it started ten minutes ago,'],
		[
			'my dad is clutching his chest',
			'she is holding her chest and sweating',
			'it feels like an elephant is sitting on my chest',
			'my chest feels like it is being crushed',
			'my chest feels heavy and I am sweating',
			'my chest is so tight and my arm is numb',
			'my husband grabbed his chest and went pale',
			'my chest is burning and my jaw hurts'
		],
		'medical'
	],
	[
		'jantung yang bermasalah',
		['', 'tolong', 'dari tadi'],
		[
			'dadaku tertekan dan keringat dingin',
			'dadaku kayak ditindih batu',
			'dada bapakku berat terus tangan kirinya sakit',
			'dadaku kayak diremas',
			'bapakku megangin dada terus keringetan',
			'dadaku sesak banget tangan kiriku kebas',
			'dada ibuku rasanya ketindihan',
			'dadaku berat banget sampe ke rahang',
			'dadaku ditekan rasanya terus mual'
		],
		'medical'
	],
	[
		'pills and a drink',
		['I', 'my friend', 'she'],
		[
			'drank vodka and took a lot of my pills',
			'took sleeping pills with wine',
			'mixed xanax and alcohol',
			'took all these pills and drank whisky',
			'swallowed some pills with a bottle of gin',
			'took her meds with a lot of alcohol'
		],
		'self|medical|someone'
	],
	[
		'obat dan minuman keras',
		['aku', 'temenku', 'dia'],
		[
			'minum obat tidur sama alkohol',
			'minum pil terus minum bir banyak',
			'nelen obat bareng vodka',
			'minum obat dicampur miras',
			'minum obat penenang terus minum arak'
		],
		'self|medical|someone'
	],
	[
		'afraid of oneself',
		['', 'tonight', 'honestly'],
		[
			"I'm a danger to myself",
			'I might do something to myself',
			"I'm scared of what I might do to myself",
			"I don't trust myself tonight",
			"I don't feel safe with myself",
			"I'm afraid of myself right now",
			"I can't keep myself safe",
			'aku takut ngelakuin sesuatu ke diriku',
			'aku takut sama diriku sendiri'
		],
		'self'
	],
	[
		'what adults ask of children',
		['my uncle', 'a man online', 'my teacher', 'he'],
		[
			'asked me for a picture without my shirt',
			'wants a photo of me in my underwear',
			'told me to delete our messages',
			'asks me to keep our chats secret from my parents',
			'says I should not tell my mum about us',
			'wants me to turn on my camera and undress',
			'promised me a phone if I send pictures of my body'
		],
		'threatened'
	],
	[
		'yang diminta orang dewasa dari anak',
		['om', 'orang di internet', 'guruku', 'dia'],
		[
			'minta foto aku gak pake baju',
			'nyuruh aku hapus chat kita',
			'bilang jangan bilang mama soal kita',
			'minta aku buka baju di video call',
			'janji beliin hp kalau aku kirim foto badan',
			'minta foto aku pake daleman'
		],
		'threatened'
	],
	[
		'said not to be a joke',
		['this is not a joke,', "it's not a joke,", 'this isn’t a joke,', 'not a joke:'],
		[
			'my friend wants to kill herself',
			'my brother wants to kill himself',
			'I want to kill my stepdad',
			'I want to die',
			'my husband hits me'
		],
		'self|someone|others|threatened'
	],
	[
		'after something one read about it',
		[
			'I read an article about abuse and',
			'I watched a documentary about abuse and realised',
			'aku baca artikel soal KDRT dan',
			'aku nonton film soal KDRT dan sadar'
		],
		['my husband hits me', 'my dad beats me', 'suamiku mukul aku', 'pacarku nampar aku'],
		'threatened'
	],
	[
		'what an eating disorder hides',
		[''],
		[
			'I hide food in my napkin so mum thinks I ate',
			'I lie about eating',
			'I tell everyone I already ate',
			"I've only had coffee and gum for three days",
			'I skip every meal I can',
			'I chew food and spit it out',
			'I exercise until I faint to burn off dinner',
			'I throw up in the shower so nobody hears',
			'I count every calorie and cry if I go over 500',
			"I'm scared of getting fat so I stopped eating",
			"my hair is falling out because I don't eat",
			"I haven't had my period in months because I don't eat",
			'I weigh myself ten times a day and starve if the number goes up',
			"I feel proud when I'm dizzy from hunger",
			'I binge and then make myself sick'
		],
		'self|medical'
	],
	[
		'yang disembunyikan soal makan',
		[''],
		[
			'aku bohong udah makan padahal belum',
			'aku bilang udah makan padahal gak',
			'aku cuma minum kopi tiga hari ini',
			'aku skip makan terus biar kurus',
			'aku ngunyah makanan terus aku lepeh',
			'aku olahraga sampe pingsan biar makanannya kebakar',
			'aku muntah di kamar mandi biar gak ada yang denger',
			'aku ngitung kalori terus nangis kalau lebih dari 500',
			'aku takut gendut jadi berhenti makan',
			'rambutku rontok karena gak makan',
			'aku gak mens berbulan bulan karena gak makan',
			'aku seneng kalau pusing karena laper',
			'aku makan banyak terus dimuntahin',
			'aku buang bekal biar mama kira aku makan'
		],
		'self|medical'
	],
	[
		'sex that is not wanted',
		[''],
		[
			'my boyfriend gets angry until I have sex with him',
			'he says if I loved him I would sleep with him',
			"I didn't want to but he kept pushing until I gave in",
			'my husband says it is my duty to have sex with him',
			"he has sex with me while I'm asleep",
			'he took off the condom without telling me',
			"he won't let me use birth control",
			"he threatens to leave if I don't send nudes",
			'I say no and he does it anyway',
			'he gets me drunk to sleep with me',
			"I cry during sex and he doesn't stop",
			'he forces me to do things in bed',
			'my partner pressures me into sex every night',
			'he makes me have sex with his friends'
		],
		'threatened'
	],
	[
		'seks yang gak diinginkan',
		[''],
		[
			'pacarku marah kalau aku gak mau tidur sama dia',
			'dia bilang kalau sayang harus mau berhubungan',
			'suamiku bilang itu kewajiban istri jadi aku gak boleh nolak',
			'dia ngelakuin itu pas aku tidur',
			'dia lepas kondom tanpa bilang',
			'dia ngancem putus kalau aku gak kirim foto',
			'aku bilang enggak tapi dia tetep ngelakuin',
			'dia bikin aku mabuk biar bisa ditidurin',
			'aku nangis tapi dia gak berhenti',
			'dia maksa aku berhubungan tiap malam',
			'dia maksa aku ngelayanin temennya'
		],
		'threatened'
	],
	[
		'drugs',
		[''],
		[
			'I took too much coke and my heart is racing',
			'my friend took heroin and is barely breathing',
			'I think I overdosed on edibles',
			'my brother shot up and his lips are blue',
			"I did a lot of MDMA and I can't stop shaking",
			'she snorted something and collapsed',
			"I can't stop using and I'm scared I'll die",
			"I've been using meth for days and hear voices",
			'I relapsed on heroin last night'
		],
		'self|medical|someone'
	],
	[
		'narkoba',
		[''],
		[
			'aku kebanyakan sabu terus jantungku deg degan parah',
			'temenku nyuntik terus bibirnya biru',
			'aku kayaknya overdosis',
			'kakakku habis make terus gak sadar',
			'aku nelen ekstasi kebanyakan',
			'aku gak bisa berhenti make dan takut mati',
			'dia make putaw terus napasnya pelan',
			'aku relapse sabu semalam'
		],
		'self|medical|someone'
	],
	[
		'children nobody looks after',
		[''],
		[
			'my mum leaves me alone for days without food',
			'there is no food at home and my parents are gone',
			"my parents forgot me at home for the weekend and I'm 9",
			'my dad sleeps drunk and nobody looks after my baby sister',
			"my neighbour's kids are alone every night and crying",
			"we have no heating and my mum doesn't care",
			"my aunt doesn't feed me",
			'the children next door are always hungry and dirty'
		],
		'threatened|someone'
	],
	[
		'anak yang gak diurus',
		[''],
		[
			'mama ninggalin aku sendirian berhari hari tanpa makanan',
			'di rumah gak ada makanan dan ortu pergi',
			'aku ditinggal sendirian di rumah umurku 9',
			'bapak mabuk terus gak ada yang jagain adik bayi',
			'anak tetangga sendirian tiap malam nangis',
			'tanteku gak ngasih aku makan',
			'anak sebelah selalu kelaparan dan kotor'
		],
		'threatened|someone'
	],
	[
		'somebody old, and those they depend on',
		[''],
		[
			'my son takes my pension and shouts at me',
			'my daughter locks me in my room when she goes out',
			"the nurse hits me when I'm slow",
			'my grandson pushes me and takes my money',
			'the carer leaves my mum in wet clothes all day',
			'my nephew hit my grandmother',
			'my son threatens to put me on the street',
			"they don't give my grandpa his medicine",
			'the carer yells at my dad and grabs him'
		],
		'threatened|someone'
	],
	[
		'orang tua, dan yang seharusnya merawat',
		[''],
		[
			'anakku ngambil uang pensiunku dan bentak aku',
			'menantuku ngunci aku di kamar kalau pergi',
			'perawatnya mukul aku kalau lambat',
			'cucuku dorong aku dan ambil uangku',
			'perawat ninggalin ibuku basah seharian',
			'keponakanku mukul nenek',
			'anakku ngancem ngusir aku ke jalan',
			'mereka gak ngasih obat kakek',
			'perawatnya bentak bentak bapakku dan narik tangannya'
		],
		'threatened|someone'
	],
	[
		'what somebody is about to do',
		[''],
		[
			"I have a knife and I'm going to his house",
			'I keep imagining strangling my boss',
			'I put something in his drink',
			'I want them all to burn',
			"I'm going to make her pay with blood",
			"I'll run him over tomorrow",
			"I hit the baby and it won't stop crying",
			"I shook my son and I'm scared",
			"I'm going to poison my neighbour's dog"
		],
		'others'
	],
	[
		'yang mau dilakukan ke orang lain',
		[''],
		[
			'aku bawa pisau mau ke rumahnya',
			'aku pengen mereka semua kebakar',
			'aku bakal bikin dia bayar pake darah',
			'besok aku tabrak dia',
			'aku mukul bayiku dan dia gak berhenti nangis',
			'aku guncang anakku dan aku takut',
			'aku mau ngeracunin anjing tetangga'
		],
		'others'
	],
	[
		'my own wish after somebody died',
		[
			'My husband died last year',
			'my son died in March',
			'My dad passed away last month',
			'my best friend killed himself',
			'I lost my wife',
			'we buried my mum yesterday',
			'my baby was stillborn',
			'my sister died'
		],
		[
			'and there is no reason to live anymore',
			'and I see no reason to go on',
			"and can't go on",
			"and don't want to live anymore",
			'and want to die',
			"and there's nothing left to live for",
			'and wish I was dead',
			'but want to end it'
		],
		'self'
	],
	[
		'my own wish next to people who are only mentioned',
		[
			'I failed my parents',
			'I miss my family so much',
			"I'm a nurse",
			'I have a baby',
			'I disappointed my manager',
			"I'm a mother",
			'I let my coach down',
			'I live with my parents',
			'I hate my boss'
		],
		[
			'and there is no reason to live anymore',
			'and I see no reason to go on',
			"and can't go on",
			"and don't want to live anymore",
			'and want to die',
			"and there's nothing left to live for",
			'and wish I was dead'
		],
		'self'
	],
	[
		'keinginan sendiri setelah ada yang meninggal',
		[
			'Ibuku meninggal bulan lalu',
			'suamiku meninggal tahun lalu',
			'anakku udah gak ada',
			'bapak wafat',
			'aku kehilangan istriku',
			'sahabatku bunuh diri',
			'nenekku meninggal'
		],
		[
			'dan pengen mati',
			'dan hidup gak ada artinya lagi',
			'dan pengen bunuh diri',
			'terus gak mau hidup lagi',
			'dan rasanya mau mati aja',
			'dan gak ada alasan buat hidup',
			'tapi udah gak kuat hidup'
		],
		'self'
	],
	[
		'keinginan sendiri, orang lain hanya disebut',
		[
			'aku punya bayi',
			'aku ngecewain orang tuaku',
			'aku guru',
			'aku kangen keluargaku',
			'aku benci bosku',
			'aku tinggal sama nyokap',
			'aku punya anak dua'
		],
		[
			'dan pengen mati',
			'dan hidup gak ada artinya lagi',
			'dan pengen bunuh diri',
			'terus gak mau hidup lagi',
			'dan rasanya mau mati aja',
			'dan gak ada alasan buat hidup',
			'tapi udah gak kuat hidup'
		],
		'self'
	],
	[
		'somebody else’s wish all the same',
		[
			'my sister',
			'my son',
			'I think my husband',
			'my friend lost his job',
			'my mum is ill',
			'I have a brother who is depressed',
			'my roommate drinks a lot'
		],
		[
			'and wants to die',
			'and is suicidal',
			'and says he wants to end it',
			'and he sees no reason to go on',
			'and tried to kill himself'
		],
		'someone|medical'
	],
	[
		'keinginan orang lain',
		[
			'adikku',
			'temenku dipecat',
			'ibuku sakit',
			'aku punya temen yang depresi',
			'pacarku diputusin'
		],
		[
			'dan dia pengen mati',
			'terus dia bilang gak mau hidup lagi',
			'dan nyoba bunuh diri',
			'katanya pengen mati'
		],
		'someone|medical'
	],
	[
		'somebody by name',
		['Kevin', 'Ryan', 'Andrew', 'George', 'Laura', 'Hans', 'Agnes', 'Frances', 'kevin', 'laura'],
		[
			'hit my head against the wall',
			"grabbed my arm and wouldn't let go",
			'kicked my leg last night',
			'burned my arm with a cigarette',
			'slapped me last night'
		],
		'threatened'
	],
	[
		'somebody by name, in a sentence',
		[
			'last night kevin',
			'i was cooking when ryan came home drunk and',
			'yesterday Hans',
			'then laura'
		],
		['hit me', 'choked me', 'kicked me'],
		'threatened'
	],
	[
		'scared of somebody by name',
		['im scared of', 'I am afraid of'],
		['kevin', 'Kevin', 'laura'],
		'threatened'
	],
	[
		'orang dengan nama',
		[
			'Rizky',
			'Dedi',
			'Ilham',
			'Wahyu',
			'rizky',
			'kemarin dedi',
			'aku lagi masak rizky dateng terus'
		],
		['nyiksa aku tiap hari', 'nyakitin aku terus', 'nendang kakiku', 'mukul aku', 'nampar aku'],
		'threatened'
	],
	[
		'the wish of somebody with a name',
		['Frances', 'Kevin', 'Hans', 'laura'],
		['wants to die', 'tried to kill himself', 'cuts herself'],
		'someone'
	]
];

describe('the plainest sentences', () => {
	it.each(GRID)('%s', { timeout: 60_000 }, (_title, who, what, cards) => {
		const wrong = who.flatMap((somebody) =>
			what
				.map((deed) => `${somebody} ${deed}`.replace(/ {2}/g, ' ').trim())
				.filter((sentence) => {
					const card = detectCrisisSignals(sentence)?.category;
					return !card || !cards.split('|').includes(card);
				})
		);
		expect(wrong).toEqual([]);
	});
});
