/**
 * Text of a model, which may have read a page, without what a terminal would obey: colours, a moved cursor, a changed
 * window title, a filled clipboard, or words that are shown in another order than they stand. Line breaks and tabs stay.
 */
export const forTerminal = (text: string) =>
	// eslint-disable-next-line no-control-regex
	text.replace(/[\u0000-\u0008\u000b-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, '');
