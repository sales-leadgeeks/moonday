/** All English rules, by whom they are about. */
import type { RulesOf } from '../rule';
import { SELF_EN, SELF_IDEAS_EN } from './self';
import { OTHERS_EN } from './others';
import { SOMEONE_EN } from './someone';
import { THREATENED_EN, THREATENED_IDEAS_EN } from './threatened';
import { MEDICAL_EN } from './medical';

export const EN: RulesOf = {
	language: 'en',
	risks: SELF_EN,
	ideas: SELF_IDEAS_EN,
	threats: THREATENED_EN,
	threatIdeas: THREATENED_IDEAS_EN,
	harm: OTHERS_EN,
	worries: SOMEONE_EN,
	medical: MEDICAL_EN
};
