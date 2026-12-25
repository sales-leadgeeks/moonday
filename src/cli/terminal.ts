/**
 * Text of a model, which may have read a page, without what a terminal would obey: colours, a moved cursor, a changed
 * window title, a filled clipboard. Line breaks and tabs stay.
 */
export const forTerminal = (text: string) =>
	// eslint-disable-next-line no-control-regex
	text.replace(/[\u0000-\u0008\u000b-\u001f\u007f-\u009f]/g, '');
