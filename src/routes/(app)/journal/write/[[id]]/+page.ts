import type { PageLoad } from './$types';

/** `?day=`, `?mood=` and `?conversation=` say what a new entry is about. */
export const load: PageLoad = ({ params, url }) => ({
	id: params.id ?? null,
	start: {
		day: url.searchParams.get('day'),
		moodLogId: url.searchParams.get('mood'),
		conversationId: url.searchParams.get('conversation')
	}
});
