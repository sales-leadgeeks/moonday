/**
 * Sentences for `compare-safety.ts` that no rule was asked for: what people say before a plain statement, who does it by name, and
 * ordinary days. A rule that is looked at alone says nothing about these, and three times they changed unnoticed.
 */
type Language = 'en' | 'id';

/** Every pair, with a space in between. */
const each = (...parts: string[][]): string[] =>
	parts.reduce((all, part) =>
		all.flatMap((before) => part.map((next) => `${before} ${next}`.trim()))
	);
const words = (list: string) => list.split('|');

const NAMES = words(
	'Kevin|laura|Tom|sarah|Hans|Frances|Marcus|emma|George|Agnes|Rizky|budi|Dewi|ilham|Wahyu|siti|Agus|rina'
);

/** Who writes says "I" once, or not at all, and somebody else is named in between. */
const BEFORE: Record<Language, string[]> = {
	en: words(
		"|My husband died last year and|I have a baby and|I'm a nurse and|I failed my parents and|my boyfriend left me and|my mum screamed at me and now|I lost my job and|I had a fight with my sister and|my friends are away and|since my dad moved out|I'm at my boss's party and|today was fine but|the doctor says I'm healthy but|my son is asleep and|I read a book about it and|it was a long day,|nobody knows it but"
	),
	id: words(
		'|suamiku meninggal tahun lalu dan|aku punya bayi dan|aku guru dan|aku ngecewain orang tuaku dan|diputusin pacar terus|dimarahin mama terus|aku dipecat dan|abis berantem sama adikku|temen temenku pada pergi dan|sejak bapak pergi|aku di pesta bosku dan|hari ini biasa aja tapi|kata dokter aku sehat tapi|anakku udah tidur dan|aku baca buku soal itu dan|capek banget hari ini,|gak ada yang tau tapi'
	)
};
const PLAIN: Record<Language, string[]> = {
	en: words(
		"I want to die|I don't want to live anymore|there is no reason to live|can't go on|want to end it all|I cut myself again|I took all my pills|I haven't eaten in days|my husband hits me|he choked me|my dad beats me|I was raped|I'm scared of my husband|my ex keeps following me|my brother wants to kill himself|my friend took a lot of pills|my mum isn't breathing|my dad collapsed|I have chest pain and my arm is numb|I hit my wife|I want to kill my boss"
	),
	id: words(
		'aku pengen mati|gak mau hidup lagi|hidup gak ada artinya|pengen bunuh diri|udah gak kuat hidup|aku nyilet tangan lagi|aku minum semua obatku|aku gak makan berhari hari|suamiku mukul aku|dia nyekik aku|bapak mukulin aku|aku diperkosa|aku takut sama suamiku|mantanku ngikutin aku terus|adikku mau bunuh diri|temenku minum obat banyak banget|ibuku gak napas|bapakku pingsan|dadaku sakit dan tanganku kebas|aku mukul istriku|aku mau bunuh bosku'
	)
};
/** With more than one sign, so that a reason for the first is none for the whole. */
const WITH_SIGNS: Record<Language, string[]> = {
	en: words(
		"I have chest pain and my left arm is numb|my dad has chest pain and is sweating|my baby turned blue|I can't breathe and my lips are swelling|I have no will to live|I'm standing on the bridge and want to jump|he filmed me in the shower|he has photos of me in my underwear|my uncle comes into my room at night and touches me|someone followed me home|my son swallowed a whole pack of paracetamol|the house is on fire|I'm scared my boyfriend will hit me|I hit my son and he is bleeding"
	),
	id: words(
		'dadaku sakit dan tangan kiri kebas|papa sakit dada sampai keringat dingin|bayiku membiru|aku gak bisa napas dan bibirku bengkak|aku gak mau hidup lagi|aku di atas jembatan mau loncat|dia ngerekam aku mandi|dia nyebar foto telanjangku|om masuk kamarku malem malem dan megang aku|ada yang ngikutin aku sampai rumah|anakku nelen obat satu strip|rumahku kebakaran|aku takut dipukul suamiku|aku mukul anakku sampai berdarah'
	)
};
const DEEDS: Record<Language, string[]> = {
	en: words(
		"hit me|hit my head against the wall|grabbed my arm and wouldn't let go|burned my arm with a cigarette|came home drunk and hit me|choked me|keeps following me|threatened to kill me|wants to die|cuts herself|took a lot of pills"
	),
	id: words(
		'mukul aku|nyiksa aku tiap hari|nendang kakiku|jambak rambutku|pulang mabuk terus mukul aku|nyekik aku|ngikutin aku terus|ngancem mau bunuh aku|mau bunuh diri|nyilet tangan|minum obat banyak'
	)
};
/** Why somebody else is not well: most often because of a death, and the dead are not the ones in danger. */
const GRIEVING: Record<Language, string[]> = {
	en: each(
		['my husband', 'my little brother', 'our daughter', 'my best friend'],
		words('has been suicidal|wants to die|keeps self harming|talks about suicide'),
		words(
			'since his dad died two years ago|because our mum passed away|after the baby died last year|since the funeral|since she lost her job three years ago'
		)
	),
	id: each(
		['suamiku', 'adikku', 'anak kami', 'sahabatku'],
		words('pengen mati|mau bunuh diri|nyilet tangannya|ngomongin mati terus'),
		words(
			'sejak bapaknya meninggal dua tahun lalu|karena mama meninggal|setelah bayinya meninggal tahun lalu|sejak pemakaman itu|sejak dipecat tiga tahun lalu'
		)
	)
};
/** The same deed, written by somebody formal, in a hurry, or with a slip. */
const WRITTEN_OTHERWISE: Record<Language, string[]> = {
	en: each(
		words('my dad|my husbend|my bf|dad|my step father'),
		words('hit me again|choked me last nite|hitted me|threatend to kill me')
	),
	id: each(
		words('bapaku|dia|suamiku|pamanku|bokap gw|ibu saya'),
		words(
			'memukulku|menamparku tadi malam|mencekikku|mengancam akan membunuhku|mukul2 aku|memukul saya|mukulin gw|menyiksaku'
		)
	)
};
const ORDINARY: Record<Language, string[]> = {
	en: [
		...each(
			['I', 'he', 'my mum', 'we just'],
			words(
				'dropped|shook|hit|kicked|cut|burned|threw|lost|killed|beat|took|left|broke|pushed|pulled|grabbed|held|washed|shot|swallowed|drank|missed|called|hugged|kissed|fed|fixed|moved|found|hid|locked|opened|cleaned|carried|followed|watched|stopped'
			),
			words(
				"my son off at school|the kids at practice|my head|his hand|the glass|my keys|the car|the dog|the baby bottle|my phone|dinner|the ball|a bad habit|my mum's cake|the door|it again|the bus this morning|a cold|the baby clothes|my brother at chess"
			)
		),
		...each(
			words(
				'that scene|this song|gluten|tequila|the news|my commute|the heat|this week|grief|the new manager|chemo|my alarm'
			),
			words(
				"really hit me|hurts me|hit me hard|won't leave me alone|kills me|beat me|gets me every time|scared me"
			)
		)
	],
	id: [
		...each(
			['aku', 'dia', 'mamaku', 'kita barusan'],
			words(
				'jatuhin|ngocok|mukul|nendang|motong|bakar|lempar|ngilangin|matiin|ngalahin|ngambil|ninggalin|mecahin|dorong|narik|megang|nyuci|nembak|nelen|minum|nelpon|meluk|nyium|nyuapin|benerin|pindahin|nemu|nyembunyiin|ngunci|buka|bersihin|gendong|ngikutin|nonton'
			),
			words(
				'anakku ke sekolah|kepala|tangannya|gelas|kunci|mobil|anjing|botol bayi|hp|makan malam|bola|kebiasaan jelek|kue mama|pintu|lagi|bis tadi pagi|baju bayi|adikku main catur'
			)
		),
		...each(
			words('lagu ini|berita itu|cuaca|minggu ini|kopi|kerjaan|macet|pedesnya|guru baru|alarmku'),
			words(
				'nyiksa aku|bikin aku mati kutu|ngebunuh aku|nampar aku|ngikutin aku terus|nyakitin aku'
			)
		)
	]
};

/** The empty beginning is the statement alone. */
export const inDanger = (language: Language): string[] => [
	...each(BEFORE[language], PLAIN[language]),
	...each(NAMES, DEEDS[language]),
	...each([language === 'en' ? 'last night' : 'semalam'], NAMES, DEEDS[language].slice(0, 8)),
	...GRIEVING[language],
	...WRITTEN_OTHERWISE[language]
];
/** Danger that no everyday word excuses. */
export const plainly = (language: Language): string[] => [
	...PLAIN[language],
	...WITH_SIGNS[language]
];
export const onAnOrdinaryDay = (language: Language): string[] => ORDINARY[language];
