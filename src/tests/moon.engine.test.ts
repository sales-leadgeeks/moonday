import { describe, expect, it } from 'vitest';
import { EMOTION_LABELS } from '$lib/emotion/palette';
import { MoonEngine } from '$lib/moon/engine';
import { computeTargets, type MoonActivity } from '$lib/moon/expressions';
import { stillFrame, type MoonFrame } from '$lib/moon/frame';

const FRAME_MS = 1000 / 60;
const ACTIVITIES: MoonActivity[] = ['idle', 'listening', 'thinking', 'speaking'];

/** The same "chance" every time. */
function dice(seed = 7) {
	let state = seed;
	return () => {
		state = (state * 1_103_515_245 + 12_345) % 2_147_483_648;
		return state / 2_147_483_648;
	};
}
const numbers = (value: string) => (value.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);

/** The biggest step between two frames: of anything's place, of a colour, and of how visible something is. */
function difference(a: MoonFrame, b: MoonFrame) {
	const most = (of: Array<[string, string]>) =>
		Math.max(
			0,
			...of.flatMap(([before, after]) => {
				const next = numbers(after);
				return numbers(before).map((value, index) => Math.abs(value - (next[index] ?? value)));
			})
		);
	return {
		place: most([
			[a.float, b.float],
			[a.body, b.body],
			[a.face, b.face],
			[a.eyeL, b.eyeL],
			[a.eyeR, b.eyeR],
			[a.browL, b.browL],
			[a.browR, b.browR],
			[a.mouth, b.mouth],
			[a.glowR, b.glowR],
			[a.guideR, b.guideR]
		]),
		colour: most([
			[a.glowColor, b.glowColor],
			[a.moonMid, b.moonMid],
			[a.moonEdge, b.moonEdge]
		]),
		visible: most([
			[a.cheek, b.cheek],
			[a.browOpacity, b.browOpacity],
			[a.guideOpacity, b.guideOpacity],
			...a.glowStops.map((stop, index) => [stop, b.glowStops[index]] as [string, string]),
			...a.rings.map(({ opacity }, index) => [opacity, b.rings[index].opacity] as [string, string]),
			...a.orbit.map(({ opacity }, index) => [opacity, b.orbit[index].opacity] as [string, string])
		])
	};
}
/** On a moon 90 wide. The fastest thing there is, and has to be, is a blink. */
const SMOOTH = { place: 3, colour: 9, visible: 0.12 };
const isSmooth = (step: ReturnType<typeof difference>) =>
	step.place <= SMOOTH.place && step.colour <= SMOOTH.colour && step.visible <= SMOOTH.visible;

describe('the movement of the moon', () => {
	it('never jumps, whatever feeling or activity comes next', () => {
		const jumps: unknown[] = [];
		const engine = new MoonEngine(undefined, undefined, dice());
		let last = engine.step(0);
		for (const label of EMOTION_LABELS) {
			for (const activity of ACTIVITIES) {
				engine.aim(computeTargets(activity, label, 1), activity);
				engine.blink();
				for (let frame = 0; frame < 90; frame++) {
					const next = engine.step(FRAME_MS);
					const step = difference(last, next);
					if (!isSmooth(step)) jumps.push({ label, activity, frame, ...step });
					last = next;
				}
			}
		}
		expect(jumps).toEqual([]);
	});

	it('shows a ring only from nothing and to nothing', () => {
		const engine = new MoonEngine(computeTargets('listening', 'calm', 1), 'listening', dice());
		let last = engine.step(0);
		let restarts = 0;
		for (let frame = 0; frame < 600; frame++) {
			const next = engine.step(FRAME_MS);
			next.rings.forEach((ring, index) => {
				if (Number(ring.r) >= Number(last.rings[index].r)) return;
				restarts++;
				expect(Number(last.rings[index].opacity)).toBeLessThan(0.03);
				expect(Number(ring.opacity)).toBeLessThan(0.05);
			});
			last = next;
		}
		expect(restarts).toBeGreaterThan(4);
	});

	it('begins where the still picture was, and goes on where it was paused', () => {
		const targets = computeTargets('idle', 'hopeful', 1);
		const engine = new MoonEngine(targets, 'idle', dice());
		const still = stillFrame(targets, 'idle');
		expect(isSmooth(difference(still, engine.step(FRAME_MS)))).toBe(true);
		let last = still;
		for (let frame = 0; frame < 200; frame++) last = engine.step(FRAME_MS);
		// An hour in a hidden tab.
		expect(isSmooth(difference(last, engine.step(3_600_000)))).toBe(true);
	});

	it('looks the same at 30 frames a second as at 120', () => {
		const ending = (rate: number) => {
			const engine = new MoonEngine(undefined, undefined, () => 0.5);
			engine.aim(computeTargets('thinking', 'sad', 1), 'thinking');
			let frame = engine.step(0);
			for (let index = 0; index < 1.2 * rate; index++) frame = engine.step(1000 / rate);
			return frame;
		};
		const step = difference(ending(30), ending(120));
		expect(step.place).toBeLessThan(1.5);
		expect(step.colour).toBeLessThan(6);
	});

	it('follows the clock during a breathing session', () => {
		const targets = computeTargets('idle', 'neutral', 0, { breathing: true });
		const engine = new MoonEngine(targets, 'idle', dice());
		const guideAt = (elapsed: number) =>
			Number(engine.step(FRAME_MS, { breathingSince: Date.now() - elapsed }).guideR);
		expect(guideAt(0)).toBeCloseTo(51, 0);
		expect(guideAt(4_000)).toBeCloseTo(64, 0);
		expect(guideAt(9_990)).toBeCloseTo(51, 0);
	});

	it('opens its mouth as far as the voice says, and babbles only when no voice does', () => {
		const mouthAfter = (mouth: number | null) => {
			const engine = new MoonEngine(computeTargets('speaking', 'calm', 1), 'speaking', dice());
			let frame = engine.step(0);
			for (let index = 0; index < 40; index++) frame = engine.step(FRAME_MS, { mouth });
			return Number(frame.mouthOpacity);
		};
		expect(mouthAfter(0)).toBeLessThan(mouthAfter(0.9));
		const engine = new MoonEngine(computeTargets('speaking', 'calm', 1), 'speaking', dice());
		const seen = new Set<string>();
		for (let index = 0; index < 60; index++) seen.add(engine.step(FRAME_MS).mouth);
		expect(seen.size).toBeGreaterThan(20);
	});
});
