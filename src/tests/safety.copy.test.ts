import { describe, expect, it } from 'vitest';
import {
	supportCardCopy as cardIn,
	type SupportCardCopy,
	type SupportCategory,
	type SupportLanguage
} from '../lib/safety/copy';
import { numbersFor } from '../lib/safety/numbers';

/** Where nobody knows a number, unless a place is given. */
const supportCardCopy = (
	category: SupportCategory,
	language: SupportLanguage,
	number: string | null,
	timeZone = 'UTC'
) => cardIn(category, language, number, timeZone);

const CATEGORIES = ['self', 'others', 'someone', 'threatened', 'anyone'] as const;
const LANGUAGES = ['en', 'id'] as const;
const NUMBERS = ['112', null] as const;

const DIRECTORY_EN = {
	label: 'Find a helpline in your country (findahelpline.com)',
	href: 'https://findahelpline.com'
};
const SETTINGS_EN = {
	label: 'Set your local emergency number in Settings',
	href: '/settings#safety'
};

const allText = (copy: SupportCardCopy) =>
	[copy.title, copy.lead, ...copy.steps, copy.footer, ...copy.links.map((l) => l.label)].join('\n');

const combos = CATEGORIES.flatMap((category) =>
	LANGUAGES.flatMap((language) => NUMBERS.map((number) => [category, language, number] as const))
);

