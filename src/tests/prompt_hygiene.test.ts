import { describe, it, expect } from 'vitest';
import {
	DEFAULT_CHARACTER,
	buildSystemPrompt,
	describeNow,
	detectResponseLanguage,
	type CharacterProfile
} from '../lib/server/prompts';
import { BUILTIN_CHARACTERS } from '../lib/characters/builtin';
import { crisisReplyGuidance } from '../lib/server/chat/safety';

const PERSONAS: CharacterProfile[] = BUILTIN_CHARACTERS.map((character) => ({
	...character,
	id: character.key,
	tone: character.key,
	traits: { ...character.traits },
	exampleDialogues: [...character.examples],
	systemPrompt: character.guide
}));

describe('Safety rule in the system prompt', () => {
	it.each([DEFAULT_CHARACTER, ...PERSONAS].map((c) => [c.id, c] as const))(
		'includes the safety paragraph for %s',
		(_id, character) => {
			const prompt = buildSystemPrompt(character);
			expect(prompt).toContain('Safety:');
			expect(prompt).toContain('someone they trust');
			expect(prompt).toContain('local emergency services');
			expect(prompt).toContain('MOONDAY is not a replacement for professional help');
			expect(prompt).toContain('Never claim to diagnose.');
		}
	);

	it('places crisis guidance after the sarcastic persona style guide so it wins', () => {
		const sarcastic = PERSONAS.find((c) => c.id === 'sarcastic')!;
		const prompt = `${buildSystemPrompt(sarcastic)}\n\n${crisisReplyGuidance('self')}`;
		const styleGuideIndex = prompt.indexOf('[Character Style Guide]');
		const guidanceIndex = prompt.indexOf('[Safety Reply Guidance]');
		expect(styleGuideIndex).toBeGreaterThan(-1);
		expect(guidanceIndex).toBeGreaterThan(styleGuideIndex);
		expect(prompt.slice(guidanceIndex)).toContain(
			"For this reply set aside the persona's tone — no sarcasm, teasing or humour — and speak plainly and kindly."
		);
	});
});

describe('Prompt Hygiene & Tone Enforcement Check', () => {
	it('should include strict guardrails against fillers and sugarcoating in base system prompt', () => {
		const prompt = buildSystemPrompt();
		expect(prompt).toContain('🛑 PROMPT HYGIENE & TONE ENFORCEMENT:');
		expect(prompt).toContain('NO CONVERSATIONAL FILLERS');
		expect(prompt).toContain('TONE CONSISTENCY');
		expect(prompt).toContain('NO SUGARCOATING');
	});

	it('uses the latest user message to keep English and Indonesian replies aligned', () => {
		expect(detectResponseLanguage('I feel overwhelmed by my project today.')).toBe('English');
		expect(detectResponseLanguage('Aku merasa kewalahan dengan proyekku hari ini.')).toBe(
			'Indonesian'
		);
		expect(buildSystemPrompt(undefined, '', undefined, '', 'Can we talk in English?')).toContain(
			'Reply in English.'
		);
	});

	it('tells the time where the user is, not where the server is', () => {
		const moment = new Date('2026-03-01T17:30:00Z');
		expect(describeNow('Asia/Jakarta', moment)).toMatch(
			/^Monday,? 2 March 2026 at 00:30 \(Asia\/Jakarta\)$/
		);
		expect(buildSystemPrompt()).toContain('For the user it is now');
	});
});
