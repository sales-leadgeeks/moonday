import {
	browPath,
	eyePath,
	hexToRgb,
	mixRgb,
	mouthPath,
	rgbString,
	type MoonActivity,
	type MoonParams,
	type MoonTargets
} from './expressions';

/** What a frame of the moon looks like, as attribute values. No DOM, no time. */

const MOON_MID = hexToRgb('#fdecb8');
const MOON_EDGE = hexToRgb('#d9a441');
const ORBIT_OPACITY = [0.95, 0.6, 0.35] as const;

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const f = (n: number) => n.toFixed(2);

/** Everything one frame needs; the live loop fills it from springs, still frames from targets. */
interface FrameInput {
	p: MoonParams;
	glow: readonly number[];
	listening: number;
	thinking: number;
	/** Mouth opening, 0..1. */
	mo: number;
	/** Blink multiplier on eye opening, 1 = open. */
	blink: number;
	/** Breath curve value, 0..1 (0.5 = rest). */
	breath: number;
	bobY: number;
	gx: number;
	gy: number;
	ringPhases: readonly [number, number];
	orbitAngle: number;
}

export interface MoonFrame {
	float: string;
	body: string;
	face: string;
	eyeL: string;
	eyeR: string;
	shines: { cx: string; cy: string; r: string; opacity: string }[];
	browL: string;
	browR: string;
	browOpacity: string;
	mouth: string;
	mouthOpacity: string;
	cheek: string;
	glowColor: string;
	glowStops: string[];
	glowR: string;
	moonMid: string;
	moonEdge: string;
	guideR: string;
	guideOpacity: string;
	rings: { r: string; opacity: string }[];
	orbit: { cx: string; cy: string; opacity: string }[];
}

/** The attribute values of one frame. */
export function buildFrame(i: FrameInput): MoonFrame {
	const p = i.p;
	const o = clamp(p.eyeOpen, 0, 1.05) * i.blink;
	const ex = i.gx * 2.1;
	const ey = i.gy * 1.6;
	const b = i.breath;
	const sx = p.scale * (1 + p.depth * (b - 0.5));
	const sy = p.scale * (1 + p.depth * (b - 0.5) * 2);

	const shine = clamp((o - 0.3) * 2, 0, 1) * 0.9;
	const sr = 1.05 * clamp(o * 1.6, 0, 1);
	const sh = 3.6 * o;

	const by = 38.6 + p.brow + ey * 0.5;
	const wy = p.worry;
	const as = p.asym;

	const ga = p.glowAmt;
	const glowColor = rgbString(i.glow);

	return {
		float: `translate(0 ${f(i.bobY)})`,
		body: `translate(50 50) rotate(${f(p.tilt * 0.3)}) scale(${f(sx)} ${f(sy)}) translate(-50 -50)`,
		face: `translate(${f(i.gx * 1.1)} ${f(i.gy * 0.9)}) rotate(${f(p.tilt)} 50 50)`,
		eyeL: eyePath(36 + ex, 47 + ey, o, p.eyeSmile),
		eyeR: eyePath(64 + ex, 47 + ey, o, p.eyeSmile),
		shines: [36, 64].map((cx) => ({
			cx: f(cx + ex + 1.3 + i.gx * 0.4),
			cy: f(47 + ey - sh * 0.45 - 0.2),
			r: f(sr),
			opacity: f(shine)
		})),
		browL: browPath(30.5 + ex, 41 + ex, by + wy * 1.4 - as * 3.8, by - wy * 3.2 - as * 3.8),
		browR: browPath(69.5 + ex, 59 + ex, by + wy * 1.4 + as * 0.8, by - wy * 3.2 + as * 0.8),
		browOpacity: f(clamp(p.browOp, 0, 1)),
		mouth: mouthPath(50 + ex * 0.6, 60 + ey * 0.4, p.mouthW, p.mouth, i.mo),
		mouthOpacity: f(clamp(i.mo * 5, 0, 1)),
		cheek: f(clamp(p.cheek, 0, 1) * 0.5),
		glowColor,
		glowStops: [ga, ga * 0.8, ga * 0.32, 0].map((op) => f(clamp(op, 0, 1))),
		glowR: f(78 * p.glowSize * (1 + (b - 0.5) * (0.06 + p.guide * 0.1))),
		moonMid: rgbString(mixRgb(MOON_MID, i.glow, 0.14 * ga)),
		moonEdge: rgbString(mixRgb(MOON_EDGE, i.glow, 0.32 * ga)),
		guideR: f(51 + b * 13),
		guideOpacity: f(p.guide * (0.22 + 0.38 * b)),
		// A ring comes out from behind the moon and is gone before it starts again.
		rings: i.ringPhases.map((ph) => ({
			r: f(47 + ph * 17),
			opacity: f(Math.min(1, ph * 5) * (1 - ph) * 0.62 * i.listening)
		})),
		orbit: ORBIT_OPACITY.map((op, k) => {
			const a = i.orbitAngle - k * 0.38;
			return {
				cx: f(50 + Math.cos(a) * 57),
				cy: f(50 + Math.sin(a) * 57 * 0.32 - 30),
				opacity: f(i.thinking * op)
			};
		})
	};
}

/** Snapped, motionless frame for static moons, reduced motion, SSR and paused live moons. */
export function stillFrame(t: MoonTargets, activity: MoonActivity): MoonFrame {
	return buildFrame({
		p: t.params,
		glow: t.glowRgb,
		listening: t.activityWeights.listening,
		thinking: t.activityWeights.thinking,
		mo: activity === 'speaking' ? 0.32 : clamp(t.params.mouthBase, 0, 1),
		blink: 1,
		breath: 0.5,
		bobY: 0,
		gx: t.params.gazeX,
		gy: t.params.gazeY,
		ringPhases: [0.35, 0.65],
		orbitAngle: -1.2
	});
}
