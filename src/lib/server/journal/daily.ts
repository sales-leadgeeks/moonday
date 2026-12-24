import { z } from 'zod';
import { matchesDiagnosticLanguage } from '$lib/safety/blocklist';
import { aiRouter } from '../ai/router';
import { getMoodLogsInDateRange } from '../db/queries/mood';
import { getUserMessagesInRange } from '../db/queries/messages';
import { saveDailyReflection } from '../db/queries/reflections';
import { ApiError } from '../http/errors';
import { logError, logWarn } from '../logging';

type ReflectionText = {
	moodSummary: string;
	emotionalSummary: string;
	importantEvents: string;
	suggestedFocus: string;
};

const QUIET_DAY: ReflectionText = {
	moodSummary: 'A quiet, reflective day with no logs.',
	emotionalSummary:
		'No mood logs or chat history were recorded today. Take some time to check in when you are ready.',
	importantEvents: 'No recorded events or conversations.',
	suggestedFocus: 'Take a brief moment to log how you are feeling and chat with MOONDAY.'
};

/** Stands in for a field the model left out, or wrote as a diagnosis. */
const NEUTRAL: ReflectionText = {
	moodSummary: 'Reflective state.',
	emotionalSummary: "Processed today's updates.",
	importantEvents: 'Conversations and mood checking.',
	suggestedFocus: 'Continue regular check-ins.'
};

const modelOutputSchema = z.object({
	moodSummary: z.string().optional(),
	emotionalSummary: z.string().optional(),
	importantEvents: z.string().optional(),
	suggestedFocus: z.string().optional()
});

function systemPrompt(date: string): string {
	return `You are MOONDAY's reflection engine.
Analyze the user's mood check-ins and conversation logs for the date: ${date}.
Generate a daily reflection structured as a JSON object with the following fields:
- moodSummary: A brief summary (1 sentence) of the user's mood and energy levels.
- emotionalSummary: A detailed description (2-3 sentences) reflecting on their emotions, stressors, and patterns.
- importantEvents: A description (1-2 sentences) of the important events, topics, or accomplishments they worked on or discussed.
- suggestedFocus: Actionable, practical advice or focus areas (1-2 sentences) for the next day.

Use tentative language ("seemed", "might"). Never diagnose and never name a mental health condition.

Format the output strictly as a JSON object:
{
  "moodSummary": "...",
  "emotionalSummary": "...",
  "importantEvents": "...",
  "suggestedFocus": "..."
}
Do not include any markdown wrappers, code blocks, or extra text. Return ONLY the raw JSON object.`;
}

function parseReflection(content: string): ReflectionText {
	const json = content
		.trim()
		.replace(/^```json\s*/i, '')
		.replace(/```$/, '');
	const fields = modelOutputSchema.parse(JSON.parse(json));
	const usable = (key: keyof ReflectionText): string => {
		const text = fields[key]?.trim();
		if (!text) return NEUTRAL[key];
		if (matchesDiagnosticLanguage(text)) {
			logWarn('reflections.diagnostic_language_removed', { operation: 'parse_model_output' });
			return NEUTRAL[key];
		}
		return text;
	};
	return {
		moodSummary: usable('moodSummary'),
		emotionalSummary: usable('emotionalSummary'),
		importantEvents: usable('importantEvents'),
		suggestedFocus: usable('suggestedFocus')
	};
}

/** Writes the reflection for one day from its check-ins and conversations. */
export async function reflectOnDay(userId: string, date: string) {
	const start = new Date(`${date}T00:00:00.000Z`);
	const end = new Date(`${date}T23:59:59.999Z`);
	const [moods, messages] = await Promise.all([
		getMoodLogsInDateRange(userId, start, end),
		getUserMessagesInRange(userId, start, end)
	]);
	if (moods.length === 0 && messages.length === 0) {
		return saveDailyReflection({ userId, date, ...QUIET_DAY });
	}

	const result = await aiRouter.generateChat('reflection_deep', {
		messages: [
			{ role: 'system', content: systemPrompt(date) },
			{
				role: 'user',
				content: `Here is the data for today:

Mood Logs:
${moods.map((mood) => `- Mood: ${mood.moodLabel} (Score: ${mood.moodScore}), Energy: ${mood.energyLevel}, Stress: ${mood.stressLevel}. Note: ${mood.note}`).join('\n')}

Conversations:
${messages.map((message) => `[${message.role}] ${message.content}`).join('\n')}`
			}
		]
	});

	let reflection: ReflectionText;
	try {
		reflection = parseReflection(result.content);
	} catch (error) {
		logError('reflections.invalid_model_output', error, {
			operation: 'parse_model_output',
			provider: result.provider,
			model: result.model
		});
		throw new ApiError(
			502,
			'AI_INVALID_RESPONSE',
			'The reflection engine returned an invalid response format. Please try again.'
		);
	}
	return saveDailyReflection({ userId, date, ...reflection });
}
