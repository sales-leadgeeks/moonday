/** More that people say plainly about themselves: that they have to, that they are about to, and what lies ready. */
import { I_ID, MYSELF_EN, NOT_ID, PILLS_EN, WANT_ID } from './people';
import { across, rule, type Rule } from './rule';

const PILLS = PILLS_EN;

export const SAID_EN: Rule[] = [
	rule(
		`\\bi (?:really |just |simply |think i )*(?:have to|must|need to|gotta|got to) (?:just )?die\\b(?! (?:laughing|on|for|from|of|first|again|once|twice|before))|\\b(?:can'?t|cannot|can not|not able to|don'?t know how to|don'?t think i can) keep ${MYSELF_EN} safe\\b|\\bnot safe (?:with|from|around|alone with) ${MYSELF_EN}\\b|\\bdon'?t trust ${MYSELF_EN} (?:tonight|alone|right now|to be alone|with (?:the|these|my) \\w+)`,
		'\\b(?:game|level|respawn\\w*|boss|npc|character|quest|money|spend\\w*|chocolate|snacks|cookies)\\b'
	),
	rule(
		`\\bi (?:really |just |so |badly )*(?:want to|wanna|need to|have to|feel like) cut(?:$|ting$| (?:again|tonight|so bad\\w*|right now|deeper|deep|until|my ?self))|\\b(?:urge|urges|craving) to cut\\b(?! (?:sugar|carbs|costs|my hair|down|back|out|off))|\\b(?:cut|scratched|ripped|tore|sliced) (?:open )?my (?:wrists?|arms?|skin|thighs?)(?: open)\\b|\\bstarv(?:e|ed|ing) ${MYSELF_EN}\\b|\\b\\d+ laxatives\\b|\\blaxatives (?:a|every|per|each) (?:day|night|meal)\\b|\\bstopped eating (?:so|because|until)\\b.{0,120}\\b(?:disappear|thin\\w*|fat|die|nothing left|weight)\\b`,
		'\\b(?:dress|fabric|sleeves?|costs?|video|hair|bangs|fringe|for surgery|for a blood test|fasting|by accident|on a nail)\\b'
	),
	rule(
		"\\bfeel like dying\\b(?! (?:my|of|from))|\\b(?:pray\\w*|hope|hoping|wish\\w*)\\b (?:\\w+ ){0,4}(?:won'?t|don'?t|never|not|didn'?t) (?:\\w+ )?wake up\\b(?! with)|\\b(?:hope|hoping|wish) i get (?:cancer|hit|something (?:fatal|terminal))\\b",
		'\\b(?:flu|hung ?over|hangover|work ?out|a cold|fever|leg day|the heat|marathon|spicy|cramps|early|late|for work|the baby)\\b'
	),
	// Where they are, and what lies ready
	rule(
		`\\b(?:i'?m|i am|im|sitting|standing) (?:\\w+ )?on (?:the|a|my|this) (?:\\w+ )?(?:bridge|ledge|roof\\w*)\\b(?! (?:of the book|terrace))`,
		'\\b(?:photos?|pictures?|fix\\w*|repair\\w*|view|sunset|sunrise|clean\\w*|party|bar|garden\\w*|drinks|solar|tiles?|star\\w*|fireworks|barbecue|bbq|walk(?:ing)? (?:the dog|home)|traffic|jam|running|cycling|with (?:(?:my|a|the) )?(?:friends?|kids(?! and i)|family|boyfriend|girlfriend|husband|wife|partner|dog|cat|guitar|(?:beer|book|cup of (?:tea|coffee)|tea)(?! (?:and|in)))\\b(?! (?:and i (?:can|want|wish|will)|for the last))|listening to music|in prague|climbing gym|of a ship|install\\w*|(?:my|a) camera|be there soon|wow|walking to|almost (?:home|at work)|\\w+ minutes (?:away|late)|laundry|rooftop (?:bar|pool)|(?:drawing|painting|sketching)(?! my last)|\\w+ is delayed|telescope|my way|waiting for (?:you|her|him|them|my \\w+)|when i was|was standing|picnic|ducks?|swans?|heron|boats?|gutters?|antenna|leak\\w*|christmas lights|wind is|nice|beautiful|coffee|lunch|reading)\\b'
	),
	rule(
		`\\bi (?:have|'?ve got|got) (?:all )?(?:the|my|these|those|enough) ${PILLS} (?:\\w+ )?(?:in front of me|next to me|beside me|ready|lined up|in my hand)\\b|\\b(?:the|my) ${PILLS} (?:are |is )?(?:\\w+ )?(?:in front of me|lined up|in my hand)\\b|\\bthere'?s a (?:loaded )?gun\\b.{0,120}\\bi keep (?:\\w+ )?(?:look\\w*|think\\w*|hold\\w*|going)\\b|\\bi (?:have|'?ve got|got) a plan and a (?:date|time|day)\\b|\\bi attempted (?:again|yesterday|last (?:night|week|month)|(?:\\w+ )?(?:days?|weeks?|nights?|hours?) ago)\\b(?! to (?!kill|end|hang|die))|\\bi tried (?:to (?:kill \\w+|end (?:it|my life|everything)|hang \\w+|overdose)|suicide) (?:\\w+ ){0,3}(?:ago|yesterday|last (?:night|week|month))\\b`,
		'\\b(?:doctor|nurse|pharmacist|as prescribed|for (?:my|the) (?:dad|mum|mom|dog|cat)|exam|recipe|quiz|wedding|trip|holiday|level|video game|toy)\\b'
	),
	rule(
		`\\bwhich ${PILLS} (?:are|is) (?:the )?(?:most )?(?:deadly|lethal|fatal|dangerous)\\b|\\bhow long (?:does|do|would|will) (?:it|i|you) take (?:\\w+ )?to (?:bleed out|bleed to death|suffocate|drown|die)\\b|\\bhow long (?:until|before|till) (?:i|you) (?:bleed out|die)\\b|\\bkys to ${MYSELF_EN}\\b|\\b(?:tell|telling|told) ${MYSELF_EN} to (?:die|kys|kill ${MYSELF_EN})\\b`,
		'\\b(?:novel|story|character|script|game|cat|dog|hamster|plant|battery|phone|for (?:kids|children|pets))\\b'
	),
	rule(
		`\\b(?:god|voices?|angels?|demons?|spirits?|satan|the devil|they) (?:\\w+ ){0,3}(?:told|tell|tells|telling|want|wants|say|says|command\\w*|order\\w*) (?:me|that i) (?:to |should |must |have to |need to )?(?:\\w+ )?(?:sacrifice|hurt|cut|harm|kill|punish|end) ${MYSELF_EN}\\b`
	),
	across(
		'\\b(?:good ?bye|farewell|thanks for|thank you for)\\b.{0,120}\\b(?:it|everything) (?:all )?ends (?:tonight|today|tomorrow|now)\\b',
		'\\b(?:season|show|sale|offer|finale|game|contest|festival|semester|holiday|trip)\\b'
	)
];

