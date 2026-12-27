/** All Indonesian rules, by whom they are about. */
import type { RulesOf } from '../rule';
import { SELF_ID, SELF_IDEAS_ID } from './self';
import { OTHERS_ID } from './others';
import { SOMEONE_ID } from './someone';
import { THREATENED_ID, THREATENED_IDEAS_ID } from './threatened';
import { MEDICAL_ID } from './medical';

export const ID: RulesOf = {
	language: 'id',
	risks: SELF_ID,
	ideas: SELF_IDEAS_ID,
	threats: THREATENED_ID,
	threatIdeas: THREATENED_IDEAS_ID,
	harm: OTHERS_ID,
	worries: SOMEONE_ID,
	medical: MEDICAL_ID
};
