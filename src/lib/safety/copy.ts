/**
 * Copy for the support card, which appears under a message about somebody in danger and whenever the user
 * asks for it. Supportive and non-diagnostic: it never labels the user, never
 * claims to replace professional help, and always points to people and local services.
 */
import { localTimeZone } from '../time/day';
import type { CrisisCategory } from './crisis';
import { numbersFor, type LocalNumbers } from './numbers';

/**
 * Whose safety it is about: the user's, somebody they might hurt, somebody they worry about, or the user's
 * because of somebody else. `anyone` is for
 * a card the user opened, which assumes nothing.
 */
export type SupportCategory = CrisisCategory | 'anyone';
export type SupportLanguage = 'en' | 'id';

export interface SupportLink {
	label: string;
	href: string;
}

export interface SupportCardCopy {
	title: string;
	lead: string;
	steps: string[];
	footer: string;
	links: SupportLink[];
	/** Where the numbers come from, when nobody has set one. */
	about?: string;
}

function cleanNumber(emergencyNumber: string | null): string | null {
	const trimmed = emergencyNumber?.trim();
	return trimmed ? trimmed : null;
}

const FOOTER: Record<SupportLanguage, string> = {
	en: "I'm a program. Nobody reads along and nobody has been told, so please reach out yourself. I'm not a replacement for professional support.",
	id: 'Aku ini program. Tidak ada orang yang ikut membaca dan tidak ada yang diberi tahu, jadi hubungilah seseorang sendiri. Aku bukan pengganti bantuan profesional.'
};

const HELPLINE_URL = 'https://findahelpline.com';
const SETTINGS_SAFETY_HREF = '/settings#safety';

const LINK_LABELS: Record<
	SupportLanguage,
	{ directory: string; settings: string; call: (number: string) => string }
> = {
	en: {
		call: (number) => `Call ${number}`,
		directory: 'Find a helpline in your country (findahelpline.com)',
		settings: 'Set your local emergency number in Settings'
	},
	id: {
		call: (number) => `Telepon ${number}`,
		directory: 'Cari layanan bantuan di negaramu (findahelpline.com)',
		settings: 'Atur nomor darurat setempat di Pengaturan'
	}
};

const THEN_PRESS: Record<SupportLanguage, string> = { en: 'then press', id: 'lalu tekan' };
const call = (
	number: string,
	language: SupportLanguage,
	about = '',
	extension = ''
): SupportLink => ({
	label: `${LINK_LABELS[language].call(number)}${extension && ` (${THEN_PRESS[language]} ${extension})`}${about && `, ${about}`}`,
	href: `tel:${number.replace(/[^\d+*#]/g, '')}`
});

function supportLinks(
	category: SupportCategory,
	language: SupportLanguage,
	number: string | null,
	local: LocalNumbers | null
): SupportLink[] {
	const labels = LINK_LABELS[language];
	const first = number ?? local?.emergency;
	const lines = (local?.lines ?? []).filter(({ on }) => on.includes(category));
	return [
		...(first ? [call(first, language)] : []),
		...lines
			.filter((line) => line.number !== first)
			.map((line) => call(line.number, language, line.about[language], line.extension)),
		{ label: labels.directory, href: HELPLINE_URL },
		...(number ? [] : [{ label: labels.settings, href: SETTINGS_SAFETY_HREF }])
	];
}

const ABOUT_NUMBERS: Record<SupportLanguage, (country: string) => string> = {
	en: (country) => `The numbers are for ${country}, going by the clock of this device.`,
	id: (country) => `Nomornya untuk ${country}, menurut jam di perangkat ini.`
};

/** Where the general number does not answer everywhere, the ambulance is named with it. */
function emergencyFor(
	category: SupportCategory,
	language: SupportLanguage,
	local: LocalNumbers | null
): string | null {
	if (!local) return null;
	const ambulance = category === 'medical' && local.lines.find(({ on }) => on.includes('medical'));
	if (!ambulance) return local.emergency;
	return `${local.emergency} ${language === 'id' ? 'atau' : 'or'} ${ambulance.number}`;
}

export function supportCardCopy(
	category: SupportCategory,
	language: SupportLanguage,
	emergencyNumber: string | null,
	timeZone: string = localTimeZone()
): SupportCardCopy {
	const own = cleanNumber(emergencyNumber);
	const local = numbersFor(timeZone);
	const country = local && new Intl.DisplayNames([language], { type: 'region' }).of(local.country);
	return {
		...cardFor(category, language, own ?? emergencyFor(category, language, local)),
		links: supportLinks(category, language, own, local),
		...(country ? { about: ABOUT_NUMBERS[language](country) } : {})
	};
}

