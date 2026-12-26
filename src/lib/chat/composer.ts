/** The server takes no more in one message. */
export const MAX_MESSAGE_LENGTH = 5_000;

/** How many characters are left, or minus how many there are too many, once that is worth knowing. */
export function charactersLeft(text: string): number | null {
	const left = MAX_MESSAGE_LENGTH - text.trim().length;
	return left < MAX_MESSAGE_LENGTH / 10 ? left : null;
}

/**
 * True only for a plain Enter that should send the message. Shift+Enter inserts
 * a newline, and Enter while an IME is composing (keyCode 229 on some browsers)
 * confirms the composition instead of sending. A keyboard on the screen has no Shift+Enter, so there Enter begins a new line,
 * and the button next to the field sends.
 */
export function shouldSubmitOnEnter(
	e: Pick<KeyboardEvent, 'key' | 'shiftKey' | 'isComposing' | 'keyCode' | 'ctrlKey' | 'metaKey'>,
	isTouchOnly = false
): boolean {
	if (e.isComposing || e.keyCode === 229) return false;
	// A keyboard may be connected all the same.
	if (isTouchOnly) return e.key === 'Enter' && (e.ctrlKey || e.metaKey);
	return e.key === 'Enter' && !e.shiftKey;
}
