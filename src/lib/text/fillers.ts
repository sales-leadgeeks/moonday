/**
 * The little words of English and Indonesian. They tell which language a text is in, and nothing of what it is about. In a file of their own,
 * because reading a reply aloud needs them and none of `words.ts`.
 */
export const split = (words: string) => words.split(/\s+/).filter(Boolean);

/** Words that say nothing about the subject. Grouped only to keep them readable. */
export const ENGLISH_FILLER = split(
	`a an the this that these those it its he him his she her hers they them their theirs we us our you your
	yours i me my mine myself yourself himself herself themselves who whom whose which what when where why how
	and or but so if then than because while until although though as of at by for with about against between
	into through during before after above below to from up down in out on off over under again further once
	here there all any both each few more most other some such no nor not only own same too very just also even
	still already yet ever never always often sometimes usually really quite rather pretty almost maybe perhaps
	am is are was were be been being have has had having do does did doing done can could may might must shall
	should will would ought let lets get gets got getting go goes going gone went come comes came make makes
	made making take takes took taking give gives gave put keep keeps kept seem seems feel feels felt feeling
	think thinks thought know knows knew known say says said tell tells told ask asked want wants wanted need
	needs needed like likes liked love loves loved prefer prefers preferred preference preferences enjoy favourite favorite use used
	try tried trying help helps helped look looks looking see saw seen find found thing things something
	anything everything nothing someone anyone everyone nobody somebody people person one two three first last
	next new old good bad great nice better best worse worst much many lot lots little bit long time times way
	day days today tomorrow yesterday tonight week weeks month months year years now later soon ago since per
	well okay ok yes no yeah please thanks thank hello hi hey sorry actually basically literally kind sort
	explain suggest show start started stop stopped finish finished able part whole half front back side
	user users moonday remember reminder don doesn didn isn aren wasn weren won wouldn couldn shouldn can't
	cannot im ive id ill youre theyre thats whats`
);
export const INDONESIAN_FILLER = split(
	`aku saya gue gua gw ku kamu anda elo lo lu mu dia ia beliau mereka kami kita kalian nya ini itu sini situ
	sana yang dan atau tapi tetapi namun jadi kalau kalo jika bila karena karna soalnya supaya agar biar untuk
	buat dengan sama ama dari ke di pada dalam oleh sebagai seperti kayak kaya antara tentang soal sampai
	sampe hingga sejak setelah sebelum ketika saat waktu pas sambil lalu terus trus kemudian lagi lah kah deh
	dong sih kok kan nih tuh ya iya nggak ngga gak ga enggak tidak tak bukan belum udah sudah dah telah akan
	bakal mau ingin pengen pengin pingin bisa dapat boleh harus perlu mesti ada adalah ialah punya jangan juga
	saja aja cuma hanya sangat banget sekali lebih paling agak cukup terlalu semua setiap tiap beberapa banyak
	sedikit masing satu dua tiga pertama hari besok lusa kemarin tadi nanti sekarang bulan tahun baru lama
	suka senang rasa rasanya merasa ngerasa tahu tau bilang kata katanya kasih bikin buat pakai pake jadi
	jadinya mungkin kayaknya sepertinya emang memang sebenarnya sebenernya gimana bagaimana apa siapa mana
	kapan kenapa mengapa berapa halo hai makasih terima tolong maaf oke orang hal barang ingat selalu sering
	kadang pernah masih mulai selesai habis abis bener benar begitu gitu begini gini pengguna adanya
	minggu`
);
