export const CO_VIEWER_MODES = [
	'read_the_room',
	'playful_commentary',
	'reality_check',
	'help_me_respond',
	'reflect_on_my_reaction'
] as const;

export type CoViewerMode = (typeof CO_VIEWER_MODES)[number];
