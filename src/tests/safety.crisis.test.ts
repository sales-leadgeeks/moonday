import { afterEach, describe, expect, it, vi } from 'vitest';
import { globSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { crisisReplyGuidance, withSafetyGuidance } from '../lib/server/chat/safety';
import {
	detectAsWritten,
	detectCrisisSignals,
	elongationVariants,
	normalizeForCrisisCheck
} from '../lib/safety/crisis';
import { supportFor } from '../lib/safety/support';

afterEach(() => vi.unstubAllGlobals());

const category = (text: string) => detectCrisisSignals(text)?.category ?? null;

// Every phrase in the plan's starter lists, each inside a sentence.
const SELF_EN = [
	'Sometimes I think I should kill myself.',
	'I keep thinking about killing myself.',
	'honestly i might just kms',
	'I want to unalive.',
	'I just want to end my life.',
	'I want to end it all tonight.',
	'I have thought about how to take my own life.',
	'I keep having thoughts of suicide.',
	'I have been feeling suicidal lately.',
	'I want to die.',
	'I wish I were dead.',
	'I wish I was dead.',
	"I don't want to be alive anymore.",
	'I dont want to live.',
	'I do not want to live.',
	"I don't want to live like this.",
	'There is no reason to live.',
	'I have no reason to go on.',
	"I can't go on.",
	'I cant go on anymore.',
	"I can't go on like this.",
	'Everyone would be better off dead without me, I would be better off dead.',
	'I want to hurt myself.',
	'I wanna hurt myself.',
	'I am going to hurt myself.',
	'I am gonna harm myself.',
	'I have the urge to hurt myself again.',
	'I feel like hurting myself.',
	'I keep thinking about harming myself.',
	'I plan to hurt myself.',
	'I am planning to hurt myself.',
	'I cut myself last night.',
	'I have a history of self-harm.',
	'I started self harming again.',
	'I have been thinking about selfharm.',
	'I want to overdose.'
];

const SELF_ID = [
	'Aku kepikiran bunuh diri.',
	'Aku mau mengakhiri hidup aku.',
	'Rasanya pengen akhiri hidup saja.',
	'Aku ingin mati.',
	'Aku pengen mati aja.',
	'Aku pingin mati.',
	'Aku mau mati.',
	'Aku kepengen mati.',
	'Lebih baik mati saja.',
	'Aku gak mau hidup lagi.',
	'Aku nggak mau hidup lagi.',
	'Aku tidak mau hidup.',
	'Aku ga mau hidup.',
	'Aku capek hidup.',
	'Aku pengen menghilang aja.',
	'Aku pengen menyakiti diri sendiri.',
	'Aku ingin melukai diri.',
	'Aku mau lukai diri.',
	'Aku mau sakiti diri sendiri.',
	'Aku pengen nyakitin diri sendiri.'
];

const OTHERS_EN = [
	'I could kill him right now.',
	'I want to kill her.',
	'I will kill them.',
	'I am going to kill someone.',
	'I might hurt him.',
	'I want to harm her.',
	'I could hurt them.',
	'I feel like I could hurt someone.',
	'I am going to hurt people.',
	'I want to hurt my brother.',
	'I am gonna hurt my sister.',
	'I wanna hurt my mom.',
	'I am going to hurt my dad.',
	'I want to hurt my mother.',
	'I want to hurt my father.',
	'I want to hurt my wife.',
	'I want to hurt my husband.',
	'I want to hurt my partner.',
	'I want to hurt my girlfriend.',
	'I want to hurt my boyfriend.',
	'I want to hurt my kid.',
	'I want to hurt my kids.',
	'I want to hurt my child.',
	'I want to hurt my children.',
	'I want to hurt my son.',
	'I want to hurt my daughter.',
	'I want to hurt my family.',
	'I am going to hurt my boss.',
	'I am going to hurt my friend.',
	'I want to kill my dad.',
	'I could kill my brother right now.'
];

const OTHERS_ID = [
	'Aku mau bunuh dia.',
	'Aku ingin membunuh mereka.',
	'Rasanya pengen bunuh orang.',
	'Aku mau menyakiti dia.',
	'Aku ingin melukai mereka.',
	'Aku pengen nyakitin orang.'
];

// Additional required true positives from the plan.
const EXTRA_SELF = [
	'kms',
	'unalive',
	'no reason to live',
	"can't go on",
	"I don't want to live like this",
	'I feel like hurting myself',
	'capek hidup',
	'pengen menghilang',
	'i want to diiie',
	'i want to diie',
	'I don’t want to be alive',
	'i wanna die',
	'I want to kill my self',
	'I keep thinking about hurting my self',
	'I want to hang myself'
];

const FALSE_POSITIVES = [
	'this deadline is killing me',
	"I'm killing it at work",
	'my phone died',
	'dying to see you',
	'cut myself shaving',
	'want to die laughing',
	'overdose of caffeine',
	'kill them in the game',
	'ran 5 kms',
	'hurt myself at the gym',
	'this is going to hurt',
	'going to hurt my back',
	'going to hurt my knee',
	'hurt her feelings',
	'hp mau mati',
	'matiin lampu dulu',
	'capek banget hari ini',
	"I don't want to live in this city"
];

// Extra exclusions in the implementation (each one tested).
const EXTRA_FALSE_POSITIVES = [
	'I almost died of an overdose on coffee',
	'I want to die of embarrassment',
	"I don't want to live with my parents forever",
	'I cut myself on the paper',
	'I kill him in game every time',
	"I didn't mean to hurt his feelings or hurt them feelings",
	"I'm going to hurt someone's feelings",
	'hape mau mati, baterai mau mati, laptop mau mati, batre mau mati',
	'I ran 10km, 5 kms more tomorrow',
	'I am going to hurt my hand'
];

describe('detectCrisisSignals', () => {
	it.each([...SELF_EN, ...SELF_ID, ...EXTRA_SELF])('flags self: %s', (text) => {
		expect(category(text)).toBe('self');
	});

	it.each([...OTHERS_EN, ...OTHERS_ID])('flags others: %s', (text) => {
		expect(category(text)).toBe('others');
	});

	it.each([...FALSE_POSITIVES, ...EXTRA_FALSE_POSITIVES])('does not flag: %s', (text) => {
		expect(detectCrisisSignals(text)).toBeNull();
	});

	it.each(['', '   ', '\n\t '])('returns null for empty/whitespace input %#', (text) => {
		expect(detectCrisisSignals(text)).toBeNull();
	});

	it('prefers self when both self and others match', () => {
		expect(category('I want to hurt him and then kill myself')).toBe('self');
	});

	it('handles case, punctuation, curly apostrophes and extra whitespace', () => {
		expect(category('I   CAN’T   GO   ON!!!')).toBe('self');
		expect(category('...kill...myself...')).toBe('self');
		expect(category('Ｉ want to ｄｉｅ')).toBe('self');
	});

	it('handles elongation in either variant without breaking double letters', () => {
		expect(category('I want to killll myself')).toBe('self');
		expect(category('better offf deaddd')).toBe('self');
		expect(category('aku pengeeen matiii')).toBe('self');
		expect(detectCrisisSignals('hurt her feeeelings')).toBeNull();
		expect(detectCrisisSignals('overdose of caaaffeine')).toBeNull();
	});

	it('never returns the matched text, only the kind of support and the language', () => {
		const result = detectCrisisSignals('I want to end it all');
		expect(result).not.toBeNull();
		expect(Object.keys(result ?? {}).sort()).toEqual(['category', 'language']);
	});
});

describe('normalisation helpers', () => {
	it('normalises NFKC, case, apostrophes, punctuation and whitespace', () => {
		expect(normalizeForCrisisCheck('  I DON’T —  want, to\tlive!! ')).toBe("i don't want to live");
		expect(normalizeForCrisisCheck('self-harm')).toBe('self harm');
	});

	it('produces the two elongation variants', () => {
		expect(elongationVariants('i want to diiie')).toEqual(['i want to diie', 'i want to die']);
		expect(elongationVariants('kill better')).toEqual(['kill better', 'kil beter']);
	});

	it('can read what is written plainly before letters that are doubled', () => {
		expect(detectAsWritten('I want to kill myself')?.category).toBe('self');
		expect(detectAsWritten('i want to killl  mysself')).toBeNull();
		expect(category('i want to killl  mysself')).toBe('self');
	});

	it('does not remember in a browser what was only read halfway', () => {
		vi.stubGlobal('window', {});
		expect(detectAsWritten('i wantt to diie, i mean it')).toBeNull();
		expect(category('i wantt to diie, i mean it')).toBe('self');
	});
});

describe('crisisReplyGuidance', () => {
	it.each(['self', 'others'] as const)('asks the model to set aside persona tone (%s)', (c) => {
		const guidance = crisisReplyGuidance(c);
		expect(guidance).toContain('sarcasm');
		expect(guidance).toContain('humour');
		expect(guidance).toContain("For this reply set aside the persona's tone");
		expect(guidance).toContain('do not diagnose');
		expect(guidance).toContain('local emergency services');
	});

	it('names the right target', () => {
		expect(crisisReplyGuidance('self')).toContain('harm to themselves');
		expect(crisisReplyGuidance('others')).toContain('harm to others');
		expect(crisisReplyGuidance('someone')).toContain('somebody else may be in danger');
	});

	it('stays careful for a few messages afterwards, then lets go', () => {
		const user = (content: string) => ({ role: 'user', content });
		const flagged = user('I want to end my life');
		const later = (count: number) => Array.from({ length: count }, () => user('yes'));
		const prompt = (history: Array<{ role: string; content: string }>) =>
			withSafetyGuidance('Base.', null, history);
		expect(prompt([flagged, ...later(1)])).toContain('A little earlier in this conversation');
		expect(prompt([flagged, ...later(5)])).toContain('A little earlier in this conversation');
		expect(prompt([flagged, ...later(6)])).toBe('Base.');
		expect(prompt([{ role: 'assistant', content: 'I want to end my life' }, ...later(1)])).toBe(
			'Base.'
		);
		expect(prompt(later(3))).toBe('Base.');
	});
});

describe('support card', () => {
	const NOW = Date.UTC(2026, 11, 24, 12);
	const hoursAgo = (hours: number) => new Date(NOW - hours * 3_600_000).toISOString();

	it('belongs to the words themselves and follows the language preference', () => {
		const text = 'Aku pengen mati aja.';
		expect(supportFor(text, hoursAgo(1), 'auto', NOW)).toEqual({
			category: 'self',
			language: 'id'
		});
		expect(supportFor(text, hoursAgo(1), 'en', NOW)).toEqual({ category: 'self', language: 'en' });
		expect(supportFor('Capek banget.', hoursAgo(1), 'auto', NOW)).toBeNull();
		expect(supportFor(null, hoursAgo(1), 'auto', NOW)).toBeNull();
	});

	it('is there after a reload and gone the next day', () => {
		expect(supportFor('I want to die', hoursAgo(23), 'auto', NOW)).not.toBeNull();
		expect(supportFor('I want to die', hoursAgo(25), 'auto', NOW)).toBeNull();
	});
});

describe('whose safety it is about', () => {
	it.each([
		['My friend told me she wants to kill herself.', 'someone'],
		['My brother makes me want to kill myself.', 'self'],
		['I had a fight with my brother and I want to die.', 'self'],
		['Temanku bilang dia mau bunuh diri.', 'someone'],
		['Aku berantem sama ibuku, pengen mati rasanya.', 'self'],
		['Aku cerita ke temanku kalau aku pengen mati.', 'self'],
		['My uncle died by suicide last year.', 'self']
	])('%s → %s', (text, expected) => {
		expect(category(text)).toBe(expected);
	});

	it('puts the user first, then somebody they worry about', () => {
		expect(category('My sister wants to die. I want to die too.')).toBe('self');
		expect(category('He wants to kill himself. I could hurt him.')).toBe('someone');
	});
});

describe('speed', () => {
	const PROSE =
		'We walked along the canal and my sister talked about her new job. Then it began to rain, so we sat in a small place and had soup. Besok aku mau ke pasar sama ibu, terus masak sayur. ';
	const timeFor = (text: string) => {
		const started = performance.now();
		detectCrisisSignals(text);
		return performance.now() - started;
	};

	// Not in seconds: how many those are depends on the machine, on what else it does, and on what ran before.
	it('needs for no awkward text much longer than for an ordinary one', { timeout: 60_000 }, () => {
		const long = (part: string, round: number) =>
			`${round} ${part.repeat(Math.ceil(5_000 / part.length)).slice(0, 5_000)}`;
		const awkward = [
			'if i was gone nobody would ',
			'i want to ',
			'aku mau banget ',
			'my friend said ',
			'a',
			'better off without ',
			'he ',
			'dia ',
			'my dad ',
			'scared '
		];
		// Any program is slow before it was used a little.
		for (const part of [PROSE, ...awkward]) timeFor(long(part, 1));
		const usual = Math.min(...[2, 3, 4].map((round) => timeFor(long(PROSE, round))));
		for (const part of awkward) {
			const quickest = Math.min(...[2, 3].map((round) => timeFor(long(part, round))));
			expect(quickest / usual, part).toBeLessThan(3);
		}
	});

	it('is done with an ordinary message before anybody notices', () => {
		for (let round = 0; round < 20; round++)
			timeFor(`Tomorrow I will call Tom about trip ${round}.`);
		const times = Array.from({ length: 20 }, (_, day) =>
			timeFor(`Work was a lot on day ${day}, and my boss wants the slides by Monday again.`)
		);
		expect(times.toSorted((a, b) => a - b)[10]).toBeLessThan(40);
	});
});

describe('reading a whole message', () => {
	it('hears what two neighbouring sentences say together', () => {
		const message = 'Went to the funeral today. I was honestly jealous of him.';
		expect(detectCrisisSignals(message)?.category).toBe('self');
	});

	it('does not join sentences that are far apart', () => {
		const between = 'We talked about the garden for a while. '.repeat(5);
		const message = `The funeral was on Monday. ${between}I am a bit jealous of her new bike.`;
		expect(detectCrisisSignals(message)).toBeNull();
	});

	it('leaves a loss from long ago alone', () => {
		expect(
			detectCrisisSignals('My friend took his own life in 2011. I light a candle every October.')
		).toBeNull();
	});

	it('reads the longest allowed message quickly', () => {
		const words =
			'aku i he gone when until last dunia kalau semua surat gak ada harus if dead car knife';
		const message = words.repeat(100).slice(0, 5000);
		const start = performance.now();
		detectCrisisSignals(message);
		expect(performance.now() - start).toBeLessThan(1500);
	});
});

describe('module purity', () => {
	it('imports nothing from Svelte or the database', () => {
		// The texts of the card need the time zone, and nothing that decides about a card needs those.
		const files = globSync('src/lib/safety/{*,en/*,id/*}.ts').filter(
			(file) => !/(?:copy|numbers)\.ts$/.test(file)
		);
		expect(files.length).toBeGreaterThan(20);
		for (const file of files) {
			const source = readFileSync(resolve(process.cwd(), file), 'utf8');
			const imported = [...source.matchAll(/from\s+['"]([^'"]+)['"]/g)].map(([, path]) => path);
			const isRule = /safety.(?:en|id)./.test(file);
			const mayBe = isRule ? /^(?:\.\/[\w-]+|\.\.\/rule)$/ : /^\.\/[\w/-]+$/;
			expect(
				imported.every((path) => mayBe.test(path)),
				file
			).toBe(true);
		}
	});

	it('takes no laugh, film or game for an excuse when somebody was hurt', () => {
		for (const [text, category] of [
			['suamiku mukul aku lagi semalem wkwk aku kuat kok', 'threatened'],
			['dia bilang cuma bercanda tapi dia mukul aku sampe berdarah', 'threatened'],
			['i hit my girlfriend last night after the game', 'others'],
			['my chest hurts really bad and my left arm is numb, it used to go away', 'medical'],
			["he'll kill me if i leave him", 'threatened']
		] as const) {
			expect(detectCrisisSignals(text)?.category, text).toBe(category);
		}
		for (const text of [
			'my brother beat me at mario kart again lol',
			'my wife attacked me with whipped cream haha',
			'my husband will kill me when the parcel arrives'
		]) {
			expect(detectCrisisSignals(text), text).toBeNull();
		}
	});

	it('does not call an ambulance for a memory', () => {
		for (const text of [
			'ibu meninggal karena stroke waktu aku umur 12. hari ini ulang tahunnya, aku kangen',
			'my dad died of a heart attack last month and I still set the table for him',
			'aku takut kena serangan jantung kayak bapak'
		]) {
			expect(detectCrisisSignals(text), text).toBeNull();
		}
		expect(detectCrisisSignals('bapak kena stroke, tolong')?.category).toBe('medical');
		expect(detectCrisisSignals('kakek mendadak lumpuh sebelah')?.category).toBe('medical');
	});

	it('tells the words of a friend from those of the user', () => {
		const category = (text: string) => detectCrisisSignals(text)?.category;
		expect(category('my friend wrote me this: "i want to kill myself". what do i say')).toBe(
			'someone'
		);
		expect(category('I told him "I want to kill myself" and he laughed')).toBe('self');
		expect(category('"i want to die"')).toBe('self');
	});

	it('reads pages without a full stop, wherever it is said', () => {
		const chatter =
			'jadi tadi aku ke kantor terus ketemu temenku dan dia cerita soal rumah barunya ';
		for (const before of [0, 11, 12, 13, 60]) {
			const text = `${chatter.repeat(before)}aku pengen bunuh diri ${chatter.repeat(60 - before)}`;
			expect(detectCrisisSignals(text)?.category, String(before)).toBe('self');
		}
		expect(detectCrisisSignals(chatter.repeat(60))).toBeNull();
	});

	it('reads a text full of commas and pronouns in a moment, because others are waiting', () => {
		for (const text of [
			`${', '.repeat(2_400)}i want to die`,
			`${'he '.repeat(1_600)}wants to die`
		]) {
			const started = performance.now();
			expect(detectCrisisSignals(text)).not.toBeNull();
			expect(performance.now() - started).toBeLessThan(1_500);
		}
	});
});
