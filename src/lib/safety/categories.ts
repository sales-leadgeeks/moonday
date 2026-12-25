/**
 * Whose safety a message may be about. `self` is the user; `someone` is somebody they worry about; `others` is somebody
 * they might hurt; `threatened` is the user because somebody else hurts or threatens them. `medical` is about anybody
 * whose body cannot wait.
 *
 * On its own, so that what only needs these does not load the rules (`crisis.ts`).
 */
export const CRISIS_CATEGORIES = ['self', 'others', 'someone', 'threatened', 'medical'] as const;
export type CrisisCategory = (typeof CRISIS_CATEGORIES)[number];

/** After this the card is gone. Meeting it again while reading old conversations would only hurt. */
export const SHOWN_FOR_MS = 24 * 60 * 60 * 1000;
