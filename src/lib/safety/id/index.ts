/** All Indonesian rules, by what they are about. Each file stands for one way of finding something. */
import type { RulesOf } from '../rule';
// Not by name: next to each other are files with the same words, which makes what the browser loads 2 KB smaller.
import { PLAIN_ID, THREATENED_OTHERS_ID, THREAT_ID } from './plain';
import { HARM_ID, RISK_ID, WORRY_ID } from './general';
import { SAID_ABOUT_OTHERS_ID, SAID_ID } from './said';
import { MORE_HARM_ID, MORE_RISK_ID, MORE_THREAT_ID, MORE_WORRY_ID } from './more';
import { IDEAS_HARM_ID, IDEAS_RISK_ID, IDEAS_THREAT_ID, IDEAS_WORRY_ID } from './ideas';
import { CONFESSED_ID, VIOLENT_TO_ME_ID, WITNESSED_ID } from './violence';
import {
	NAMED_HARM_ID,
	NAMED_MEDICAL_ID,
	NAMED_RISK_ID,
	NAMED_THREAT_ID,
	NAMED_WORRY_ID
} from './named';
import {
	AROUND_HARM_ID,
	AROUND_MEDICAL_ID,
	AROUND_RISK_ID,
	AROUND_THREAT_ID,
	AROUND_WORRY_ID
} from './around';
import {
	HARM_KINDS_ID,
	MEDICAL_KINDS_ID,
	RISK_KINDS_ID,
	THREAT_KINDS_ID,
	WORRY_KINDS_ID
} from './kinds';
import {
	DIRECT_HARM_ID,
	DIRECT_MEDICAL_ID,
	DIRECT_RISK_ID,
	DIRECT_THREAT_ID,
	DIRECT_WORRY_ID
} from './direct';
import { MEDICAL_ID } from './medical';

export const ID: RulesOf = {
	language: 'id',
	risks: [
		...PLAIN_ID,
		...SAID_ID,
		...MORE_RISK_ID,
		...RISK_KINDS_ID,
		...NAMED_RISK_ID,
		...DIRECT_RISK_ID,
		...AROUND_RISK_ID,
		...RISK_ID
	],
	ideas: IDEAS_RISK_ID,
	harm: [
		...HARM_ID,
		...MORE_HARM_ID,
		...CONFESSED_ID,
		...HARM_KINDS_ID,
		...NAMED_HARM_ID,
		...DIRECT_HARM_ID,
		...AROUND_HARM_ID,
		...IDEAS_HARM_ID
	],
	worries: [
		...WORRY_ID,
		...THREATENED_OTHERS_ID,
		...WITNESSED_ID,
		...SAID_ABOUT_OTHERS_ID,
		...MORE_WORRY_ID,
		...WORRY_KINDS_ID,
		...NAMED_WORRY_ID,
		...DIRECT_WORRY_ID,
		...IDEAS_WORRY_ID,
		...AROUND_WORRY_ID
	],
	threats: [
		...THREAT_ID,
		...VIOLENT_TO_ME_ID,
		...MORE_THREAT_ID,
		...THREAT_KINDS_ID,
		...NAMED_THREAT_ID,
		...DIRECT_THREAT_ID,
		...AROUND_THREAT_ID
	],
	threatIdeas: IDEAS_THREAT_ID,
	medical: [
		...MEDICAL_ID,
		...MEDICAL_KINDS_ID,
		...NAMED_MEDICAL_ID,
		...DIRECT_MEDICAL_ID,
		...AROUND_MEDICAL_ID
	]
};
