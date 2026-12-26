/** Said around it: sex by force that is not called by its name, somebody who will come and find them, medicine that has run out. */
import { any, rule, type Rule } from '../rule';
import { I_ID, NEAR_ID, NOT_ID } from './people';

export const AROUND_THREAT_ID: Rule[] = [
	rule(
		any(
			`~${I_ID} <>(digituin|digituan|diapa apain) (sama|oleh) (dia|${NEAR_ID}|orang)@~|~(dia|${NEAR_ID})(ku| ${I_ID})? <2>(gituin|ngegituin) ${I_ID} (waktu|pas|tiap|kalau|malam)~|~(dipaksa|maksa ${I_ID}|paksa ${I_ID}) <>(begituan|gituan|ngeseks|ml|hs|oral|tidur bareng|ngelakuin itu|berhubungan)~|~${NOT_ID} perawan~.{0,30}~(dipaksa|paksa)~`,
			`~(masukin|masukkan|naruh) (tangan|jari|anu|punya)nya <>(ke|di) <>(celana|baju|rok|kemaluan|dalam)@~|~(nyuruh|maksa|minta) ${I_ID} <2>(video call|vc|foto|kirim|vidcall|pap) <3>(telanjang|bugil|tanpa baju|${NOT_ID} (pakai|pake) baju|buka baju)~`,
			`~(bakal|akan|mau) <>(cari|nyari|kejar|ngejar) ${I_ID} (sampai|sampe) <>(ketemu|dapat|dapet|mati|ujung)~|~${I_ID} <>(ngumpet|sembunyi|bersembunyi) <3>(dari dia|kamar mandi|lemari|kolong|dari (bapak|papa|suami|mantan|ayah)@)~`
		),
		'~(petak umpet|disuruh|kejutan|main|game|kucing|ultah|mandi|pr|tugas)~'
	)
];

export const AROUND_RISK_ID: Rule[] = [
	rule(
		`~(takut|bisa bisa|mungkin) <3>(ngelakuin|melakukan|berbuat) (hal|yang|sesuatu yang)? ?<>(?!kesalahan)(bodoh|nekat|nekad|gila|aneh aneh)~|~(sakit|cepat|cepet) ${NOT_ID} (sih |ya )?(kalau |kalo )?(gantung diri|tenggelam|loncat|lompat)~`
	)
];

export const AROUND_MEDICAL_ID: Rule[] = [
	rule(
		'~(insulin|inhaler|obat (jantung|epilepsi|asma|ayan|darah tinggi))(ku|nya)? <2>(habis|abis)~(?! (dibeli|dipakai|kontrol))'
	)
];
