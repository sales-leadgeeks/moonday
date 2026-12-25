import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { numbersFor } from '../lib/safety/numbers';

/** The offline page stands on its own, so it has a copy of the emergency numbers. */
it('names the same emergency number as the support card, in every time zone', () => {
	const page = readFileSync('static/offline.html', 'utf8');
	const [, source] = /\/\* numbers \*\/\s*var ZONES = ([\s\S]*?);\s*\/\* end \*\//.exec(page)!;
	const zones = new Function(`return ${source}`)() as Array<
		[string, RegExp, Partial<Record<'police' | 'ambulance' | 'women' | 'talk' | 'then', string>>?]
	>;
	const named = Intl.supportedValuesOf('timeZone').map((zone) => [
		zone,
		zones.find(([, zonePattern]) => zonePattern.test(zone))?.[0] ?? null
	]);
	expect(named).toEqual(named.map(([zone]) => [zone, numbersFor(zone!)?.emergency ?? null]));
	expect(named.filter(([, number]) => number).length).toBeGreaterThan(50);

	// The same people to talk to, and whom to call where 112 is not answered.
	for (const [, zonePattern, others = {}] of zones) {
		const zone = Intl.supportedValuesOf('timeZone').find((name) => zonePattern.test(name))!;
		const lines = numbersFor(zone)!.lines;
		const line = (about: RegExp) => lines.find(({ about: { en } }) => about.test(en));
		expect([zone, others.ambulance]).toEqual([zone, line(/^ambulance/)?.number]);
		expect([zone, others.police]).toEqual([zone, line(/^police/)?.number]);
		expect([zone, others.women]).toEqual([zone, line(/women/)?.number]);
		const talk = lines.find(
			({ on }) => on.includes('self') && on.includes('others') && !on.includes('threatened')
		);
		expect([zone, others.talk, others.then]).toEqual([zone, talk?.number, talk?.extension]);
	}
});
