import {
	breathCurve,
	computeTargets,
	ease,
	NUMERIC_KEYS,
	type MoonActivity,
	type MoonParams,
	type MoonTargets,
	type NumericKey
} from './expressions';
import { buildFrame, clamp, stillFrame, type MoonFrame } from './frame';
import { MoonSpring } from './spring';

const TAU = Math.PI * 2;
/** Where the breath is halfway in: a moon that starts to move begins where the still one was. */
const RESTING_BREATH = 0.2;
const MAX_STEP_MS = 64;

export type MoonInputs = {
	/** How far the mouth is open right now, when a voice or a stream says so. */
	mouth?: number | null;
	/** The start of a breathing session; the breath then follows the clock on the wall. */
	breathingSince?: number | null;
};

/**
 * The movement of a live moon. Every change glides: a new feeling or activity only moves the targets of the
 * springs. It keeps its state while nothing is drawn, so it goes on where it was.
 */
export class MoonEngine {
	private readonly params = {} as Record<NumericKey, MoonSpring>;
	private readonly glow: MoonSpring[];
	private readonly listening: MoonSpring;
	private readonly thinking: MoonSpring;
	private readonly speaking: MoonSpring;
	private readonly mouth: MoonSpring;
	private readonly gazeX = new MoonSpring(0, 0.22, 0.6);
	private readonly gazeY = new MoonSpring(0, 0.22, 0.6);
	private readonly springs: MoonSpring[];

	private targets: MoonTargets;
	private activity: MoonActivity;
	/** Its own time, which stands still while it is paused. */
	private now = 0;
	private breath = RESTING_BREATH;
	private bob = 0;
	private nextGlance = 1_500;
	private nextBlink = 2_000;
	private blinkStart: number | null = null;
	private nextSyllable = 0;
	private syllable = 0;

	constructor(
		targets: MoonTargets = computeTargets('idle', 'neutral', 0),
		activity: MoonActivity = 'idle',
		private readonly random: () => number = Math.random
	) {
		this.targets = targets;
		this.activity = activity;
		for (const key of NUMERIC_KEYS) this.params[key] = new MoonSpring(targets.params[key]);
		// The light changes slower than the face: about a second from one feeling to the next.
		this.glow = targets.glowRgb.map((channel) => new MoonSpring(channel, 0.012, 0.86));
		const { listening, thinking, speaking } = targets.activityWeights;
		this.listening = new MoonSpring(listening);
		this.thinking = new MoonSpring(thinking);
		this.speaking = new MoonSpring(speaking, 0.1, 0.7);
		this.mouth = new MoonSpring(clamp(targets.params.mouthBase, 0, 1), 0.42, 0.52);
		this.springs = [
			...Object.values(this.params),
			...this.glow,
			this.listening,
			this.thinking,
			this.speaking,
			this.mouth,
			this.gazeX,
			this.gazeY
		];
	}

	aim(targets: MoonTargets, activity: MoonActivity): void {
		this.targets = targets;
		this.activity = activity;
		for (const key of NUMERIC_KEYS) this.params[key].target = targets.params[key];
		this.glow.forEach((spring, index) => (spring.target = targets.glowRgb[index]));
		this.listening.target = targets.activityWeights.listening;
		this.thinking.target = targets.activityWeights.thinking;
		this.speaking.target = targets.activityWeights.speaking;
	}

	/** A change of feeling hides behind a blink, as it does with people. */
	blink(): void {
		this.nextBlink = Math.min(this.nextBlink, this.now);
	}

	/** Without any movement, for those who asked for less of it. */
	still(): MoonFrame {
		this.gazeX.target = 0;
		this.gazeY.target = 0;
		this.mouth.target =
			this.activity === 'speaking' ? 0.32 : clamp(this.targets.params.mouthBase, 0, 1);
		for (const spring of this.springs) spring.snap();
		this.breath = RESTING_BREATH;
		this.bob = 0;
		return stillFrame(this.targets, this.activity);
	}

	/** The next frame, `elapsed` milliseconds after the last one. */
	step(elapsed: number, { mouth, breathingSince }: MoonInputs = {}): MoonFrame {
		// After a stall it goes on from where it was instead of catching up.
		const time = Math.min(MAX_STEP_MS, Math.max(0, elapsed));
		const frames = time / 16.667;
		this.now += time;
		for (const spring of this.springs) spring.step(frames);
		const p = {} as MoonParams;
		for (const key of NUMERIC_KEYS) p[key] = this.params[key].value;

		// The same arithmetic as `breathPhase` in `$lib/breathing/session`, so that the ring and the
		// countdown agree.
		this.breath = breathingSince
			? (Math.max(0, Date.now() - breathingSince) % 10_000) / 10_000
			: (this.breath + (time / 1000) * (p.bpm / 60)) % 1;
		this.bob = (this.bob + (time / 1000) * p.bobHz) % 1;

		const thinking = this.thinking.value;
		this.glance(thinking);
		const opening = mouth ?? this.babble(frames);
		this.mouth.target = clamp(p.mouthBase + opening * this.speaking.value, 0, 1);

		return buildFrame({
			p,
			glow: this.glow.map(({ value }) => value),
			listening: this.listening.value,
			thinking,
			mo: this.mouth.value,
			blink: this.eyelid(),
			breath: breathCurve(this.breath),
			bobY: Math.sin(this.bob * TAU) * p.bob,
			gx: p.gazeX + this.gazeX.value + Math.sin(this.now / 900) * 0.14 * thinking,
			gy: p.gazeY + this.gazeY.value + Math.cos(this.now / 1300) * 0.1 * thinking,
			ringPhases: [(this.now / 1700) % 1, (this.now / 1700 + 0.5) % 1],
			orbitAngle: this.now / 650
		});
	}

	private between(low: number, high: number): number {
		return low + this.random() * (high - low);
	}

	/** The eyes rest on something for a while, then on something else. */
	private glance(thinking: number) {
		if (this.now <= this.nextGlance) return;
		const reach = thinking > 0.5 ? 0.35 : 0.14;
		this.gazeX.target = this.between(-reach, reach);
		this.gazeY.target = this.between(-reach * 0.6, reach * 0.6);
		this.nextGlance = this.now + this.between(1_400, 4_200);
	}

	/** 1 is open. */
	private eyelid(): number {
		const { blink, blinkMs } = this.targets.discrete;
		if (this.blinkStart === null && this.now >= this.nextBlink) this.blinkStart = this.now;
		if (this.blinkStart === null) return 1;
		const progress = (this.now - this.blinkStart) / blinkMs;
		if (progress >= 1) {
			this.blinkStart = null;
			// Now and then twice in a row.
			this.nextBlink =
				this.now + (this.random() < 0.14 ? 220 : this.between(blink[0], blink[1]) * 1000);
			return 1;
		}
		return progress < 0.45 ? 1 - ease(progress / 0.45) : ease((progress - 0.45) / 0.55);
	}

	/** Syllables, for a voice that does not say how loud it is. */
	private babble(frames: number): number {
		this.syllable *= Math.pow(0.86, frames);
		if (this.activity === 'speaking' && this.now > this.nextSyllable) {
			this.syllable = Math.max(this.syllable, this.between(0.3, 0.85));
			this.nextSyllable = this.now + this.between(110, 260);
		}
		return this.syllable;
	}
}
