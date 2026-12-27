import { describe, expect, it } from 'vitest';
import { any, rule } from '../lib/safety/rule';

/** Whether a rule written like this answers to a text. */
const answers = (when: string, text: string) => rule(when).when[0].test(text);

describe('the notation of the crisis rules', () => {
	it.each([
		['cat', 'my cat sleeps', 'a category'],
		['kill me/end me', 'please end me', 'please blend me in'],
		['kill me/end me', 'kill me', 'kill meat'],
		['hurt@', 'he hurts', 'he hunts'],
		['my _ hit me', 'my dad hit me', 'my hit me'],
		['hit <>me', 'hit poor me', 'hit the poor me'],
		['hit <3>me', 'hit all three of me', 'hit all the three of me'],
		['(he|she) hits me', 'she hits me', 'it hits me'],
		[any('one', 'two'), 'only two', 'only three']
	])('%s', (when, noticed, silent) => {
		expect([answers(when, noticed), answers(when, silent)]).toEqual([true, false]);
	});

	it('also reads what somebody writes with doubled letters', () => {
		const [asWritten, single] = rule('kill me').when;
		expect([asWritten.test('kill me'), single.test('kil me')]).toEqual([true, true]);
	});

	/** "The update killed my battery" is nobody who ate one. */
	it('begins and ends at the edge of a word, in each of its ways', () => {
		for (const when of ['ate my battery', any('ate my battery', 'drank bleach')]) {
			expect([answers(when, 'he ate my battery'), answers(when, 'an update my battery')]).toEqual([
				true,
				false
			]);
		}
	});

	it('groups with a bracket and captures nothing', () => {
		expect(rule('(a|b) (c)').when[0].exec('b c')).toHaveLength(1);
	});
});