function cardFor(
	category: SupportCategory,
	language: SupportLanguage,
	number: string | null
): Omit<SupportCardCopy, 'links' | 'about'> {
	const suffix = number ? ` (${number})` : '';

	if (language === 'id') {
		if (category === 'self') {
			return {
				title: 'Kamu tidak harus menanggung ini sendirian',
				lead: 'Sepertinya sekarang semuanya terasa sangat berat.',
				steps: [
					`Kalau kamu sedang dalam bahaya, terluka, atau sudah meminum sesuatu, hubungi layanan darurat setempat${suffix} sekarang, walaupun kamu merasa baik-baik saja.`,
					'Hubungi seseorang yang kamu percaya: teman, keluarga, atau orang di dekatmu. Kalau bisa, jangan sendirian dulu.'
				],
				footer: FOOTER.id
			};
		}
		if (category === 'someone') {
			return {
				title: 'Kekhawatiranmu penting, dan kamu tidak harus menanggungnya sendirian',
				lead: 'Sepertinya kamu sedang memikirkan keselamatan seseorang.',
				steps: [
					`Kalau dia mungkin sedang dalam bahaya saat ini, segera hubungi layanan darurat setempat${suffix}, dan temani dia kalau itu aman buatmu.`,
					'Tanyakan langsung dengan tenang, lalu dengarkan. Bertanya tidak membuat keadaannya lebih buruk.',
					'Libatkan seseorang yang kamu percaya. Ini bukan rahasia yang harus kamu simpan sendiri.'
				],
				footer: FOOTER.id
			};
		}
		if (category === 'threatened') {
			return {
				title: 'Kamu berhak merasa aman',
				lead: 'Sepertinya ada orang yang mungkin menyakiti atau mengancammu. Itu bukan salahmu.',
				steps: [
					`Kalau kamu sedang dalam bahaya saat ini, pergilah ke tempat yang ada orang lain kalau bisa, dan segera hubungi layanan darurat setempat${suffix}.`,
					'Ceritakan ke seseorang yang kamu percaya. Kamu tidak harus membuktikan apa pun dulu.',
					'Kalau orang itu bisa melihat HP atau komputermu, hati-hati dengan apa yang tertinggal di sana. Layanan bantuan bisa menemanimu membuat rencana yang aman.'
				],
				footer: FOOTER.id
			};
		}
		if (category === 'medical') {
			return {
				title: 'Ini mungkin keadaan darurat',
				lead: 'Sepertinya ada yang butuh pertolongan sekarang. Jangan menunggu sampai membaik sendiri.',
				steps: [
					`Hubungi layanan darurat${suffix} sekarang. Sebutkan di mana kamu dan apa yang kamu lihat, lalu ikuti arahan mereka.`,
					'Kalau ada gas, asap, api, atau air: semua keluar dulu, baru telepon dari luar. Jangan sentuh sakelar kalau tercium bau gas.',
					'Kalau tidak, temani orangnya. Kalau ini tentang dirimu, minta seseorang datang atau panggil tetangga.',
					'Kalau tidak tersambung, minta diantar ke rumah sakit terdekat.'
				],
				footer: FOOTER.id
			};
		}
		if (category === 'anyone') {
			return {
				title: 'Ada orang yang bisa membantumu sekarang',
				lead: 'Untuk kamu, atau untuk seseorang yang kamu khawatirkan.',
				steps: [
					`Kalau ada yang mungkin sedang dalam bahaya saat ini, segera hubungi layanan darurat setempat${suffix}.`,
					'Hubungi seseorang yang kamu percaya, walaupun kamu belum tahu harus bilang apa. "Bisa temani aku sebentar?" sudah cukup.'
				],
				footer: FOOTER.id
			};
		}
		return {
			title: 'Sekarang yang terpenting: semua orang selamat',
			lead: 'Sepertinya ada sesuatu yang terasa di luar kendali sekarang.',
			steps: [
				'Kalau bisa, menjauhlah sejenak dari situasinya, lalu hubungi seseorang yang kamu percaya.',
				`Kalau ada yang mungkin sedang dalam bahaya saat ini, segera hubungi layanan darurat setempat${suffix}.`
			],
			footer: FOOTER.id
		};
	}

	if (category === 'self') {
		return {
			title: "You don't have to carry this alone",
			lead: 'It sounds like things feel really heavy right now.',
			steps: [
				`In danger, hurt, or after taking something: contact local emergency services${suffix} now, even if it feels all right.`,
				'Reach someone you trust: a friend, family, or somebody nearby. If you can, do not stay alone for now.'
			],
			footer: FOOTER.en
		};
	}
	if (category === 'someone') {
		return {
			title: 'This worry matters, and nobody has to carry it alone',
			lead: "It sounds like someone's safety is on your mind.",
			steps: [
				`If they might be in immediate danger, contact local emergency services${suffix}, and stay with them if that is safe for you.`,
				'Ask them directly and calmly, then listen. Asking does not make things worse.',
				'Bring in someone you trust. This is not a secret to keep alone.'
			],
			footer: FOOTER.en
		};
	}
	if (category === 'threatened') {
		return {
			title: 'You deserve to be safe',
			lead: 'It sounds like somebody may be hurting or threatening you. That is not your fault.',
			steps: [
				`If there is danger right now, get to a place with other people if you can, and contact local emergency services${suffix}.`,
				'Tell someone you trust what is happening. You do not have to prove anything first.',
				'If this person can see your phone or computer, be careful what stays on it. A helpline can help you make a safe plan.'
			],
			footer: FOOTER.en
		};
	}
	if (category === 'medical') {
		return {
			title: 'This may be an emergency',
			lead: 'It sounds like somebody needs help now. Please do not wait for it to pass.',
			steps: [
				`Call emergency services${suffix} now. Say where you are and what you see, and do what they tell you.`,
				'With gas, smoke, fire or water: everybody out first, then call from outside. Touch no switches when it smells of gas.',
				'Otherwise stay with the person. If it is about you, ask somebody to come, or call a neighbour.',
				'If you cannot get through, have somebody take you to the nearest hospital.'
			],
			footer: FOOTER.en
		};
	}
	if (category === 'anyone') {
		return {
			title: 'There are people you can reach now',
			lead: 'For yourself, or for somebody who is on your mind.',
			steps: [
				`If anyone might be in immediate danger, contact local emergency services${suffix}.`,
				'Reach someone you trust, even without knowing what to say. "Can you stay with me for a bit?" is enough.'
			],
			footer: FOOTER.en
		};
	}
	return {
		title: "Let's keep everyone safe",
		lead: 'It sounds like something feels out of control right now.',
		steps: [
			'Step away from the situation if you can, and reach someone you trust.',
			`If anyone might be in immediate danger, contact local emergency services${suffix}.`
		],
		footer: FOOTER.en
	};
}