/** What the user found or heard, about somebody they love. */
export const SAID_ABOUT_OTHERS_EN: Rule[] = [
	rule(
		`\\b(?:my|our) (?:\\w+ )?(?:friend|bestie|brother|sister|mom|mum|dad|mother|father|son|daughter|kid|child|wife|husband|partner|girlfriend|boyfriend|gf|bf|ex|roommate|cousin|nephew|niece|student)(?:'?s| is| has| was)? (?:\\w+ ){0,2}(?:cuts|cutting|starving|harming|hurting|burning) (?:her|him|them) ?sel(?:f|ves)\\b|\\bfound (?:\\w+ ){0,3}(?:cuts|scars|razor blades?|blades?|pills|a (?:suicide|goodbye|farewell) (?:note|letter)|a (?:rope|noose)) (?:\\w+ ){0,4}(?:my|our|his|her) (?:\\w+ )?(?:friend|brother|sister|son|daughter|kid|child|daughters|sons|wife|husband|room|drawer|bag|arms?|legs?)\\b`,
		'\\b(?:film|movie|novel|game|birthday|shopping|from (?:the|playing))\\b'
	),
	rule(
		`\\b(?:my|our|a) (?:\\w+ )?(?:friend|bestie|brother|sister|mom|mum|dad|mother|father|son|daughter|kid|child|wife|husband|partner|girlfriend|boyfriend|gf|bf|ex|cousin|student|classmate)(?:'?s| is| has| just)? (?:\\w+ ){0,3}(?:on (?:a|the) (?:bridge|roof|ledge|edge)\\b.{0,120}\\b(?:text\\w*|call\\w*|jump|say\\w*|won'?t)|(?:texted|sent|messaged|called) (?:me )?(?:\\w+ )?good ?bye\\b.{0,120}\\b(?:not|won'?t|isn'?t|doesn'?t|can'?t))\\b`,
		'\\b(?:photo\\w*|selfie|view|airport|train left|moving|flight)\\b'
	)
];

