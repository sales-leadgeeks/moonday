/** A mood score the way it is shown: "+2", "−1.5" as "-1.5", "0". */
export function formatScore(score: number): string {
	const rounded = Number.isInteger(score) ? String(score) : score.toFixed(1);
	return score > 0 ? `+${rounded}` : rounded;
}
