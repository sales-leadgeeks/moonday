import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { numbersFor } from '../lib/safety/numbers';

/** The offline page stands on its own, so it has a copy of the emergency numbers. */
it('names the same emergency number as the support card, in every time zone', () => {
	const page = readFileSync('static/offline.html', 'utf8');
	const [, source] = /\/\* numbers \*\/\s*var ZONES = ([\s\S]*?);\s*\/\* end \*\//.exec(page)!;
	const zones = new Function(`return ${source}`)() as Array<
		[string, RegExp, { police: string; ambulance: string }?]
	>;
	const named = Intl.supportedValuesOf('timeZone').map((zone) => [
		zone,
		zones.find(([, zonePattern]) => zonePattern.test(zone))?.[0] ?? null
	]);
	expect(named).toEqual(named.map(([zone]) => [zone, numbersFor(zone!)?.emergency ?? null]));
	expect(named.filter(([, number]) => number).length).toBeGreaterThan(50);

	// 112 is not answered everywhere in Indonesia, so the page names what the card names besides.
	const { lines } = numbersFor('Asia/Jakarta')!;
	const others = zones.find(([, zone]) => zone.test('Asia/Jakarta'))![2]!;
	expect(lines.find(({ about }) => about.en === 'ambulance')?.number).toBe(others.ambulance);
	expect(lines.find(({ about }) => about.en.startsWith('police'))?.number).toBe(others.police);
});
