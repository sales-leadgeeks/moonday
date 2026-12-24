export const RESPONSE_FEEDBACK_TYPES = [
	'helpful',
	'not_helpful',
	'too_long',
	'too_generic',
	'too_much_humor',
	'wrong_language'
] as const;

export type ResponseFeedbackType = (typeof RESPONSE_FEEDBACK_TYPES)[number];
