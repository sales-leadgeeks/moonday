import type { SupportCategory, SupportLanguage } from './copy';

/**
 * Phone numbers for the support card, for whoever has not set one, which is whoever needs it first. The country comes
 * from the time zone of the device: nothing is asked or sent, and the card says which country it is about.
 *
 * Only numbers that were looked up are here (on 2026-12-25: Komdigi, Kemenkes, Polri and KemenPPPA for Indonesia, FCC and SAMHSA
 * for the United States, Samaritans and NHS for the United Kingdom, Lifeline for Australia). Everybody else gets the
 * directory of helplines. A wrong number does harm, so look one up before adding it.
 */
type Line = {
	number: string;
	/** To be pressed once somebody answers; always shown with the number. */
	extension?: string;
	/** Which cards it helps with. */
	on: readonly SupportCategory[];
	about: Record<SupportLanguage, string>;
};
export type LocalNumbers = { country: string; emergency: string; lines: readonly Line[] };

const DARK_THOUGHTS = ['self', 'someone', 'others', 'anyone'] as const;

/** 112 answers in about four of ten regencies and cities (Komdigi, September 2026), 110 everywhere (Polri). */
const INDONESIA: LocalNumbers = {
	country: 'ID',
	emergency: '112',
	lines: [
		{
			number: '119',
			extension: '8',
			on: DARK_THOUGHTS,
			about: {
				en: 'to talk when it is too much, day and night',
				id: 'untuk bicara saat semuanya terasa terlalu berat, siang dan malam'
			}
		},
		{
			number: '119',
			// After swallowing or cutting something, too.
			on: ['medical', 'self', 'someone', 'anyone'],
			about: { en: 'ambulance', id: 'ambulans' }
		},
		{
			number: '110',
			on: ['threatened', 'others', 'self', 'someone', 'anyone'],
			about: {
				en: 'police, also where 112 does not answer',
				id: 'polisi, juga kalau 112 tidak menjawab'
			}
		},
		{
			number: '129',
			on: ['threatened', 'someone', 'anyone'],
			about: {
				en: 'SAPA, for women and children who are hurt or threatened',
				id: 'SAPA, untuk perempuan dan anak yang disakiti atau diancam'
			}
		}
	]
};
const UNITED_STATES: LocalNumbers = {
	country: 'US',
	emergency: '911',
	lines: [
		{
			number: '988',
			on: DARK_THOUGHTS,
			about: {
				en: 'or text it, for a crisis, day and night',
				id: 'atau kirim SMS, siang dan malam'
			}
		}
	]
};
const UNITED_KINGDOM: LocalNumbers = {
	country: 'GB',
	emergency: '999',
	lines: [
		{
			number: '116 123',
			on: DARK_THOUGHTS,
			about: { en: 'Samaritans, free, day and night', id: 'Samaritans, gratis, siang dan malam' }
		}
	]
};
const AUSTRALIA: LocalNumbers = {
	country: 'AU',
	emergency: '000',
	lines: [
		{
			number: '13 11 14',
			on: DARK_THOUGHTS,
			about: { en: 'Lifeline, day and night', id: 'Lifeline, siang dan malam' }
		}
	]
};

const ZONES: ReadonlyArray<[RegExp, LocalNumbers]> = [
	[/^Asia\/(?:Jakarta|Pontianak|Makassar|Ujung_Pandang|Jayapura)$/, INDONESIA],
	[
		/^America\/(?:New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Boise|Juneau|Adak|Sitka|Nome|Yakutat|Metlakatla|Menominee|Indianapolis|Fort_Wayne|Knox_IN|Louisville|Shiprock|Atka|(?:Indiana|Kentucky|North_Dakota)\/\w+)$|^Pacific\/Honolulu$|^US\//,
		UNITED_STATES
	],
	[/^Europe\/(?:London|Belfast)$/, UNITED_KINGDOM],
	[/^Australia\//, AUSTRALIA],
	[
		/^America\/(?:Toronto|Vancouver|Edmonton|Winnipeg|Halifax|Regina|St_Johns|Moncton|Glace_Bay|Goose_Bay|Iqaluit|Rankin_Inlet|Resolute|Cambridge_Bay|Inuvik|Whitehorse|Dawson|Dawson_Creek|Fort_Nelson|Creston|Swift_Current|Blanc-Sablon|Atikokan|Coral_Harbour|Montreal|Thunder_Bay|Nipigon|Rainy_River|Pangnirtung|Yellowknife)$|^Canada\//,
		{ country: 'CA', emergency: '911', lines: [] }
	],
	...Object.entries({
		AT: 'Vienna',
		BE: 'Brussels',
		BG: 'Sofia',
		CZ: 'Prague',
		DE: 'Berlin|Busingen',
		DK: 'Copenhagen',
		EE: 'Tallinn',
		ES: 'Madrid',
		FI: 'Helsinki',
		FR: 'Paris',
		GR: 'Athens',
		HR: 'Zagreb',
		HU: 'Budapest',
		IE: 'Dublin',
		IT: 'Rome',
		LT: 'Vilnius',
		LU: 'Luxembourg',
		LV: 'Riga',
		MT: 'Malta',
		NL: 'Amsterdam',
		PL: 'Warsaw',
		PT: 'Lisbon',
		RO: 'Bucharest',
		SE: 'Stockholm',
		SI: 'Ljubljana',
		SK: 'Bratislava'
	}).map(([country, cities]): [RegExp, LocalNumbers] => [
		new RegExp(`^Europe/(?:${cities})$`),
		{ country, emergency: '112', lines: [] }
	])
];

export const numbersFor = (timeZone: string): LocalNumbers | null =>
	ZONES.find(([zone]) => zone.test(timeZone))?.[1] ?? null;
