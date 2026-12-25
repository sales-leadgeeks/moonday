import { reflectTexts } from '$lib/i18n/reflect-page';
import { error } from '@sveltejs/kit';
import { guideFor } from '$lib/reflections/guides';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const guide = guideFor(params.kind);
	if (!guide) error(404, reflectTexts.reflect.doesNotExist);
	return { guide };
};
