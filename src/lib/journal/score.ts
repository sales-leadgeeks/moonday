import { formatNumber } from '$lib/i18n';

/** A mood score the way it is shown: "+2", "-1.5" ("-1,5" in Indonesian), "0". */
export function formatScore(score: number): string {
	const digits = Number.isInteger(score) ? 0 : 1;
	const rounded = formatNumber(score, {
		minimumFractionDigits: digits,
		maximumFractionDigits: digits
	});
	return score > 0 ? `+${rounded}` : rounded;
}
