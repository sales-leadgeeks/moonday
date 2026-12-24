import { t } from '$lib/i18n';
import { error } from '@sveltejs/kit';
import { guideFor } from '$lib/reflections/guides';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const guide = guideFor(params.kind);
	if (!guide) error(404, t.reflect.doesNotExist);
	return { guide };
};
