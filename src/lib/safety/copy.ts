/**
 * Copy for the support card, which appears under a message about somebody in danger and whenever the user
 * asks for it. Supportive and non-diagnostic: it never labels the user, never
 * claims to replace professional help, and always points to people and local services.
 */
import type { CrisisCategory } from './crisis';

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
}

function cleanNumber(emergencyNumber: string | null): string | null {
	const trimmed = emergencyNumber?.trim();
	return trimmed ? trimmed : null;
}

const FOOTER: Record<SupportLanguage, string> = {
	en: "I'm here to listen, and I'm not a replacement for professional support.",
	id: 'Aku di sini untuk mendengarkan, tapi aku bukan pengganti bantuan profesional.'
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

function supportLinks(language: SupportLanguage, number: string | null): SupportLink[] {
	const labels = LINK_LABELS[language];
	const directory = { label: labels.directory, href: HELPLINE_URL };
	return number
		? [{ label: labels.call(number), href: `tel:${number.replace(/[^\d+*#]/g, '')}` }, directory]
		: [directory, { label: labels.settings, href: SETTINGS_SAFETY_HREF }];
}

export function supportCardCopy(
	category: SupportCategory,
	language: SupportLanguage,
	emergencyNumber: string | null
): SupportCardCopy {
	const number = cleanNumber(emergencyNumber);
	const links = supportLinks(language, number);
	const suffix = number ? ` (${number})` : '';

	if (language === 'id') {
		if (category === 'self') {
			return {
				title: 'Kamu tidak harus menanggung ini sendirian',
				lead: 'Sepertinya sekarang semuanya terasa sangat berat.',
				steps: [
					'Coba hubungi seseorang yang kamu percaya — teman, keluarga, atau orang di dekatmu.',
					`Kalau kamu mungkin sedang dalam bahaya saat ini, segera hubungi layanan darurat setempat${suffix}.`
				],
				footer: FOOTER.id,
				links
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
				footer: FOOTER.id,
				links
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
				footer: FOOTER.id,
				links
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
				footer: FOOTER.id,
				links
			};
		}
		return {
			title: 'Yuk, jaga agar semua orang tetap aman',
			lead: 'Sepertinya ada sesuatu yang terasa di luar kendali sekarang.',
			steps: [
				'Kalau bisa, menjauhlah sejenak dari situasinya, lalu hubungi seseorang yang kamu percaya.',
				`Kalau ada yang mungkin sedang dalam bahaya saat ini, segera hubungi layanan darurat setempat${suffix}.`
			],
			footer: FOOTER.id,
			links
		};
	}

	if (category === 'self') {
		return {
			title: "You don't have to carry this alone",
			lead: 'It sounds like things feel really heavy right now.',
			steps: [
				'Reach out to someone you trust — a friend, family member, or someone nearby.',
				number
					? `If you might be in immediate danger, contact local emergency services (${number}).`
					: 'If you might be in immediate danger, contact your local emergency services.'
			],
			footer: FOOTER.en,
			links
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
			footer: FOOTER.en,
			links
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
			footer: FOOTER.en,
			links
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
			footer: FOOTER.en,
			links
		};
	}
	return {
		title: "Let's keep everyone safe",
		lead: 'It sounds like something feels out of control right now.',
		steps: [
			'Step away from the situation if you can, and reach someone you trust.',
			`If anyone might be in immediate danger, contact local emergency services${suffix}.`
		],
		footer: FOOTER.en,
		links
	};
}