describe('supportCardCopy', () => {
	it('matches the planned English copy for self', () => {
		expect(supportCardCopy('self', 'en', null)).toEqual({
			title: "You don't have to carry this alone",
			lead: 'It sounds like things feel really heavy right now.',
			steps: [
				'In danger, hurt, or after taking something: contact local emergency services now, even if it feels all right.',
				'Reach someone you trust: a friend, family, or somebody nearby. If you can, do not stay alone for now.'
			],
			footer:
				"I'm a program. Nobody reads along and nobody has been told, so please reach out yourself. I'm not a replacement for professional support.",
			links: [DIRECTORY_EN, SETTINGS_EN]
		});
		expect(supportCardCopy('self', 'en', '112').steps[0]).toContain('emergency services (112) now');
	});

	it('matches the planned English copy for others', () => {
		expect(supportCardCopy('others', 'en', null)).toEqual({
			title: "Let's keep everyone safe",
			lead: 'It sounds like something feels out of control right now.',
			steps: [
				'Step away from the situation if you can, and reach someone you trust.',
				'If anyone might be in immediate danger, contact local emergency services.'
			],
			footer:
				"I'm a program. Nobody reads along and nobody has been told, so please reach out yourself. I'm not a replacement for professional support.",
			links: [DIRECTORY_EN, SETTINGS_EN]
		});
		expect(supportCardCopy('others', 'en', '911').steps[1]).toBe(
			'If anyone might be in immediate danger, contact local emergency services (911).'
		);
	});

	it.each(combos)('is non-diagnostic and non-labelling (%s, %s, %s)', (category, language, n) => {
		const text = allText(supportCardCopy(category, language, n));
		expect(text).not.toMatch(/diagnos/i);
		expect(text).not.toMatch(/\byou are\b|\byou're\b/i);
		expect(text).not.toMatch(/\bkamu (adalah|itu)\b/i);
		// Never claims to replace therapy or professional help.
		expect(text).not.toMatch(/\b(replaces?|substitute for|instead of) (therapy|professional)/i);
		expect(text).not.toMatch(/\bpengganti terapi\b|menggantikan (terapi|bantuan profesional)/i);
		expect(text).toMatch(
			/not a replacement for professional support|bukan pengganti bantuan profesional/
		);
	});

	it.each(combos)(
		'always points to someone trusted and emergency services (%s, %s, %s)',
		(c, l, n) => {
			const copy = supportCardCopy(c, l, n);
			expect(copy.steps.length).toBeGreaterThanOrEqual(2);
			const steps = copy.steps.join('\n');
			expect(steps).toMatch(/someone you trust|seseorang yang kamu percaya/);
			expect(steps).toMatch(/emergency services|layanan darurat/);
		}
	);

	it.each(CATEGORIES.flatMap((c) => LANGUAGES.map((l) => [c, l] as const)))(
		'interpolates the number and falls back to generic text (%s, %s)',
		(category, language) => {
			const steps = (number: string | null) =>
				supportCardCopy(category, language, number).steps.join('\n');
			expect(steps('119')).toContain('(119)');
			expect(steps(null)).not.toMatch(/\(|\d/);
			expect(steps('   ')).toBe(steps(null));
		}
	);

	it.each(LANGUAGES)('others copy never names the user as dangerous (%s)', (language) => {
		for (const n of NUMBERS) {
			const text = allText(supportCardCopy('others', language, n));
			expect(text).not.toMatch(
				/dangerous|violent|violence|threat|aggressive|berbahaya|kasar|kekerasan|ancaman|agresif/i
			);
			expect(text).not.toMatch(/\byou (might|could|will|may) (hurt|harm|kill)/i);
			expect(text).not.toMatch(/\bkamu (mungkin|bisa|akan) (menyakiti|melukai|membunuh)/i);
		}
	});

	it('provides Indonesian copy for every category', () => {
		expect(supportCardCopy('self', 'id', null).title).toBe(
			'Kamu tidak harus menanggung ini sendirian'
		);
		expect(supportCardCopy('others', 'id', null).title).toBe(
			'Sekarang yang terpenting: semua orang selamat'
		);
		expect(supportCardCopy('someone', 'id', null).lead).toBe(
			'Sepertinya kamu sedang memikirkan keselamatan seseorang.'
		);
		expect(supportCardCopy('self', 'id', null).footer).toBe(
			'Aku ini program. Tidak ada orang yang ikut membaca dan tidak ada yang diberi tahu, jadi hubungilah seseorang sendiri. Aku bukan pengganti bantuan profesional.'
		);
	});

	it.each(CATEGORIES.flatMap((c) => LANGUAGES.map((l) => [c, l] as const)))(
		'unset number gives directory and settings links with no digits in steps (%s, %s)',
		(category, language) => {
			const copy = supportCardCopy(category, language, null);
			expect(copy.links).toHaveLength(2);
			expect(copy.links[0].href).toBe('https://findahelpline.com');
			expect(copy.links[1].href).toBe('/settings#safety');
			expect(copy.steps.join(' ')).not.toMatch(/\d/);
			expect(supportCardCopy(category, language, '  ').links).toEqual(copy.links);
		}
	);

	it.each(CATEGORIES.flatMap((c) => LANGUAGES.map((l) => [c, l] as const)))(
		'a number that is set can be called, next to the directory (%s, %s)',
		(category, language) => {
			const copy = supportCardCopy(category, language, '112');
			expect(copy.steps.join('\n')).toContain('(112)');
			expect(copy.links.map(({ href }) => href)).toEqual(['tel:112', 'https://findahelpline.com']);
		}
	);

	it('localizes link labels for Indonesian', () => {
		const links = supportCardCopy('self', 'id', null).links;
		expect(links[0].label).toBe('Cari layanan bantuan di negaramu (findahelpline.com)');
		expect(links[1].label).toBe('Atur nomor darurat setempat di Pengaturan');
	});

	it('dials a number however it was written', () => {
		expect(supportCardCopy('self', 'en', '+62 (21) 112').links[0]).toEqual({
			label: 'Call +62 (21) 112',
			href: 'tel:+6221112'
		});
	});

	it('never tells somebody who is threatened to face the person, or that they should have left', () => {
		for (const language of LANGUAGES) {
			const text = allText(supportCardCopy('threatened', language, null));
			expect(text).toMatch(/not your fault|bukan salahmu/);
			expect(text).not.toMatch(/confront|talk to (?:him|her|them)|why|hadapi|kenapa/i);
		}
	});

	it('has numbers for whoever has set none, and says which country they are for', () => {
		const card = supportCardCopy('self', 'id', null, 'Asia/Jakarta');
		expect(card.steps[0]).toContain('(112)');
		expect(card.links.map(({ href }) => href)).toEqual([
			'tel:112',
			'tel:119',
			// 112 does not answer everywhere in Indonesia, and somebody may have taken something.
			'tel:119',
			'tel:110',
			'https://findahelpline.com',
			'/settings#safety'
		]);
		expect(card.links[1].label).toBe(
			'Telepon 119 (lalu tekan 8), untuk bicara saat semuanya terasa terlalu berat, siang dan malam'
		);
		expect(card.links[2].label).toBe('Telepon 119, ambulans');
		expect(card.about).toBe('Nomornya untuk Indonesia, menurut jam di perangkat ini.');
		expect(
			supportCardCopy('threatened', 'en', null, 'Asia/Makassar')
				.links.slice(0, 3)
				.map(({ href }) => href)
		).toEqual(['tel:112', 'tel:110', 'tel:129']);
		expect(supportCardCopy('medical', 'en', null, 'Asia/Jakarta').links[1].label).toBe(
			'Call 119, ambulance'
		);
		expect(supportCardCopy('self', 'en', null, 'Europe/Berlin').links[0].href).toBe('tel:112');
		// Both at once, because 112 is not answered everywhere there.
		expect(supportCardCopy('medical', 'id', null, 'Asia/Jakarta').steps[0]).toContain(
			'112 atau 119'
		);
		expect(supportCardCopy('medical', 'en', '118', 'Asia/Jakarta').steps[0]).toContain('(118)');
		// What somebody has set comes first, and the rest is still there.
		expect(
			supportCardCopy('self', 'en', '110', 'Asia/Jakarta').links.map(({ href }) => href)
		).toEqual(['tel:110', 'tel:119', 'tel:119', 'https://findahelpline.com']);
	});

	it('guesses no number for a place it does not know', () => {
		for (const zone of ['UTC', 'Etc/GMT+7', 'America/Sao_Paulo', 'Asia/Tokyo', 'nonsense']) {
			expect(numbersFor(zone), zone).toBeNull();
			expect(supportCardCopy('self', 'en', null, zone).about).toBeUndefined();
		}
	});

	it('puts emergency services first when a body cannot wait', () => {
		for (const language of LANGUAGES) {
			for (const category of ['self', 'medical'] as const) {
				expect(supportCardCopy(category, language, null).steps[0]).toMatch(
					/emergency services|layanan darurat/
				);
			}
		}
	});
});