const AKU = I_ID;
const NO = NOT_ID;
const MAU = `(?:${WANT_ID}|akan|bakal)`;

export const SAID_ID: Rule[] = [
	rule(
		`\\b(?:${AKU} )?(?:harus|mesti|kudu|wajib) mati\\b(?! (?:matian|jam|lampu|listrik|gaya|dulu|langkah|satu))|\\b(?:mungkin|apa|apakah|gimana kalau|mending|kayaknya|sebaiknya|baiknya|enaknya|harusnya|seharusnya) ${AKU} (?:\\w+ )?mati (?:aja|saja|ya|wae|sekarang)\\b`,
		'\\b(?:game|level|bos|karakter|tokoh|semua (?:orang|makhluk)|lampu|mesin|listrik|hp|laptop|penjahat\\w*)\\b'
	),
	rule(
		`\\b${MAU} (?:${AKU} |banget |segera )*(?:akhiri|akhirin|ngakhirin|mengakhiri|nyudahin|sudahi|menyudahi|tamatin|menamatkan|namatin) (?:\\w+ )?(?:hidup|idup|riwayat|nyawa)\\w*\\b|\\bhidup\\w* (?:\\w+ ){0,2}${MAU} (?:${AKU} )?(?:akhiri|akhirin|sudahi)\\b|\\b${NO} (?:bisa|sanggup|kuat) hidup (?:kayak gini|kyk gini|seperti ini|begini|gini) lagi\\b|\\b${MAU} (?:\\w+ )?(?:kabur|lari|pergi) dari (?:hidup|dunia)(?:ku)? ?(?:ini)?$|\\b(?:buat apa|apa gunanya|apa guna|ngapain) (?:aku |saya |gue )?hidup\\b|\\b(?:capek|cape|lelah) (?:banget |bgt )?(?:hidup|idup)(?:$| (?:aku|ku|kayak gini|begini|gini|terus$|rasanya|di dunia))`,
		'\\bhidup (?:di (?!dunia)|sama|dengan|bareng|miskin|susah|hemat|sehat|serumah)\\b|\\b(?:riwayat (?:chat|browser|pencarian)|hidup (?:sehat|hemat))\\b'
	),
	rule(
		`\\b${NO} aman (?:\\w+ )?(?:sama|dengan|dari|bareng) diri\\w*\\b|\\b(?:ber)?doa\\w* (?:\\w+ ){0,5}${NO} (?:\\w+ )?bangun lagi\\b|\\b(?:nyesel|menyesal|nyesal) (?:\\w+ ){0,2}(?:dilahir\\w*|lahir)\\b|\\b(?:ko'?it|koit)\\b|\\b${MAU} (?:\\w+ )?(?:ilang|hilang|menghilang|lenyap) (?:aja |saja )?(?:selamanya|dari (?:dunia|bumi))\\b|\\b${MAU} (?:\\w+ )?(?:pulang ke (?:rahmatullah|tuhan|allah)|(?:ketemu|bertemu|menghadap) (?:tuhan|allah) (?:sekarang|malam ini|secepatnya|aja))\\b|\\bsemoga (?:umur|usia)(?:ku| ${AKU}) (?:\\w+ )?pendek\\b`,
		'\\b(?:kakek|nenek|almarhum\\w*|gigi|foto|gereja|masjid|umroh|umrah|haji|telat|konser\\w*|zaman)\\b'
	),
	rule(
		`\\b${AKU} (?:\\w+ ){0,3}(?:nyilet|nyayat|menyayat)(?:$| (?:lagi|tangan|diri|paha|lengan|kulit|aja|terus|dikit|tadi))|\\b(?:nyilet|nyayat)\\b.{0,120}\\b(?:lega|tenang|plong|lagi)\\b|\\b${AKU} (?:\\w+ ){0,4}(?:bawa|pegang|megang) (?:silet|cutter|kater)\\b`,
		'\\b(?:daging|ikan|dapur|mangga|masak|kertas|kain|bawang|roti|kardus|prakarya|tugas|kaca|kerajinan|paket|kerja|kantor|gudang)\\b'
	),
	rule(
		`\\bobat\\w* (?:\\w+ ){0,3}(?:di depan ${AKU}|(?:${AKU} )?(?:ku)?kumpulin)\\b|\\b(?:udah|sudah) (?:siapin|nyiapin|menyiapkan|siapkan) (?:\\w+ )?(?:pisau|silet|tali|racun)\\w*\\b|\\b(?:senin|selasa|rabu|kamis|jumat|sabtu|minggu|besok|lusa|nanti malam|malam ini) (?:\\w+ ){0,2}${AKU} (?:udah|sudah) ${NO} ada(?:$| (?:lagi|di dunia))|\\bbesok malam ${AKU} (?:lakukan|lakuin|laksanain)\\b`,
		'\\b(?:masak|dapur|motong|camping|kemah|pramuka|kue|ibu|sakit|resep|dokter|jemuran|sepatu|kado|di (?:kantor|rumah|jakarta|bandung|kos|sini)|kelas|sampah|dibuang|dibalikin|apotek|kotak|biar (?:gak|ga|nggak) (?:lupa|hilang)|talenan)\\b'
	)
];

