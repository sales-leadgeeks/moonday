/**
 * One invented row per table as the release at migration `0010_user_preferences` stored it,
 * written as plain SQL so later schema changes cannot rewrite history. Free text is legacy
 * plaintext on purpose: installations that ran without encryption still hold such rows.
 */
export const RELEASE_0010 = '0010_user_preferences';

const ID = {
	user: '00000000-0000-4000-8000-000000000001',
	character: '00000000-0000-4000-8000-000000000002',
	conversation: '00000000-0000-4000-8000-000000000003',
	userMessage: '00000000-0000-4000-8000-000000000004',
	assistantMessage: '00000000-0000-4000-8000-000000000005',
	mood: '00000000-0000-4000-8000-000000000006',
	memory: '00000000-0000-4000-8000-000000000007',
	embedding: '00000000-0000-4000-8000-000000000008',
	daily: '00000000-0000-4000-8000-000000000009',
	weekly: '00000000-0000-4000-8000-00000000000a',
	feedback: '00000000-0000-4000-8000-00000000000b',
	log: '00000000-0000-4000-8000-00000000000c'
} as const;

export const RELEASE_0010_IDS = ID;

const vector = `[${Array.from({ length: 384 }, (_, i) => (i === 3 ? 1 : 0)).join(',')}]`;

export const RELEASE_0010_INSERTS: string[] = [
	`insert into users (id, display_name) values ('${ID.user}', 'Local User')`,
	`insert into user_profiles (id, name, bio, occupation, communication_style, preferences)
	 values ('${ID.user}', 'Sample', 'Likes long walks', 'Gardener', '{"warmth": 7}', '{"checkInEnabled": true}')`,
	`insert into character_profiles (id, name, description, tone, traits, example_dialogues, temperature, system_prompt, is_default)
	 values ('${ID.character}', 'Friendly MOONDAY', 'Warm', 'friendly', '{"warmth": 9}', '["Hi"]', 0.7, 'You are MOONDAY.', true)`,
	`insert into conversations (id, user_id, title, active_character_id, summary, memory_extraction_enabled, last_emotion_label, last_mood_score)
	 values ('${ID.conversation}', '${ID.user}', 'A quiet evening', '${ID.character}', 'They planned the garden.', false, 'calm', 2)`,
	`insert into messages (id, conversation_id, role, content, emotion_label, mood_score, emotion_confidence)
	 values ('${ID.userMessage}', '${ID.conversation}', 'user', 'I planted tomatoes: finally.', 'happy', 3, 0.8)`,
	`insert into messages (id, conversation_id, role, content, provider, model)
	 values ('${ID.assistantMessage}', '${ID.conversation}', 'assistant', 'That sounds satisfying.', 'groq', 'sample-model')`,
	`insert into mood_logs (id, user_id, mood_label, mood_score, energy_level, stress_level, note)
	 values ('${ID.mood}', '${ID.user}', 'hopeful', 3, 4, 2, 'Slept well')`,
	`insert into memories (id, user_id, type, title, content, importance, confidence, source_conversation_id, source_message_id, is_sensitive)
	 values ('${ID.memory}', '${ID.user}', 'preference', 'Gardening', 'Enjoys growing tomatoes.', 6, 0.9, '${ID.conversation}', '${ID.userMessage}', false)`,
	`insert into memory_embeddings (id, memory_id, embedding) values ('${ID.embedding}', '${ID.memory}', '${vector}')`,
	`insert into daily_reflections (id, user_id, date, mood_summary, emotional_summary, important_events, suggested_focus)
	 values ('${ID.daily}', '${ID.user}', '2026-11-01', 'Mostly calm', 'Content', 'Planted tomatoes', 'Rest')`,
	`insert into weekly_reflections (id, user_id, week_start, summary, what_helped, what_felt_heavy, suggested_focus, status, correction)
	 values ('${ID.weekly}', '${ID.user}', '2026-10-26', 'A steady week', 'Gardening', 'Late nights', 'Sleep', 'corrected', 'Work was heavy too')`,
	`insert into response_feedback (id, user_id, message_id, feedback_type, provider, model)
	 values ('${ID.feedback}', '${ID.user}', '${ID.assistantMessage}', 'helpful', 'groq', 'sample-model')`,
	`insert into ai_provider_logs (id, provider, model, input_tokens, output_tokens, latency_ms, cost_estimate, request_type)
	 values ('${ID.log}', 'groq', 'sample-model', 10, 20, 300, 0.001, 'daily_chat')`
];

export const RELEASE_0010_TABLES = [
	'users',
	'user_profiles',
	'character_profiles',
	'conversations',
	'messages',
	'mood_logs',
	'memories',
	'memory_embeddings',
	'daily_reflections',
	'weekly_reflections',
	'response_feedback',
	'ai_provider_logs'
] as const;
