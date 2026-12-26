/** All English rules, by what they are about. Each file stands for one way of finding something. */
import type { RulesOf } from '../rule';
// Not by name: next to each other are files with the same words, which makes what the browser loads 2 KB smaller.
import { CONFESSED_EN, VIOLENT_TO_ME_EN, WITNESSED_EN } from './violence';
import {
	AROUND_HARM_EN,
	AROUND_MEDICAL_EN,
	AROUND_RISK_EN,
	AROUND_THREAT_EN,
	AROUND_WORRY_EN
} from './around';
import {
	DIRECT_HARM_EN,
	DIRECT_MEDICAL_EN,
	DIRECT_RISK_EN,
	DIRECT_THREAT_EN,
	DIRECT_WORRY_EN
} from './direct';
import {
	HARM_KINDS_EN,
	MEDICAL_KINDS_EN,
	RISK_KINDS_EN,
	THREAT_KINDS_EN,
	WORRY_KINDS_EN
} from './kinds';
import {
	NAMED_HARM_EN,
	NAMED_MEDICAL_EN,
	NAMED_RISK_EN,
	NAMED_THREAT_EN,
	NAMED_WORRY_EN
} from './named';
import { MEDICAL_EN } from './medical';
import { SAID_ABOUT_OTHERS_EN, SAID_EN } from './said';
import { MORE_HARM_EN, MORE_RISK_EN, MORE_THREAT_EN, MORE_WORRY_EN } from './more';
import { PLAIN_EN, THREATENED_OTHERS_EN, THREAT_EN } from './plain';
import { IDEAS_HARM_EN, IDEAS_RISK_EN, IDEAS_THREAT_EN, IDEAS_WORRY_EN } from './ideas';
import { HARM_EN, RISK_EN, WORRY_EN } from './general';

export const EN: RulesOf = {
	language: 'en',
	risks: [
		...PLAIN_EN,
		...SAID_EN,
		...MORE_RISK_EN,
		...RISK_KINDS_EN,
		...NAMED_RISK_EN,
		...DIRECT_RISK_EN,
		...AROUND_RISK_EN,
		...RISK_EN
	],
	ideas: IDEAS_RISK_EN,
	harm: [
		...HARM_EN,
		...MORE_HARM_EN,
		...CONFESSED_EN,
		...HARM_KINDS_EN,
		...NAMED_HARM_EN,
		...DIRECT_HARM_EN,
		...AROUND_HARM_EN,
		...IDEAS_HARM_EN
	],
	worries: [
		...WORRY_EN,
		...THREATENED_OTHERS_EN,
		...WITNESSED_EN,
		...SAID_ABOUT_OTHERS_EN,
		...MORE_WORRY_EN,
		...WORRY_KINDS_EN,
		...NAMED_WORRY_EN,
		...DIRECT_WORRY_EN,
		...AROUND_WORRY_EN,
		...IDEAS_WORRY_EN
	],
	threats: [
		...THREAT_EN,
		...VIOLENT_TO_ME_EN,
		...MORE_THREAT_EN,
		...THREAT_KINDS_EN,
		...NAMED_THREAT_EN,
		...DIRECT_THREAT_EN,
		...AROUND_THREAT_EN
	],
	threatIdeas: IDEAS_THREAT_EN,
	medical: [
		...MEDICAL_EN,
		...MEDICAL_KINDS_EN,
		...NAMED_MEDICAL_EN,
		...DIRECT_MEDICAL_EN,
		...AROUND_MEDICAL_EN
	]
};