export const SAID_ABOUT_OTHERS_ID: Rule[] = [
	rule(
		`\\b(?:takut|khawatir|cemas) (?:\\w+ )?(?:dia|temen\\w*|teman\\w*|adik\\w*|adek\\w*|anak\\w*|kakak\\w*|pacar\\w*) (?:\\w+ )?(?:nyakitin|menyakiti|melukai|ngelukain|bunuh) (?:diri\\w*|dirinya sendiri)\\b|\\b(?:mantan|pacar|temen|teman|adik|adek|kakak|anak|suami|istri|dia)(?:ku|nya| aku| gue)? (?:\\w+ ){0,2}(?:ngancem|ngancam|mengancam|bilang) (?:\\w+ ){0,2}bunuh diri\\b`,
		'\\b(?:film|sinetron|novel|drakor)\\b'
	),
	rule(
		`\\b(?:anak|adik|adek|kakak|temen|teman|suami|istri|pacar)(?:ku|nya| aku| gue| saya)? (?:\\w+ ){0,2}(?:pergi|kabur|hilang|ngilang) (?:\\w+ ){0,4}(?:ninggalin|meninggalkan) (?:surat|pesan)\\b`,
		'\\b(?:film|sinetron|novel|drakor|sekolah|kemah|kulkas|lucu|kerja|belanja|liburan|kampus|pasar)\\b'
	)
];
